import base64
import hashlib
import hmac
import json
import os
import secrets
import smtplib
import sqlite3
import struct
import time
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import quote

DB_PATH = Path(".streamlit/eduverse_security.db")
ACH_DB_PATH = Path(".streamlit/eduverse.db")


def _conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH, check_same_thread=False)
    con.row_factory = sqlite3.Row
    return con


def init_security_db() -> None:
    with _conn() as con:
        con.executescript(
            """
            CREATE TABLE IF NOT EXISTS sec_users (
                email TEXT PRIMARY KEY,
                pw_hash TEXT NOT NULL,
                totp_secret TEXT,
                totp_enabled INTEGER NOT NULL DEFAULT 0,
                backup_hashes TEXT NOT NULL DEFAULT '[]',
                visibility TEXT NOT NULL DEFAULT 'Private',
                updated_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sec_sessions (
                session_id TEXT PRIMARY KEY,
                user_email TEXT NOT NULL,
                device TEXT NOT NULL,
                browser TEXT NOT NULL,
                location TEXT NOT NULL,
                last_active REAL NOT NULL,
                revoked INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS sec_login_activity (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                status TEXT NOT NULL,
                device TEXT NOT NULL,
                browser TEXT NOT NULL,
                location TEXT NOT NULL,
                created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sec_rate_limits (
                key TEXT PRIMARY KEY,
                attempts INTEGER NOT NULL DEFAULT 0,
                window_start REAL NOT NULL
            );
            """
        )


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32)
    return f"scrypt${base64.b64encode(salt).decode()}${base64.b64encode(dk).decode()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        alg, b64_salt, b64_dk = stored_hash.split("$", 2)
        if alg != "scrypt":
            return False
        salt = base64.b64decode(b64_salt)
        expected = base64.b64decode(b64_dk)
        actual = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32)
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


def ensure_user_record(email: str, default_password: str = "Password123!") -> None:
    init_security_db()
    clean = email.strip().lower()
    if not clean:
        return
    with _conn() as con:
        row = con.execute("SELECT email FROM sec_users WHERE email = ?", (clean,)).fetchone()
        if not row:
            con.execute(
                "INSERT INTO sec_users (email, pw_hash, visibility, updated_at) VALUES (?, ?, 'Private', ?)",
                (clean, hash_password(default_password), time.time()),
            )


def set_user_password_initial(email: str, password: str) -> None:
    init_security_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute(
            """
            INSERT INTO sec_users (email, pw_hash, visibility, updated_at)
            VALUES (?, ?, 'Private', ?)
            ON CONFLICT(email) DO UPDATE SET pw_hash = excluded.pw_hash, updated_at = excluded.updated_at
            """,
            (clean, hash_password(password), time.time()),
        )


def _check_rate_limit(key: str, max_attempts: int = 5, window_sec: int = 300) -> tuple[bool, int]:
    now = time.time()
    with _conn() as con:
        row = con.execute("SELECT attempts, window_start FROM sec_rate_limits WHERE key = ?", (key,)).fetchone()
        if not row or (now - row["window_start"]) > window_sec:
            return True, 0
        if row["attempts"] >= max_attempts:
            wait_sec = int(window_sec - (now - row["window_start"]))
            return False, max(1, wait_sec)
        return True, 0


def _record_rate_failure(key: str, window_sec: int = 300) -> None:
    now = time.time()
    with _conn() as con:
        row = con.execute("SELECT attempts, window_start FROM sec_rate_limits WHERE key = ?", (key,)).fetchone()
        if not row or (now - row["window_start"]) > window_sec:
            con.execute(
                "INSERT OR REPLACE INTO sec_rate_limits (key, attempts, window_start) VALUES (?, 1, ?)",
                (key, now),
            )
        else:
            con.execute(
                "UPDATE sec_rate_limits SET attempts = attempts + 1 WHERE key = ?",
                (key,),
            )


def _clear_rate_limit(key: str) -> None:
    with _conn() as con:
        con.execute("DELETE FROM sec_rate_limits WHERE key = ?", (key,))


def password_strength(pw: str) -> tuple[int, str]:
    score = 0
    if len(pw) >= 8:
        score += 1
    if any(c.isupper() for c in pw) and any(c.islower() for c in pw):
        score += 1
    if any(c.isdigit() for c in pw):
        score += 1
    if any(not c.isalnum() for c in pw):
        score += 1
    labels = {0: "Too short", 1: "Weak", 2: "Fair", 3: "Strong", 4: "Very Strong"}
    return score, labels[score]


def parse_user_agent(ua: str) -> tuple[str, str]:
    u = (ua or "").lower()
    if "iphone" in u or "ipad" in u:
        dev = "iPhone / iPad"
    elif "android" in u:
        dev = "Android Device"
    elif "windows" in u:
        dev = "Windows PC"
    elif "mac os" in u or "macintosh" in u:
        dev = "Mac"
    elif "linux" in u:
        dev = "Linux"
    else:
        dev = "Web Client"

    if "edg/" in u:
        br = "Microsoft Edge"
    elif "chrome/" in u and "safari/" in u:
        br = "Chrome"
    elif "firefox/" in u:
        br = "Firefox"
    elif "safari/" in u:
        br = "Safari"
    else:
        br = "Browser"
    return dev, br


def register_session(email: str, session_id: str, ua: str, location: str = "Local / Unknown") -> None:
    init_security_db()
    clean = email.strip().lower()
    dev, br = parse_user_agent(ua)
    with _conn() as con:
        con.execute(
            """
            INSERT INTO sec_sessions (session_id, user_email, device, browser, location, last_active, revoked)
            VALUES (?, ?, ?, ?, ?, ?, 0)
            ON CONFLICT(session_id) DO UPDATE SET last_active = excluded.last_active, device = excluded.device, browser = excluded.browser
            """,
            (session_id, clean, dev, br, location, time.time()),
        )


def is_session_valid(email: str, session_id: str) -> bool:
    init_security_db()
    clean = email.strip().lower()
    with _conn() as con:
        row = con.execute(
            "SELECT revoked FROM sec_sessions WHERE session_id = ? AND user_email = ?",
            (session_id, clean),
        ).fetchone()
        return bool(row and row["revoked"] == 0)


def list_sessions(email: str) -> list[dict]:
    init_security_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT session_id, device, browser, location, last_active FROM sec_sessions WHERE user_email = ? AND revoked = 0 ORDER BY last_active DESC",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def revoke_session(email: str, session_id: str, is_authenticated: bool) -> tuple[bool, str]:
    if not is_authenticated:
        return False, "Authentication required."
    clean = email.strip().lower()
    with _conn() as con:
        cur = con.execute(
            "UPDATE sec_sessions SET revoked = 1 WHERE session_id = ? AND user_email = ?",
            (session_id, clean),
        )
        if cur.rowcount == 0:
            return False, "Session not found."
    return True, "Session revoked."


def revoke_other_sessions(email: str, current_session_id: str, is_authenticated: bool) -> int:
    if not is_authenticated:
        return 0
    clean = email.strip().lower()
    with _conn() as con:
        cur = con.execute(
            "UPDATE sec_sessions SET revoked = 1 WHERE user_email = ? AND session_id != ? AND revoked = 0",
            (clean, current_session_id),
        )
        return cur.rowcount


def record_login_activity(email: str, status: str, ua: str, location: str = "Local / Unknown") -> None:
    init_security_db()
    clean = email.strip().lower()
    dev, br = parse_user_agent(ua)
    with _conn() as con:
        con.execute(
            "INSERT INTO sec_login_activity (user_email, status, device, browser, location, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (clean, status, dev, br, location, time.time()),
        )


def list_login_activity(email: str, limit: int = 12) -> list[dict]:
    init_security_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT id, status, device, browser, location, created_at FROM sec_login_activity WHERE user_email = ? ORDER BY created_at DESC LIMIT ?",
            (clean, limit),
        ).fetchall()
    return [dict(r) for r in rows]


def _send_security_email_alert(to_email: str, subject: str, body: str) -> tuple[bool, str]:
    host = os.environ.get("SMTP_HOST", "").strip()
    user = os.environ.get("SMTP_USER", "").strip()
    pwd = os.environ.get("SMTP_PASS", "").strip()
    port = int(os.environ.get("SMTP_PORT", "587"))
    if not host or not user or not pwd:
        return False, "Email alert skipped (SMTP_HOST/SMTP_USER/SMTP_PASS not configured)."
    try:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = user
        msg["To"] = to_email
        msg.set_content(body)
        with smtplib.SMTP(host, port, timeout=6) as srv:
            srv.starttls()
            srv.login(user, pwd)
            srv.send_message(msg)
        return True, "Security alert email sent."
    except Exception as exc:
        return False, f"Email alert could not be sent ({exc})."


def change_password(
    email: str,
    current_pw: str,
    new_pw: str,
    confirm_pw: str,
    current_session_id: str,
    is_authenticated: bool,
) -> tuple[bool, str]:
    if not is_authenticated:
        return False, "Authentication required."
    clean = email.strip().lower()
    ensure_user_record(clean)
    rl_key = f"pw:{clean}"
    allowed, wait_sec = _check_rate_limit(rl_key)
    if not allowed:
        return False, f"Too many failed attempts. Try again in {wait_sec}s."

    if len(new_pw) < 8:
        return False, "New password must be at least 8 characters."
    if new_pw != confirm_pw:
        return False, "New password and confirmation do not match."

    with _conn() as con:
        row = con.execute("SELECT pw_hash FROM sec_users WHERE email = ?", (clean,)).fetchone()
        if not row or not verify_password(current_pw, row["pw_hash"]):
            _record_rate_failure(rl_key)
            return False, "Current password is incorrect."
        _clear_rate_limit(rl_key)
        con.execute(
            "UPDATE sec_users SET pw_hash = ?, updated_at = ? WHERE email = ?",
            (hash_password(new_pw), time.time(), clean),
        )

    revoked_cnt = revoke_other_sessions(clean, current_session_id, True)
    sent, mail_note = _send_security_email_alert(
        clean,
        "Eduverse Security Alert: Password Changed",
        "Your Eduverse password was just changed. All other devices were signed out.",
    )
    extra = f" Signed out {revoked_cnt} other device(s)."
    extra += " Security email alert sent." if sent else f" ({mail_note})"
    return True, "Password updated securely!" + extra


def _totp_code(secret_b32: str, for_time: int | None = None) -> str:
    key = base64.b32decode(secret_b32.upper() + "=" * ((8 - len(secret_b32) % 8) % 8))
    counter = int((for_time or time.time()) // 30)
    msg = struct.pack(">Q", counter)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    code = (struct.unpack(">I", digest[offset : offset + 4])[0] & 0x7FFFFFFF) % 1_000_000
    return f"{code:06d}"


def verify_totp(secret_b32: str, code: str) -> bool:
    clean_code = "".join(ch for ch in str(code) if ch.isdigit())
    if len(clean_code) != 6:
        return False
    now = int(time.time())
    for skew in (-30, 0, 30):
        if hmac.compare_digest(_totp_code(secret_b32, now + skew), clean_code):
            return True
    return False


def get_security_state(email: str) -> dict:
    init_security_db()
    clean = email.strip().lower()
    ensure_user_record(clean)
    with _conn() as con:
        row = con.execute(
            "SELECT totp_enabled, visibility FROM sec_users WHERE email = ?",
            (clean,),
        ).fetchone()
    return {
        "totp_enabled": bool(row["totp_enabled"]) if row else False,
        "visibility": row["visibility"] if row and row["visibility"] in ("Private", "Public") else "Private",
    }


def generate_pending_totp(email: str) -> tuple[str, str, str]:
    secret_b32 = base64.b32encode(secrets.token_bytes(20)).decode("ascii").rstrip("=")
    uri = f"otpauth://totp/Eduverse:{quote(email)}?secret={secret_b32}&issuer=Eduverse"
    qr_url = f"https://api.qrserver.com/v1/create-qr-code/?size=180x180&data={quote(uri)}"
    return secret_b32, uri, qr_url


def enable_totp(email: str, secret_b32: str, code: str, is_authenticated: bool) -> tuple[bool, str, list[str]]:
    if not is_authenticated:
        return False, "Authentication required.", []
    clean = email.strip().lower()
    rl_key = f"2fa:{clean}"
    allowed, wait_sec = _check_rate_limit(rl_key)
    if not allowed:
        return False, f"Too many code attempts. Try again in {wait_sec}s.", []

    if not verify_totp(secret_b32, code):
        _record_rate_failure(rl_key)
        return False, "Invalid 6-digit authenticator code.", []

    _clear_rate_limit(rl_key)
    backup_codes = [f"{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}" for _ in range(6)]
    backup_hashes = [hash_password(bc) for bc in backup_codes]
    with _conn() as con:
        con.execute(
            "UPDATE sec_users SET totp_secret = ?, totp_enabled = 1, backup_hashes = ?, updated_at = ? WHERE email = ?",
            (secret_b32, json.dumps(backup_hashes), time.time(), clean),
        )
    return True, "Two-Factor Authentication enabled!", backup_codes


def disable_totp(email: str, password: str, code: str, is_authenticated: bool) -> tuple[bool, str]:
    if not is_authenticated:
        return False, "Authentication required."
    clean = email.strip().lower()
    rl_key = f"2fa_off:{clean}"
    allowed, wait_sec = _check_rate_limit(rl_key)
    if not allowed:
        return False, f"Too many attempts. Try again in {wait_sec}s."

    with _conn() as con:
        row = con.execute("SELECT pw_hash, totp_secret, backup_hashes FROM sec_users WHERE email = ?", (clean,)).fetchone()
        if not row or not verify_password(password, row["pw_hash"]):
            _record_rate_failure(rl_key)
            return False, "Incorrect password."

        code_ok = bool(row["totp_secret"] and verify_totp(row["totp_secret"], code))
        remaining_backups = json.loads(row["backup_hashes"] or "[]")
        if not code_ok:
            for idx, bh in enumerate(remaining_backups):
                if verify_password(code.strip().upper(), bh):
                    code_ok = True
                    remaining_backups.pop(idx)
                    break
        if not code_ok:
            _record_rate_failure(rl_key)
            return False, "Invalid authenticator or backup code."

        _clear_rate_limit(rl_key)
        con.execute(
            "UPDATE sec_users SET totp_enabled = 0, totp_secret = NULL, backup_hashes = '[]', updated_at = ? WHERE email = ?",
            (time.time(), clean),
        )
    return True, "Two-Factor Authentication disabled."


def set_profile_visibility(email: str, visibility: str, is_authenticated: bool) -> tuple[bool, str]:
    if not is_authenticated:
        return False, "Authentication required."
    if visibility not in ("Private", "Public"):
        return False, "Invalid visibility option."
    clean = email.strip().lower()
    ensure_user_record(clean)
    with _conn() as con:
        con.execute(
            "UPDATE sec_users SET visibility = ?, updated_at = ? WHERE email = ?",
            (visibility, time.time(), clean),
        )
    return True, f"Profile visibility set to {visibility}."


def get_public_profile_view(viewer_email: str, target_email: str, profile_data: dict) -> dict | None:
    """Server-side enforcement of profile visibility."""
    state = get_security_state(target_email)
    if viewer_email.strip().lower() == target_email.strip().lower():
        return profile_data
    if state["visibility"] != "Public":
        return None
    return profile_data


def delete_user_account(email: str, password: str, typed_confirm: str, is_authenticated: bool) -> tuple[bool, str]:
    if not is_authenticated:
        return False, "Authentication required."
    if typed_confirm.strip() != "DELETE":
        return False, "Please type DELETE exactly to confirm."
    clean = email.strip().lower()
    with _conn() as con:
        row = con.execute("SELECT pw_hash FROM sec_users WHERE email = ?", (clean,)).fetchone()
        if not row or not verify_password(password, row["pw_hash"]):
            return False, "Incorrect password."
        con.execute("DELETE FROM sec_sessions WHERE user_email = ?", (clean,))
        con.execute("DELETE FROM sec_login_activity WHERE user_email = ?", (clean,))
        con.execute("DELETE FROM sec_rate_limits WHERE key LIKE ?", (f"%:{clean}",))
        con.execute("DELETE FROM sec_users WHERE email = ?", (clean,))

    if ACH_DB_PATH.exists():
        with sqlite3.connect(ACH_DB_PATH) as acon:
            for tbl in ("user_achievements", "xp_transactions", "leaderboard_stats", "mission_claims"):
                try:
                    acon.execute(f"DELETE FROM {tbl} WHERE user_email = ?", (clean,))
                except sqlite3.Error:
                    pass
    return True, "Account and all associated data deleted."

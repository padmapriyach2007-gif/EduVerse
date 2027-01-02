import json
import os
import re
import sqlite3
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import requests

DB_PATH = Path(".streamlit/eduverse_ai_learn.db")


def _conn() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH, check_same_thread=False)
    con.row_factory = sqlite3.Row
    return con


def init_ai_learn_db() -> None:
    with _conn() as con:
        con.executescript(
            """
            CREATE TABLE IF NOT EXISTS ai_video_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                video_id TEXT NOT NULL,
                url TEXT NOT NULL,
                title TEXT NOT NULL,
                channel TEXT NOT NULL,
                thumbnail TEXT NOT NULL,
                transcript_json TEXT NOT NULL,
                study_kit_json TEXT NOT NULL,
                created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS ai_saved_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                video_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                updated_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS ai_flashcard_states (
                user_email TEXT NOT NULL,
                video_id TEXT NOT NULL,
                card_idx INTEGER NOT NULL,
                status TEXT NOT NULL,
                PRIMARY KEY (user_email, video_id, card_idx)
            );
            """
        )


def extract_youtube_id(url: str) -> str | None:
    raw = (url or "").strip()
    if not raw:
        return None
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", raw):
        return raw
    try:
        parsed = urlparse(raw)
        host = (parsed.netloc or "").lower().replace("www.", "")
        if host == "youtu.be":
            vid = parsed.path.lstrip("/").split("/")[0]
            return vid if re.fullmatch(r"[A-Za-z0-9_-]{11}", vid) else None
        if host in ("youtube.com", "m.youtube.com", "music.youtube.com"):
            if parsed.path == "/watch":
                vid = parse_qs(parsed.query).get("v", [""])[0]
                return vid if re.fullmatch(r"[A-Za-z0-9_-]{11}", vid) else None
            for prefix in ("/embed/", "/shorts/", "/live/"):
                if parsed.path.startswith(prefix):
                    vid = parsed.path[len(prefix):].split("/")[0]
                    return vid if re.fullmatch(r"[A-Za-z0-9_-]{11}", vid) else None
    except Exception:
        return None
    return None


def fetch_video_metadata(video_id: str) -> dict:
    watch_url = f"https://www.youtube.com/watch?v={video_id}"
    thumb = f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg"
    meta = {
        "video_id": video_id,
        "url": watch_url,
        "title": f"YouTube Lecture ({video_id})",
        "channel": "YouTube Creator",
        "thumbnail": thumb,
    }
    try:
        r = requests.get(
            "https://www.youtube.com/oembed",
            params={"url": watch_url, "format": "json"},
            timeout=6,
        )
        if r.ok:
            data = r.json()
            meta["title"] = data.get("title") or meta["title"]
            meta["channel"] = data.get("author_name") or meta["channel"]
            meta["thumbnail"] = data.get("thumbnail_url") or thumb
    except Exception:
        pass
    return meta


def fetch_youtube_transcript(video_id: str) -> tuple[list[dict] | None, str]:
    """Fetch real captions via youtube-transcript-api or public captionTracks. Never fabricates transcripts."""
    # 1. Try youtube-transcript-api if available
    try:
        from youtube_transcript_api import YouTubeTranscriptApi  # type: ignore

        try:
            api_obj = YouTubeTranscriptApi()
            if hasattr(api_obj, "fetch"):
                fetched = api_obj.fetch(video_id)
                segs = [{"start": float(s.start), "text": str(s.text).strip()} for s in fetched if str(s.text).strip()]
            else:
                fetched = YouTubeTranscriptApi.get_transcript(video_id)
                segs = [{"start": float(s.get("start", 0)), "text": str(s.get("text", "")).strip()} for s in fetched if str(s.get("text", "")).strip()]
            if segs:
                return segs, ""
        except Exception:
            pass
    except ImportError:
        pass

    # 2. Fallback: public timedtext captionTracks on YouTube watch page
    try:
        r = requests.get(
            f"https://www.youtube.com/watch?v={video_id}",
            headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9"},
            timeout=8,
        )
        if r.ok:
            m = re.search(r'"captionTracks":(\[.*?\])', r.text)
            if m:
                tracks = json.loads(m.group(1))
                en_track = next((t for t in tracks if str(t.get("languageCode", "")).startswith("en")), tracks[0] if tracks else None)
                if en_track and en_track.get("baseUrl"):
                    xml_r = requests.get(en_track["baseUrl"], timeout=8)
                    if xml_r.ok and xml_r.text.strip():
                        root = ET.fromstring(xml_r.text)
                        segs = []
                        for node in root.findall("text"):
                            txt = "".join(node.itertext()).replace("\n", " ").strip()
                            if txt:
                                segs.append({"start": float(node.attrib.get("start", 0)), "text": txt})
                        if segs:
                            return segs, ""
    except Exception:
        pass

    return None, (
        "Captions or transcripts could not be accessed for this YouTube video "
        "(captions may be disabled, private, or blocked). Please choose a video with captions enabled "
        "or paste the lecture transcript below."
    )


def format_timestamp(seconds: float) -> str:
    sec = max(0, int(seconds))
    m, s = divmod(sec, 60)
    h, m = divmod(m, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def _extract_json_block(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1:
        cleaned = cleaned[start : end + 1]
    return json.loads(cleaned)


def generate_study_kit_with_ai(
    title: str,
    transcript_text: str,
    gemini_key: str = "",
    openai_key: str = "",
) -> tuple[dict | None, str]:
    """Generate structured study materials strictly from the provided transcript using Gemini or OpenAI."""
    trimmed = transcript_text.strip()[:18000]
    if len(trimmed) < 30:
        return None, "Transcript is too short to generate study materials."

    prompt = (
        f"You are Eduverse AI Learn, an expert educational tutor. Analyze ONLY this video transcript "
        f"for the lecture titled '{title}' and return valid JSON with this exact schema:\n"
        "{\n"
        '  "short_summary": "2-3 sentence student-friendly overview",\n'
        '  "detailed_summary": "Detailed multi-paragraph explanation in simple language",\n'
        '  "simple_explanations": [{"concept": "...", "explanation": "..."}],\n'
        '  "key_topics": ["topic1", "topic2"],\n'
        '  "smart_notes": "# Heading\\n\\n## Subheading\\n- **Definition:** ...\\n- Example: ...",\n'
        '  "important_questions": [{"type": "Short Answer"|"Long Answer", "topic": "...", "question": "...", "answer": "...", "explanation": "..."}],\n'
        '  "quiz": [{"question": "...", "options": ["A","B","C","D"], "answer_index": 0, "explanation": "..."}],\n'
        '  "flashcards": [{"question": "...", "answer": "..."}]\n'
        "}\n"
        "Provide at least 4 quiz questions, 5 flashcards, and 4 important questions. Return ONLY JSON.\n\n"
        f"TRANSCRIPT:\n{trimmed}"
    )

    if gemini_key:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}"
            r = requests.post(
                url,
                json={"contents": [{"parts": [{"text": prompt}]}]},
                timeout=45,
            )
            if r.ok:
                data = r.json()
                txt = data["candidates"][0]["content"]["parts"][0]["text"]
                return _extract_json_block(txt), ""
            return None, f"Gemini API error ({r.status_code}): {r.text[:240]}"
        except Exception as exc:
            return None, f"Gemini API request failed: {exc}"

    if openai_key:
        try:
            r = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
                json={
                    "model": "gpt-4o-mini",
                    "messages": [{"role": "user", "content": prompt}],
                    "response_format": {"type": "json_object"},
                },
                timeout=45,
            )
            if r.ok:
                txt = r.json()["choices"][0]["message"]["content"]
                return _extract_json_block(txt), ""
            return None, f"OpenAI API error ({r.status_code}): {r.text[:240]}"
        except Exception as exc:
            return None, f"OpenAI API request failed: {exc}"

    return None, (
        "No AI API key configured. Set `GEMINI_API_KEY` or `OPENAI_API_KEY` in environment variables "
        "or `.streamlit/secrets.toml` to generate AI summaries, notes, quizzes, and flashcards."
    )


def build_simple_pdf(title: str, body_text: str) -> bytes:
    """Generate a valid minimal PDF from plain text without external dependencies."""
    lines = [title, "=" * min(60, len(title)), ""]
    for raw_line in body_text.splitlines():
        clean = raw_line.encode("latin-1", "replace").decode("latin-1")
        while len(clean) > 84:
            lines.append(clean[:84])
            clean = clean[84:]
        lines.append(clean)
    lines = lines[:48]  # single clean page

    escaped = []
    y = 750
    for ln in lines:
        safe = ln.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        escaped.append(f"BT /F1 11 Tf 48 {y} Td ({safe}) Tj ET")
        y -= 14
    stream = "\n".join(escaped).encode("latin-1")

    objs = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
        f"4 0 obj << /Length {len(stream)} >> stream\n".encode() + stream + b"\nendstream endobj\n",
        b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    ]
    out = b"%PDF-1.4\n"
    offsets = []
    for o in objs:
        offsets.append(len(out))
        out += o
    xref_pos = len(out)
    out += f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n".encode()
    for off in offsets:
        out += f"{off:010d} 00000 n \n".encode()
    out += f"trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF".encode()
    return out


def save_video_history(email: str, meta: dict, transcript: list[dict], kit: dict) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute(
            """
            INSERT INTO ai_video_history (user_email, video_id, url, title, channel, thumbnail, transcript_json, study_kit_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                clean,
                meta["video_id"],
                meta["url"],
                meta["title"],
                meta["channel"],
                meta["thumbnail"],
                json.dumps(transcript),
                json.dumps(kit),
                time.time(),
            ),
        )


def list_video_history(email: str) -> list[dict]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT * FROM ai_video_history WHERE user_email = ? ORDER BY created_at DESC LIMIT 20",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def save_user_note(email: str, video_id: str, title: str, content: str) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute(
            "INSERT INTO ai_saved_notes (user_email, video_id, title, content, updated_at) VALUES (?, ?, ?, ?, ?)",
            (clean, video_id, title, content, time.time()),
        )


def list_user_notes(email: str) -> list[dict]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT * FROM ai_saved_notes WHERE user_email = ? ORDER BY updated_at DESC",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def set_flashcard_status(email: str, video_id: str, card_idx: int, status: str) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute(
            "INSERT OR REPLACE INTO ai_flashcard_states (user_email, video_id, card_idx, status) VALUES (?, ?, ?, ?)",
            (clean, video_id, card_idx, status),
        )


def get_flashcard_states(email: str, video_id: str) -> dict[int, str]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT card_idx, status FROM ai_flashcard_states WHERE user_email = ? AND video_id = ?",
            (clean, video_id),
        ).fetchall()
    return {int(r["card_idx"]): r["status"] for r in rows}

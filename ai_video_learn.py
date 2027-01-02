import base64
import json
import os
import re
import shutil
import sqlite3
import subprocess
import tempfile
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import parse_qs, quote, urljoin, urlparse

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
                platform TEXT NOT NULL DEFAULT 'Web',
                source_type TEXT NOT NULL DEFAULT 'webpage',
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
                created_at REAL NOT NULL DEFAULT 0,
                updated_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS ai_flashcard_states (
                user_email TEXT NOT NULL,
                video_id TEXT NOT NULL,
                card_idx INTEGER NOT NULL,
                status TEXT NOT NULL,
                PRIMARY KEY (user_email, video_id, card_idx)
            );
            CREATE TABLE IF NOT EXISTS ai_quizzes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                video_id TEXT NOT NULL,
                title TEXT NOT NULL,
                source_title TEXT NOT NULL,
                questions_json TEXT NOT NULL,
                created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS ai_quiz_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                quiz_id INTEGER NOT NULL,
                video_id TEXT NOT NULL,
                answers_json TEXT NOT NULL,
                current_idx INTEGER NOT NULL DEFAULT 0,
                score INTEGER NOT NULL DEFAULT 0,
                total INTEGER NOT NULL DEFAULT 0,
                percentage REAL NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'in_progress',
                updated_at REAL NOT NULL,
                completed_at REAL NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS ai_flashcard_collections (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                video_id TEXT NOT NULL,
                title TEXT NOT NULL,
                cards_json TEXT NOT NULL,
                created_at REAL NOT NULL,
                UNIQUE (user_email, video_id)
            );
            CREATE TABLE IF NOT EXISTS ai_xp_awards (
                user_email TEXT NOT NULL,
                award_key TEXT NOT NULL,
                xp INTEGER NOT NULL,
                awarded_at REAL NOT NULL,
                PRIMARY KEY (user_email, award_key)
            );
            """
        )
        # Safe migrations for existing databases
        hist_cols = {r["name"] for r in con.execute("PRAGMA table_info(ai_video_history)").fetchall()}
        if "platform" not in hist_cols:
            con.execute("ALTER TABLE ai_video_history ADD COLUMN platform TEXT NOT NULL DEFAULT 'Web'")
        if "source_type" not in hist_cols:
            con.execute("ALTER TABLE ai_video_history ADD COLUMN source_type TEXT NOT NULL DEFAULT 'webpage'")
        note_cols = {r["name"] for r in con.execute("PRAGMA table_info(ai_saved_notes)").fetchall()}
        if "created_at" not in note_cols:
            con.execute("ALTER TABLE ai_saved_notes ADD COLUMN created_at REAL NOT NULL DEFAULT 0")
            con.execute("UPDATE ai_saved_notes SET created_at = updated_at WHERE created_at = 0")


def format_timestamp(seconds: float) -> str:
    sec = max(0, int(seconds))
    m, s = divmod(sec, 60)
    h, m = divmod(m, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def _ts_to_seconds(ts: str) -> float:
    parts = ts.replace(",", ".").strip().split(":")
    try:
        if len(parts) == 3:
            return float(parts[0]) * 3600 + float(parts[1]) * 60 + float(parts[2])
        if len(parts) == 2:
            return float(parts[0]) * 60 + float(parts[1])
        return float(parts[0])
    except Exception:
        return 0.0


def parse_vtt_srt(raw_text: str) -> list[dict]:
    """Parse VTT, SRT, or plain TXT transcript into [{start, text}] segments."""
    lines = raw_text.replace("\r\n", "\n").splitlines()
    segs: list[dict] = []
    cur_start = 0.0
    buf: list[str] = []
    ts_pat = re.compile(r"(\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{3}\s*-->\s*(\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{3}")

    for ln in lines:
        s = ln.strip()
        if not s or s.upper() == "WEBVTT" or s.isdigit():
            if buf:
                segs.append({"start": cur_start, "text": re.sub(r"<[^>]+>", "", " ".join(buf)).strip()})
                buf = []
            continue
        if ts_pat.search(s):
            if buf:
                segs.append({"start": cur_start, "text": re.sub(r"<[^>]+>", "", " ".join(buf)).strip()})
                buf = []
            cur_start = _ts_to_seconds(s.split("-->")[0].strip())
            continue
        buf.append(s)

    if buf:
        segs.append({"start": cur_start, "text": re.sub(r"<[^>]+>", "", " ".join(buf)).strip()})

    # Plain text fallback (no timestamps)
    if not segs and raw_text.strip():
        chunks = [c.strip() for c in re.split(r"(?<=[.!?])\s+", raw_text.strip()) if c.strip()]
        segs = [{"start": float(i * 15), "text": c} for i, c in enumerate(chunks)]
    return [x for x in segs if x["text"]]


# --- Modular Platform Adapters ---
def extract_youtube_id(url: str) -> str | None:
    raw = (url or "").strip()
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


def detect_video_source(url: str) -> dict | None:
    """Detect platform, source type (embed/direct/webpage), and embed URL."""
    raw = (url or "").strip()
    if not raw:
        return None
    if not raw.startswith(("http://", "https://")):
        return None
    try:
        parsed = urlparse(raw)
        if not parsed.netloc:
            return None
    except Exception:
        return None

    host = parsed.netloc.lower().replace("www.", "")
    path_low = parsed.path.lower()

    # 1. YouTube
    yt_id = extract_youtube_id(raw)
    if yt_id:
        return {
            "platform": "YouTube",
            "source_type": "embed",
            "video_id": yt_id,
            "url": raw,
            "embed_url": f"https://www.youtube.com/embed/{yt_id}",
        }

    # 2. Vimeo
    if "vimeo.com" in host:
        m = re.search(r"/(?:video/)?(\d+)", parsed.path)
        if m:
            vid = m.group(1)
            return {
                "platform": "Vimeo",
                "source_type": "embed",
                "video_id": f"vimeo_{vid}",
                "raw_id": vid,
                "url": raw,
                "embed_url": f"https://player.vimeo.com/video/{vid}",
            }

    # 3. Dailymotion
    if "dailymotion.com" in host or host == "dai.ly":
        m = re.search(r"/(?:video/)?([A-Za-z0-9]+)", parsed.path)
        if m:
            vid = m.group(1)
            return {
                "platform": "Dailymotion",
                "source_type": "embed",
                "video_id": f"dm_{vid}",
                "raw_id": vid,
                "url": raw,
                "embed_url": f"https://www.dailymotion.com/embed/video/{vid}",
            }

    # 4. Facebook public videos
    if "facebook.com" in host or "fb.watch" in host:
        return {
            "platform": "Facebook",
            "source_type": "embed",
            "video_id": f"fb_{abs(hash(raw)) % 10**9}",
            "url": raw,
            "embed_url": f"https://www.facebook.com/plugins/video.php?href={quote(raw)}&show_text=false",
        }

    # 5. Direct Video / Audio File URL
    if path_low.endswith((".mp4", ".webm", ".mov", ".m4v", ".ogg", ".mp3", ".wav", ".m4a")):
        return {
            "platform": "Direct Media",
            "source_type": "direct",
            "video_id": f"media_{abs(hash(raw)) % 10**9}",
            "url": raw,
            "embed_url": raw,
        }

    # 6. Public Educational Webpage
    return {
        "platform": host,
        "source_type": "webpage",
        "video_id": f"web_{abs(hash(raw)) % 10**9}",
        "url": raw,
        "embed_url": None,
    }


def fetch_source_metadata(source: dict) -> dict:
    plat = source["platform"]
    meta = {
        "video_id": source["video_id"],
        "url": source["url"],
        "platform": plat,
        "source_type": source["source_type"],
        "embed_url": source.get("embed_url"),
        "title": f"{plat} Video",
        "channel": plat,
        "thumbnail": "",
    }
    try:
        if plat == "YouTube":
            r = requests.get("https://www.youtube.com/oembed", params={"url": source["url"], "format": "json"}, timeout=6)
            if r.ok:
                d = r.json()
                meta["title"] = d.get("title") or meta["title"]
                meta["channel"] = d.get("author_name") or plat
                meta["thumbnail"] = d.get("thumbnail_url") or f"https://img.youtube.com/vi/{source['video_id']}/hqdefault.jpg"
        elif plat == "Vimeo":
            r = requests.get("https://vimeo.com/api/oembed.json", params={"url": source["url"]}, timeout=6)
            if r.ok:
                d = r.json()
                meta["title"] = d.get("title") or meta["title"]
                meta["channel"] = d.get("author_name") or "Vimeo"
                meta["thumbnail"] = d.get("thumbnail_url") or ""
        elif plat == "Dailymotion":
            r = requests.get("https://www.dailymotion.com/services/oembed", params={"url": source["url"]}, timeout=6)
            if r.ok:
                d = r.json()
                meta["title"] = d.get("title") or meta["title"]
                meta["channel"] = d.get("author_name") or "Dailymotion"
                meta["thumbnail"] = d.get("thumbnail_url") or ""
        elif source["source_type"] == "direct":
            meta["title"] = Path(urlparse(source["url"]).path).name or "Direct Video"
    except Exception:
        pass
    return meta


def _parse_yt_caption_xml(xml_text: str) -> list[dict]:
    root = ET.fromstring(xml_text)
    segs: list[dict] = []
    for n in root.findall(".//text"):
        txt = "".join(n.itertext()).replace("\n", " ").strip()
        if txt:
            segs.append({"start": float(n.attrib.get("start", 0)), "text": txt})
    if not segs:
        for n in root.findall(".//p"):
            txt = "".join(n.itertext()).replace("\n", " ").strip()
            if txt:
                t_ms = float(n.attrib.get("t", 0))
                segs.append({"start": t_ms / 1000.0, "text": txt})
    return segs


def _fetch_youtube_transcript(video_id: str) -> list[dict] | None:
    # Tier 1: youtube_transcript_api (supports English + any available language fallback)
    try:
        from youtube_transcript_api import YouTubeTranscriptApi  # type: ignore

        api_obj = YouTubeTranscriptApi()
        if hasattr(api_obj, "list"):
            t_list = list(api_obj.list(video_id))
            chosen = next((t for t in t_list if str(t.language_code).startswith("en")), t_list[0] if t_list else None)
            if chosen:
                fetched = chosen.fetch()
                segs = [{"start": float(s.start), "text": str(s.text).strip()} for s in fetched if str(s.text).strip()]
                if segs:
                    return segs
        elif hasattr(YouTubeTranscriptApi, "list_transcripts"):
            t_list = list(YouTubeTranscriptApi.list_transcripts(video_id))
            chosen = next((t for t in t_list if str(t.language_code).startswith("en")), t_list[0] if t_list else None)
            if chosen:
                fetched = chosen.fetch()
                segs = [{"start": float(s.get("start", 0)), "text": str(s.get("text", "")).strip()} for s in fetched if str(s.get("text", "")).strip()]
                if segs:
                    return segs
    except Exception:
        pass

    # Tier 2: YouTube Innertube ANDROID client (handles ASR & non-English captions reliably)
    try:
        ir = requests.post(
            "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
            json={"context": {"client": {"clientName": "ANDROID", "clientVersion": "20.10.38"}}, "videoId": video_id},
            headers={"User-Agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14)", "Content-Type": "application/json"},
            timeout=10,
        )
        if ir.ok:
            tracks = ir.json().get("captions", {}).get("playerCaptionsTracklistRenderer", {}).get("captionTracks", [])
            en_track = next((t for t in tracks if str(t.get("languageCode", "")).startswith("en")), tracks[0] if tracks else None)
            if en_track and en_track.get("baseUrl"):
                xml_r = requests.get(en_track["baseUrl"], timeout=10)
                if xml_r.ok and xml_r.text.strip():
                    segs = _parse_yt_caption_xml(xml_r.text)
                    if segs:
                        return segs
    except Exception:
        pass

    # Tier 3: Watch-page captionTracks fallback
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
                        segs = _parse_yt_caption_xml(xml_r.text)
                        if segs:
                            return segs
    except Exception:
        pass
    return None


def _transcribe_direct_media(media_url: str, openai_key: str = "", gemini_key: str = "") -> tuple[list[dict] | None, str]:
    """Method 2: Download accessible direct media (max 25MB), extract audio with FFmpeg if available, transcribe via Whisper/Gemini."""
    if not openai_key and not gemini_key:
        return None, "Direct video transcription requires `OPENAI_API_KEY` (Whisper) or `GEMINI_API_KEY`."
    try:
        head = requests.head(media_url, allow_redirects=True, timeout=8)
        if head.status_code in (401, 403):
            return None, "This video URL is private or restricted (HTTP 401/403)."
        if head.status_code == 404 or head.status_code == 410:
            return None, "This video link appears expired or unavailable (HTTP 404/410)."

        r = requests.get(media_url, stream=True, timeout=20)
        if not r.ok:
            return None, f"Unable to access direct media (HTTP {r.status_code})."

        with tempfile.TemporaryDirectory() as tmpd:
            raw_path = Path(tmpd) / "input_media"
            total = 0
            max_bytes = 24 * 1024 * 1024
            with raw_path.open("wb") as f:
                for chunk in r.iter_content(chunk_size=65536):
                    total += len(chunk)
                    if total > max_bytes:
                        return None, "Direct video exceeds the 24MB inline limit; please upload its VTT/SRT/TXT transcript."
                    f.write(chunk)

            audio_path = raw_path
            ffmpeg_bin = shutil.which("ffmpeg")
            if ffmpeg_bin:
                mp3_path = Path(tmpd) / "audio.mp3"
                proc = subprocess.run(
                    [ffmpeg_bin, "-y", "-i", str(raw_path), "-vn", "-acodec", "libmp3lame", "-b:a", "64k", str(mp3_path)],
                    capture_output=True,
                    timeout=30,
                )
                if proc.returncode == 0 and mp3_path.exists():
                    audio_path = mp3_path

            if openai_key:
                with audio_path.open("rb") as af:
                    wr = requests.post(
                        "https://api.openai.com/v1/audio/transcriptions",
                        headers={"Authorization": f"Bearer {openai_key}"},
                        files={"file": (audio_path.name, af, "audio/mpeg")},
                        data={"model": "whisper-1", "response_format": "verbose_json"},
                        timeout=60,
                    )
                if wr.ok:
                    wd = wr.json()
                    if wd.get("segments"):
                        return [{"start": float(s["start"]), "text": s["text"].strip()} for s in wd["segments"] if s.get("text")], ""
                    if wd.get("text"):
                        return parse_vtt_srt(wd["text"]), ""
                return None, f"Whisper transcription failed ({wr.status_code})."

            if gemini_key:
                b64 = base64.b64encode(audio_path.read_bytes()).decode("ascii")
                gr = requests.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}",
                    json={
                        "contents": [{
                            "parts": [
                                {"text": "Transcribe the spoken educational audio accurately into clean paragraphs."},
                                {"inline_data": {"mime_type": "audio/mp3", "data": b64}},
                            ]
                        }]
                    },
                    timeout=60,
                )
                if gr.ok:
                    txt = gr.json()["candidates"][0]["content"]["parts"][0]["text"]
                    return parse_vtt_srt(txt), ""
                return None, f"Gemini audio transcription failed ({gr.status_code})."
    except Exception as exc:
        return None, f"Media processing failed: {exc}"
    return None, "Transcription unavailable."


def process_universal_video(
    source: dict,
    meta: dict,
    openai_key: str = "",
    gemini_key: str = "",
) -> tuple[list[dict] | None, str, str]:
    """
    4-tier processing priority:
      1. Existing Transcripts (YouTube / HTML5 <track> VTT/SRT)
      2. Direct Video Processing (FFmpeg + Whisper/Gemini)
      3. Webpage Video/Caption Inspection
      4. Honest fallback for Manual Upload (TXT/SRT/VTT)
    """
    plat = source["platform"]

    # Method 1: YouTube transcripts
    if plat == "YouTube":
        segs = _fetch_youtube_transcript(source["video_id"])
        if segs:
            return segs, "Method 1: Existing Captions", ""
        return None, "Unavailable", (
            "Captions are disabled or inaccessible for this YouTube video. "
            "Upload a TXT/SRT/VTT transcript file or paste the transcript below."
        )

    # Method 2: Direct media file (MP4/WebM/audio)
    if source["source_type"] == "direct":
        segs, err = _transcribe_direct_media(source["url"], openai_key=openai_key, gemini_key=gemini_key)
        if segs:
            return segs, "Method 2: Direct Audio Transcription", ""
        return None, "Unavailable", err

    # Method 3: Public educational webpage — inspect og:title, <video>, <track kind="captions|subtitles">
    if source["source_type"] == "webpage":
        try:
            r = requests.get(source["url"], headers={"User-Agent": "Mozilla/5.0"}, timeout=8)
            if r.status_code in (401, 403):
                return None, "Restricted", "This webpage requires login or is restricted (HTTP 401/403). Eduverse never bypasses authentication or paywalls."
            if r.ok:
                html = r.text
                t_m = re.search(r'<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)["\']', html, re.I)
                if t_m:
                    meta["title"] = t_m.group(1)
                track_m = re.search(r'<track[^>]+src=["\']([^"\']+\.(?:vtt|srt))["\']', html, re.I)
                if track_m:
                    t_url = urljoin(source["url"], track_m.group(1))
                    tr = requests.get(t_url, timeout=8)
                    if tr.ok and tr.text.strip():
                        segs = parse_vtt_srt(tr.text)
                        if segs:
                            return segs, "Method 1: Webpage VTT/SRT Captions", ""
                vid_m = re.search(r'<(?:video|source)[^>]+src=["\']([^"\']+\.(?:mp4|webm))["\']', html, re.I)
                if vid_m:
                    v_url = urljoin(source["url"], vid_m.group(1))
                    meta["embed_url"] = v_url
                    meta["source_type"] = "direct"
                    segs, err = _transcribe_direct_media(v_url, openai_key=openai_key, gemini_key=gemini_key)
                    if segs:
                        return segs, "Method 2: Extracted Webpage Video", ""
        except Exception as exc:
            return None, "Unavailable", f"Could not inspect webpage ({exc}). Please upload a TXT/SRT/VTT transcript below."

    return None, "Manual Needed", (
        f"Automatic transcript extraction is not available for **{plat}** without platform-restricted access. "
        "Upload a TXT, SRT, or VTT transcript file or paste the transcript below to generate AI study materials."
    )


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
    quiz_count: int = 5,
) -> tuple[dict | None, str]:
    trimmed = transcript_text.strip()[:18000]
    if len(trimmed) < 30:
        return None, "Transcript is too short to generate study materials."

    q_num = max(4, min(20, int(quiz_count)))
    prompt = (
        f"You are Eduverse AI Learn, an expert educational tutor. Analyze ONLY this video transcript "
        f"for '{title}' and return valid JSON with this exact schema:\n"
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
        f"Provide {q_num} quiz questions (each with exactly 4 options), at least 6 flashcards, and at least 4 important questions. "
        "Do not invent facts outside the transcript. Return ONLY JSON.\n\n"
        f"TRANSCRIPT:\n{trimmed}"
    )

    if gemini_key:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}"
            r = requests.post(url, json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=45)
            if r.ok:
                txt = r.json()["candidates"][0]["content"]["parts"][0]["text"]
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

    return _build_extractive_study_kit(title, trimmed, q_num), ""


def _build_extractive_study_kit(title: str, transcript_text: str, quiz_count: int = 5) -> dict:
    """Build structured study materials directly from the extracted transcript when no external LLM key is configured."""
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", transcript_text) if len(s.strip()) > 20]
    if not sentences:
        sentences = [transcript_text[:280]]

    words = re.findall(r"\b[A-Za-z][A-Za-z0-9_-]{3,}\b", transcript_text)
    stop = {"this", "that", "with", "from", "have", "will", "what", "when", "where", "which", "there", "their", "about", "they", "them", "these", "those", "into", "your", "more", "some", "very", "just", "like", "then", "than", "also", "here", "because", "could", "would", "should"}
    freq: dict[str, int] = {}
    for w in words:
        wl = w.lower()
        if wl not in stop:
            freq[w] = freq.get(w, 0) + 1
    key_topics = [k for k, _ in sorted(freq.items(), key=lambda x: x[1], reverse=True)[:6]] or [title.split()[0]]

    short_summary = " ".join(sentences[:2])[:400]
    detailed_summary = "\n\n".join([" ".join(sentences[i : i + 3]) for i in range(0, min(len(sentences), 9), 3)])

    notes_lines = [f"# {title}", "", "## Key Takeaways"]
    for s in sentences[:10]:
        notes_lines.append(f"- {s}")
    notes_lines.extend(["", "## Key Terms", ", ".join(f"**{k}**" for k in key_topics)])
    smart_notes = "\n".join(notes_lines)

    simple_explanations = [
        {"concept": kw, "explanation": next((s for s in sentences if kw.lower() in s.lower()), sentences[0])}
        for kw in key_topics[:4]
    ]

    important_questions = []
    for idx, kw in enumerate(key_topics[:4]):
        ctx = next((s for s in sentences if kw.lower() in s.lower()), sentences[idx % len(sentences)])
        important_questions.append({
            "type": "Short Answer" if idx % 2 == 0 else "Long Answer",
            "topic": kw,
            "question": f"Explain the role of {kw} as discussed in '{title}'.",
            "answer": ctx,
            "explanation": f"Derived directly from the transcript segment mentioning {kw}.",
        })

    quiz = []
    pool = key_topics + ["Context", "Method", "Principle", "Concept"]
    for qi in range(min(quiz_count, max(4, len(sentences)))):
        sent = sentences[qi % len(sentences)]
        target_kw = next((kw for kw in key_topics if kw.lower() in sent.lower()), key_topics[qi % len(key_topics)])
        blanked = re.sub(rf"\b{re.escape(target_kw)}\b", "_____", sent, count=1, flags=re.I)
        if blanked == sent:
            blanked = f"Which concept is directly discussed in: \"{sent[:140]}\"?"
        distractors = [w for w in pool if w.lower() != target_kw.lower()][:3]
        while len(distractors) < 3:
            distractors.append(f"Option {len(distractors) + 1}")
        opts = [target_kw] + distractors
        shift = qi % 4
        opts = opts[-shift:] + opts[:-shift] if shift else opts
        quiz.append({
            "question": blanked,
            "options": opts,
            "answer_index": opts.index(target_kw),
            "explanation": f"From the transcript: {sent[:180]}",
        })

    flashcards = []
    for fi in range(min(6, len(sentences))):
        sent = sentences[fi]
        kw = next((k for k in key_topics if k.lower() in sent.lower()), key_topics[fi % len(key_topics)])
        flashcards.append({
            "question": f"What does the lecture state about {kw}?" if fi < len(key_topics) else f"Key point #{fi + 1} from {title}",
            "answer": sent,
        })

    return {
        "short_summary": short_summary,
        "detailed_summary": detailed_summary,
        "simple_explanations": simple_explanations,
        "key_topics": key_topics,
        "smart_notes": smart_notes,
        "important_questions": important_questions,
        "quiz": quiz,
        "flashcards": flashcards,
    }


def _call_ai_json(prompt: str, gemini_key: str = "", openai_key: str = "") -> tuple[dict | None, str]:
    if gemini_key:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}"
            r = requests.post(url, json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=45)
            if r.ok:
                txt = r.json()["candidates"][0]["content"]["parts"][0]["text"]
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
    return None, "No AI API key configured (`GEMINI_API_KEY` or `OPENAI_API_KEY`)."


def regenerate_notes_with_ai(title: str, transcript_text: str, gemini_key: str = "", openai_key: str = "") -> tuple[str | None, str]:
    trimmed = transcript_text.strip()[:18000]
    if not gemini_key and not openai_key:
        return _build_extractive_study_kit(title, trimmed)["smart_notes"], ""
    prompt = (
        f"Create well-structured Markdown study notes for '{title}' from ONLY this transcript. "
        'Return JSON: {"smart_notes": "# Main Heading\\n\\n## Subheading\\n- **Key Concept:** ...\\n- **Definition:** ...\\n- Example: ...\\n> **Important:** ..."}. '
        f"Return ONLY JSON.\n\nTRANSCRIPT:\n{trimmed}"
    )
    data, err = _call_ai_json(prompt, gemini_key, openai_key)
    if err or not data or not data.get("smart_notes"):
        return None, err or "Could not regenerate notes."
    return str(data["smart_notes"]), ""


def generate_quiz_questions_with_ai(
    title: str,
    transcript_text: str,
    count: int = 5,
    gemini_key: str = "",
    openai_key: str = "",
) -> tuple[list[dict] | None, str]:
    trimmed = transcript_text.strip()[:18000]
    q_num = max(5, min(20, int(count)))
    if not gemini_key and not openai_key:
        return _build_extractive_study_kit(title, trimmed, q_num)["quiz"], ""
    prompt = (
        f"Generate exactly {q_num} multiple-choice questions for '{title}' using ONLY this transcript. "
        'Return JSON: {"quiz": [{"question": "...", "options": ["A","B","C","D"], "answer_index": 0, "explanation": "..."}]}. '
        f"Each question must have 4 options and 1 correct answer_index (0-3). Return ONLY JSON.\n\nTRANSCRIPT:\n{trimmed}"
    )
    data, err = _call_ai_json(prompt, gemini_key, openai_key)
    if err or not data or not data.get("quiz"):
        return None, err or "Could not generate quiz questions."
    return list(data["quiz"]), ""


def build_simple_pdf(title: str, body_text: str) -> bytes:
    lines = [title, "=" * min(60, len(title)), ""]
    for raw_line in body_text.splitlines():
        clean = raw_line.encode("latin-1", "replace").decode("latin-1")
        while len(clean) > 84:
            lines.append(clean[:84])
            clean = clean[84:]
        lines.append(clean)
    lines = lines[:48]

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


def save_video_history(email: str, meta: dict, transcript: list[dict], kit: dict) -> int:
    init_ai_learn_db()
    clean = email.strip().lower()
    now = time.time()
    with _conn() as con:
        cur = con.execute(
            """
            INSERT INTO ai_video_history (user_email, video_id, url, title, channel, thumbnail, platform, source_type, transcript_json, study_kit_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                clean,
                meta["video_id"],
                meta["url"],
                meta["title"],
                meta["channel"],
                meta.get("thumbnail", ""),
                meta.get("platform", "Web"),
                meta.get("source_type", "webpage"),
                json.dumps(transcript),
                json.dumps(kit),
                now,
            ),
        )
        return int(cur.lastrowid or 0)


def list_video_history(email: str) -> list[dict]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT * FROM ai_video_history WHERE user_email = ? ORDER BY created_at DESC LIMIT 50",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def delete_video_history(email: str, history_id: int) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute("DELETE FROM ai_video_history WHERE id = ? AND user_email = ?", (int(history_id), clean))


def save_user_note(email: str, video_id: str, title: str, content: str) -> int:
    init_ai_learn_db()
    clean = email.strip().lower()
    now = time.time()
    with _conn() as con:
        cur = con.execute(
            "INSERT INTO ai_saved_notes (user_email, video_id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
            (clean, video_id, title, content, now, now),
        )
        return int(cur.lastrowid or 0)


def upsert_video_note(email: str, video_id: str, title: str, content: str) -> int:
    init_ai_learn_db()
    clean = email.strip().lower()
    now = time.time()
    with _conn() as con:
        existing = con.execute(
            "SELECT id FROM ai_saved_notes WHERE user_email = ? AND video_id = ? ORDER BY updated_at DESC LIMIT 1",
            (clean, video_id),
        ).fetchone()
        if existing:
            con.execute(
                "UPDATE ai_saved_notes SET title = ?, content = ?, updated_at = ? WHERE id = ? AND user_email = ?",
                (title, content, now, int(existing["id"]), clean),
            )
            return int(existing["id"])
        cur = con.execute(
            "INSERT INTO ai_saved_notes (user_email, video_id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
            (clean, video_id, title, content, now, now),
        )
        return int(cur.lastrowid or 0)


def update_user_note(email: str, note_id: int, title: str, content: str) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute(
            "UPDATE ai_saved_notes SET title = ?, content = ?, updated_at = ? WHERE id = ? AND user_email = ?",
            (title, content, time.time(), int(note_id), clean),
        )


def delete_user_note(email: str, note_id: int) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute("DELETE FROM ai_saved_notes WHERE id = ? AND user_email = ?", (int(note_id), clean))


def list_user_notes(email: str) -> list[dict]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT * FROM ai_saved_notes WHERE user_email = ? ORDER BY updated_at DESC",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def save_quiz(email: str, video_id: str, title: str, source_title: str, questions: list[dict]) -> int:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        existing = con.execute(
            "SELECT id FROM ai_quizzes WHERE user_email = ? AND video_id = ? ORDER BY created_at DESC LIMIT 1",
            (clean, video_id),
        ).fetchone()
        if existing:
            con.execute(
                "UPDATE ai_quizzes SET title = ?, source_title = ?, questions_json = ?, created_at = ? WHERE id = ? AND user_email = ?",
                (title, source_title, json.dumps(questions), time.time(), int(existing["id"]), clean),
            )
            return int(existing["id"])
        cur = con.execute(
            "INSERT INTO ai_quizzes (user_email, video_id, title, source_title, questions_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (clean, video_id, title, source_title, json.dumps(questions), time.time()),
        )
        return int(cur.lastrowid or 0)


def list_user_quizzes(email: str) -> list[dict]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT * FROM ai_quizzes WHERE user_email = ? ORDER BY created_at DESC",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def delete_quiz(email: str, quiz_id: int) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute("DELETE FROM ai_quiz_attempts WHERE quiz_id = ? AND user_email = ?", (int(quiz_id), clean))
        con.execute("DELETE FROM ai_quizzes WHERE id = ? AND user_email = ?", (int(quiz_id), clean))


def save_quiz_attempt(
    email: str,
    quiz_id: int,
    video_id: str,
    answers: dict | list,
    current_idx: int,
    score: int,
    total: int,
    status: str = "in_progress",
) -> int:
    init_ai_learn_db()
    clean = email.strip().lower()
    now = time.time()
    pct = round((score / total) * 100, 1) if total > 0 else 0.0
    comp_at = now if status == "completed" else 0.0
    with _conn() as con:
        in_prog = con.execute(
            "SELECT id FROM ai_quiz_attempts WHERE user_email = ? AND quiz_id = ? AND status = 'in_progress' ORDER BY updated_at DESC LIMIT 1",
            (clean, int(quiz_id)),
        ).fetchone()
        if in_prog:
            con.execute(
                """
                UPDATE ai_quiz_attempts
                SET answers_json = ?, current_idx = ?, score = ?, total = ?, percentage = ?, status = ?, updated_at = ?, completed_at = ?
                WHERE id = ? AND user_email = ?
                """,
                (json.dumps(answers), int(current_idx), int(score), int(total), pct, status, now, comp_at, int(in_prog["id"]), clean),
            )
            return int(in_prog["id"])
        cur = con.execute(
            """
            INSERT INTO ai_quiz_attempts (user_email, quiz_id, video_id, answers_json, current_idx, score, total, percentage, status, updated_at, completed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (clean, int(quiz_id), video_id, json.dumps(answers), int(current_idx), int(score), int(total), pct, status, now, comp_at),
        )
        return int(cur.lastrowid or 0)


def get_latest_quiz_attempt(email: str, quiz_id: int) -> dict | None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        row = con.execute(
            "SELECT * FROM ai_quiz_attempts WHERE user_email = ? AND quiz_id = ? ORDER BY updated_at DESC LIMIT 1",
            (clean, int(quiz_id)),
        ).fetchone()
    return dict(row) if row else None


def save_flashcard_collection(email: str, video_id: str, title: str, cards: list[dict]) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute(
            """
            INSERT INTO ai_flashcard_collections (user_email, video_id, title, cards_json, created_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_email, video_id) DO UPDATE SET title = excluded.title, cards_json = excluded.cards_json
            """,
            (clean, video_id, title, json.dumps(cards), time.time()),
        )


def list_flashcard_collections(email: str) -> list[dict]:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        rows = con.execute(
            "SELECT * FROM ai_flashcard_collections WHERE user_email = ? ORDER BY created_at DESC",
            (clean,),
        ).fetchall()
    return [dict(r) for r in rows]


def delete_flashcard_collection(email: str, video_id: str) -> None:
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        con.execute("DELETE FROM ai_flashcard_collections WHERE user_email = ? AND video_id = ?", (clean, video_id))
        con.execute("DELETE FROM ai_flashcard_states WHERE user_email = ? AND video_id = ?", (clean, video_id))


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


def claim_xp_once(email: str, award_key: str, xp: int) -> bool:
    """Return True and record XP award only if this award_key has not been awarded to the user yet."""
    init_ai_learn_db()
    clean = email.strip().lower()
    with _conn() as con:
        existing = con.execute(
            "SELECT 1 FROM ai_xp_awards WHERE user_email = ? AND award_key = ?",
            (clean, award_key),
        ).fetchone()
        if existing:
            return False
        con.execute(
            "INSERT INTO ai_xp_awards (user_email, award_key, xp, awarded_at) VALUES (?, ?, ?, ?)",
            (clean, award_key, int(xp), time.time()),
        )
        return True

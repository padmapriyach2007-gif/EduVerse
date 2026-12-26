import sqlite3
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(".streamlit/eduverse_achievements.db")

LEVELS = [
    (1, "Beginner", 0),
    (2, "Curious Learner", 500),
    (3, "Knowledge Seeker", 1200),
    (4, "Skill Builder", 2200),
    (5, "Code Explorer", 3500),
    (6, "Quiz Challenger", 5000),
    (7, "Tech Innovator", 7000),
    (8, "Peer Mentor", 9500),
    (9, "Grand Scholar", 12500),
    (10, "Eduverse Legend", 16000),
]

ACHIEVEMENTS = [
    # Common (50-100 XP) - 8
    ("first-spark", "First Spark", "Earned your first XP on Eduverse.", "Academic Excellence", "Common", 50, "total_xp", 1, "✨"),
    ("streak-3", "3-Day Igniter", "Maintained a 3-day learning streak.", "Streaks", "Common", 75, "streak", 3, "🔥"),
    ("lesson-1", "First Lesson", "Completed your first video lesson.", "Courses", "Common", 60, "lessons_completed", 1, "🎬"),
    ("quiz-first", "Quiz Rookie", "Completed your first QuizVerse assessment.", "Quizzes", "Common", 70, "quizzes_completed", 1, "🧠"),
    ("code-first", "Hello World", "Solved your first coding or game challenge.", "Coding", "Common", 80, "challenges_solved", 1, "💻"),
    ("notes-bookmark-1", "Note Taker", "Bookmarked your first Study Note.", "Academic Excellence", "Common", 50, "notes_bookmarked", 1, "🔖"),
    ("community-first", "Voice in the Verse", "Published your first Community discussion.", "Group Activities", "Common", 90, "community_posts", 1, "💬"),
    ("skill-profile", "Skill Sharer", "Listed at least 2 skills you can teach.", "Peer Mentoring", "Common", 100, "teach_skills", 2, "🤝"),
    # Rare (150-300 XP) - 8
    ("streak-7", "7-Day Velocity", "Maintained a 7-day continuous learning streak.", "Streaks", "Rare", 150, "streak", 7, "🔥"),
    ("lesson-sprinter", "Lesson Sprinter", "Completed 5 video lessons across courses.", "Courses", "Rare", 200, "lessons_completed", 5, "🚀"),
    ("quiz-5", "Quiz Regular", "Completed 5 quizzes in QuizVerse.", "Quizzes", "Rare", 220, "quizzes_completed", 5, "🎯"),
    ("code-ninja", "Code Ninja", "Solved 3 coding or Game Arena challenges.", "Coding", "Rare", 180, "challenges_solved", 3, "🥷"),
    ("notes-scholar", "Archive Scholar", "Bookmarked 3 Study Notes for revision.", "Academic Excellence", "Rare", 160, "notes_bookmarked", 3, "📖"),
    ("skill-swap-1", "Peer Connector", "Initiated a 1-on-1 Skill Exchange request.", "Peer Mentoring", "Rare", 200, "skill_swaps_started", 1, "🔗"),
    ("community-3", "Community Catalyst", "Published 3 helpful Community discussions.", "Group Activities", "Rare", 240, "community_posts", 3, "🌐"),
    ("subject-web", "Web Architect", "Completed 3 lessons across courses.", "Subject Mastery", "Rare", 280, "lessons_completed", 3, "🧭"),
    # Epic (350-600 XP) - 8
    ("streak-14", "Fortnight Focus", "Maintained a 14-day learning streak.", "Streaks", "Epic", 400, "streak", 14, "⚡"),
    ("quiz-master", "QuizVerse Ace", "Scored 100% on a timed QuizVerse challenge.", "Quizzes", "Epic", 350, "perfect_quizzes", 1, "🏆"),
    ("quiz-perfect-3", "Precision Mind", "Scored 100% on 3 different quizzes.", "Quizzes", "Epic", 500, "perfect_quizzes", 3, "💎"),
    ("code-10", "Algorithm Tactician", "Solved 10 coding & debugging challenges.", "Coding", "Epic", 450, "challenges_solved", 10, "⚙️"),
    ("lesson-10", "Course Conqueror", "Completed 10 video lessons.", "Courses", "Epic", 420, "lessons_completed", 10, "🎓"),
    ("xp-5000", "Rising Titan", "Accumulated 5,000 total XP.", "Academic Excellence", "Epic", 550, "total_xp", 5000, "🌟"),
    ("skill-mentor", "Peer Mentor", "Completed a 1-on-1 Skill Exchange session.", "Peer Mentoring", "Epic", 480, "skill_swaps_completed", 1, "🤝"),
    ("creative-builder", "Creative Builder", "Earned 300+ Skill Coins from games & mentoring.", "Creative Projects", "Epic", 600, "skill_coins", 300, "🎨"),
    # Legendary (700-1500 XP) - 6
    ("streak-30", "Unstoppable Orbit", "Maintained a 30-day continuous learning streak.", "Streaks", "Legendary", 900, "streak", 30, "☄️"),
    ("code-25", "Grandmaster Debugger", "Solved 25 coding & Game Arena challenges.", "Coding", "Legendary", 1000, "challenges_solved", 25, "👑"),
    ("skill-mentor-5", "Guiding Star", "Completed 5 peer mentoring Skill Exchange sessions.", "Peer Mentoring", "Legendary", 1100, "skill_swaps_completed", 5, "🌠"),
    ("subject-mastery", "Polymath Scholar", "Mastered 15 lessons across multiple tracks.", "Subject Mastery", "Legendary", 850, "lessons_completed", 15, "📜"),
    ("xp-10000", "Quantum Scholar", "Reached 10,000 accumulated XP.", "Academic Excellence", "Legendary", 1200, "total_xp", 10000, "⚛️"),
    ("eduverse-legend", "Eduverse Legend", "Unlocked 20+ achievements across Eduverse.", "Subject Mastery", "Legendary", 1500, "unlocked_count", 20, "🏅"),
    # Platinum Champion (1000 XP)
    ("platinum-daily", "Platinum Daily Champion", "Defeated every Practice Competitor on the Daily Champions leaderboard.", "Subject Mastery", "Legendary", 1000, "platinum_daily", 1, "💠"),
    ("platinum-weekly", "Platinum Weekly Champion", "Defeated every Practice Competitor on the Weekly Champions leaderboard.", "Subject Mastery", "Legendary", 1000, "platinum_weekly", 1, "💠"),
]

SIMULATED_COMPETITORS = [
    {
        "id": "bot-arjun",
        "name": "Arjun Patel",
        "is_bot": True,
        "level": 7,
        "title": "Tech Innovator",
        "daily_xp": 420,
        "weekly_xp": 6420,
        "medals": ["🥇", "🥈", "🏆"],
        "achievements": ["QuizVerse Ace (Epic)", "Algorithm Tactician (Epic)", "Polymath Scholar (Legendary)"],
        "avatar_palette": ("#56D9EE", "#9B7BFF"),
    },
    {
        "id": "bot-maya",
        "name": "Maya Lin",
        "is_bot": True,
        "level": 6,
        "title": "Quiz Challenger",
        "daily_xp": 360,
        "weekly_xp": 5890,
        "medals": ["🥈", "🥉", "🎨"],
        "achievements": ["Web Architect (Rare)", "Creative Builder (Epic)", "Peer Mentor (Epic)"],
        "avatar_palette": ("#F17BC4", "#9B7BFF"),
    },
    {
        "id": "bot-sofia",
        "name": "Sofia Alvarez",
        "is_bot": True,
        "level": 5,
        "title": "Code Explorer",
        "daily_xp": 290,
        "weekly_xp": 4310,
        "medals": ["🥉", "💻"],
        "achievements": ["Code Ninja (Rare)", "Archive Scholar (Rare)", "Community Catalyst (Rare)"],
        "avatar_palette": ("#9B7BFF", "#56D9EE"),
    },
    {
        "id": "bot-devon",
        "name": "Devon Brooks",
        "is_bot": True,
        "level": 4,
        "title": "Skill Builder",
        "daily_xp": 210,
        "weekly_xp": 3740,
        "medals": ["✨", "📖"],
        "achievements": ["Hello World (Common)", "Lesson Sprinter (Rare)", "Peer Connector (Rare)"],
        "avatar_palette": ("#34D399", "#56D9EE"),
    },
]


def _conn():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    return c


def reset_user_progress(user_email: str) -> None:
    """Clear all achievement, mission, XP, and leaderboard records for a fresh user."""
    with _conn() as c:
        for tbl in (
            "student_achievements",
            "achievement_progress",
            "xp_transactions",
            "leaderboard_stats",
            "victory_history",
            "mission_claims",
        ):
            c.execute(f"DELETE FROM {tbl} WHERE user_email = ?", (user_email,))


def init_db():
    with _conn() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS achievement_definitions (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                rarity TEXT NOT NULL,
                xp_reward INTEGER NOT NULL,
                metric_key TEXT NOT NULL,
                target_value INTEGER NOT NULL,
                icon TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS student_levels (
                level INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                min_xp INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS student_achievements (
                user_email TEXT NOT NULL,
                achievement_id TEXT NOT NULL,
                unlocked_at TEXT NOT NULL,
                PRIMARY KEY (user_email, achievement_id)
            );
            CREATE TABLE IF NOT EXISTS achievement_progress (
                user_email TEXT NOT NULL,
                metric_key TEXT NOT NULL,
                current_value INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (user_email, metric_key)
            );
            CREATE TABLE IF NOT EXISTS xp_transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                source TEXT NOT NULL,
                reason TEXT NOT NULL,
                xp_amount INTEGER NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS leaderboard_stats (
                user_email TEXT PRIMARY KEY,
                daily_xp INTEGER NOT NULL DEFAULT 0,
                weekly_xp INTEGER NOT NULL DEFAULT 0,
                personal_best_daily INTEGER NOT NULL DEFAULT 0,
                personal_best_weekly INTEGER NOT NULL DEFAULT 0,
                win_streak INTEGER NOT NULL DEFAULT 0,
                platinum_daily_period TEXT NOT NULL DEFAULT '',
                platinum_weekly_period TEXT NOT NULL DEFAULT '',
                last_daily_key TEXT NOT NULL DEFAULT '',
                last_weekly_key TEXT NOT NULL DEFAULT ''
            );
            CREATE TABLE IF NOT EXISTS victory_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                period_type TEXT NOT NULL,
                period_key TEXT NOT NULL,
                xp_at_victory INTEGER NOT NULL,
                medal_earned TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS mission_claims (
                user_email TEXT NOT NULL,
                mission_id TEXT NOT NULL,
                period_key TEXT NOT NULL,
                xp_reward INTEGER NOT NULL,
                claimed_at TEXT NOT NULL,
                PRIMARY KEY (user_email, mission_id, period_key)
            );
            """
        )
        c.executemany(
            "INSERT OR REPLACE INTO achievement_definitions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            ACHIEVEMENTS,
        )
        c.executemany("INSERT OR REPLACE INTO student_levels VALUES (?, ?, ?)", LEVELS)


def record_xp_tx(user_email: str, source: str, reason: str, xp_amount: int):
    if xp_amount <= 0:
        return
    now = datetime.now(timezone.utc).isoformat()
    with _conn() as c:
        c.execute(
            "INSERT INTO xp_transactions (user_email, source, reason, xp_amount, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_email, source, reason, xp_amount, now),
        )


def sync_and_unlock(user_email: str, metrics: dict) -> tuple[list[dict], int]:
    now = datetime.now(timezone.utc).isoformat()
    newly_unlocked = []
    bonus_xp = 0
    with _conn() as c:
        for k, v in metrics.items():
            c.execute(
                """
                INSERT INTO achievement_progress (user_email, metric_key, current_value, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(user_email, metric_key) DO UPDATE SET
                  current_value = MAX(achievement_progress.current_value, excluded.current_value),
                  updated_at = excluded.updated_at
                """,
                (user_email, k, int(v), now),
            )
        unlocked = {
            r["achievement_id"]
            for r in c.execute("SELECT achievement_id FROM student_achievements WHERE user_email = ?", (user_email,))
        }
        prog = {
            r["metric_key"]: r["current_value"]
            for r in c.execute("SELECT metric_key, current_value FROM achievement_progress WHERE user_email = ?", (user_email,))
        }
        prog["unlocked_count"] = len(unlocked)

        for _ in range(2):
            for aid, name, desc, cat, rarity, xp_reward, mkey, target, icon in ACHIEVEMENTS:
                if aid in unlocked:
                    continue
                if prog.get(mkey, 0) >= target:
                    cur = c.execute(
                        "INSERT OR IGNORE INTO student_achievements (user_email, achievement_id, unlocked_at) VALUES (?, ?, ?)",
                        (user_email, aid, now),
                    )
                    if cur.rowcount > 0:
                        unlocked.add(aid)
                        prog["unlocked_count"] = len(unlocked)
                        newly_unlocked.append({"id": aid, "name": name, "rarity": rarity, "xp_reward": xp_reward, "icon": icon})
                        bonus_xp += xp_reward
                        c.execute(
                            "INSERT INTO xp_transactions (user_email, source, reason, xp_amount, created_at) VALUES (?, ?, ?, ?, ?)",
                            (user_email, "achievement", f'Unlocked "{name}" ({rarity})', xp_reward, now),
                        )
    return newly_unlocked, bonus_xp


def get_level_info(total_xp: int) -> dict:
    cur_lvl, cur_title, cur_min = LEVELS[0]
    next_min = LEVELS[1][2]
    for idx, (lvl, title, min_xp) in enumerate(LEVELS):
        if total_xp >= min_xp:
            cur_lvl, cur_title, cur_min = lvl, title, min_xp
            next_min = LEVELS[idx + 1][2] if idx + 1 < len(LEVELS) else min_xp
    span = max(1, next_min - cur_min)
    pct = 100 if next_min == cur_min else min(100, int(((total_xp - cur_min) / span) * 100))
    return {
        "level": cur_lvl,
        "title": cur_title,
        "total_xp": total_xp,
        "xp_to_next": max(0, next_min - total_xp),
        "progress_pct": pct,
    }


def get_dashboard_data(user_email: str, total_xp: int) -> dict:
    with _conn() as c:
        unlocked = {
            r["achievement_id"]: r["unlocked_at"]
            for r in c.execute(
                "SELECT achievement_id, unlocked_at FROM student_achievements WHERE user_email = ? ORDER BY unlocked_at DESC",
                (user_email,),
            )
        }
        prog = {
            r["metric_key"]: r["current_value"]
            for r in c.execute(
                "SELECT metric_key, current_value FROM achievement_progress WHERE user_email = ?",
                (user_email,),
            )
        }
        prog["unlocked_count"] = len(unlocked)
        txs = [
            dict(r)
            for r in c.execute(
                "SELECT source, reason, xp_amount, created_at FROM xp_transactions WHERE user_email = ? ORDER BY id DESC LIMIT 12",
                (user_email,),
            )
        ]

    items = []
    for aid, name, desc, cat, rarity, xp_reward, mkey, target, icon in ACHIEVEMENTS:
        cur_val = min(target, prog.get(mkey, 0))
        is_un = aid in unlocked
        status = "Unlocked" if is_un else ("In Progress" if cur_val > 0 else "Locked")
        items.append(
            {
                "id": aid,
                "name": name,
                "description": desc,
                "category": cat,
                "rarity": rarity,
                "xp_reward": xp_reward,
                "current": cur_val,
                "target": target,
                "status": status,
                "icon": icon,
                "unlocked_at": unlocked.get(aid),
            }
        )
    return {"level_info": get_level_info(total_xp), "achievements": items, "transactions": txs}


def _current_period_keys() -> tuple[str, str]:
    now = datetime.now()
    daily_key = now.strftime("%Y-%m-%d")
    iso_year, iso_week, _ = now.isocalendar()
    weekly_key = f"{iso_year}-W{iso_week:02d}"
    return daily_key, weekly_key


def get_or_sync_leaderboard_stats(user_email: str, xp_delta: int = 0) -> dict:
    daily_key, weekly_key = _current_period_keys()
    now_iso = datetime.now(timezone.utc).isoformat()
    with _conn() as c:
        row = c.execute("SELECT * FROM leaderboard_stats WHERE user_email = ?", (user_email,)).fetchone()
        if not row:
            c.execute(
                """
                INSERT INTO leaderboard_stats
                (user_email, daily_xp, weekly_xp, personal_best_daily, personal_best_weekly, win_streak, last_daily_key, last_weekly_key)
                VALUES (?, 0, 0, 0, 0, 0, ?, ?)
                """,
                (user_email, daily_key, weekly_key),
            )
            row = c.execute("SELECT * FROM leaderboard_stats WHERE user_email = ?", (user_email,)).fetchone()

        daily_xp = row["daily_xp"] if row["last_daily_key"] == daily_key else 0
        weekly_xp = row["weekly_xp"] if row["last_weekly_key"] == weekly_key else 0

        if xp_delta > 0:
            daily_xp += xp_delta
            weekly_xp += xp_delta

        best_daily = max(row["personal_best_daily"], daily_xp)
        best_weekly = max(row["personal_best_weekly"], weekly_xp)

        c.execute(
            """
            UPDATE leaderboard_stats
            SET daily_xp = ?, weekly_xp = ?, personal_best_daily = ?, personal_best_weekly = ?,
                last_daily_key = ?, last_weekly_key = ?
            WHERE user_email = ?
            """,
            (daily_xp, weekly_xp, best_daily, best_weekly, daily_key, weekly_key, user_email),
        )

        victories = [
            dict(r)
            for r in c.execute(
                "SELECT period_type, period_key, xp_at_victory, medal_earned, created_at FROM victory_history WHERE user_email = ? ORDER BY id DESC LIMIT 10",
                (user_email,),
            )
        ]

    return {
        "daily_xp": daily_xp,
        "weekly_xp": weekly_xp,
        "personal_best_daily": best_daily,
        "personal_best_weekly": best_weekly,
        "win_streak": row["win_streak"],
        "platinum_daily_period": row["platinum_daily_period"],
        "platinum_weekly_period": row["platinum_weekly_period"],
        "daily_key": daily_key,
        "weekly_key": weekly_key,
        "victories": victories,
    }


def check_and_award_platinum(user_email: str, mode: str, user_xp: int) -> dict | None:
    """Award Platinum Champion (+1000 XP) once per challenge period if user beats all BOTs."""
    max_bot_xp = max(b["daily_xp"] if mode == "daily" else b["weekly_xp"] for b in SIMULATED_COMPETITORS)
    if user_xp <= max_bot_xp:
        return None

    daily_key, weekly_key = _current_period_keys()
    period_key = daily_key if mode == "daily" else weekly_key
    col_name = "platinum_daily_period" if mode == "daily" else "platinum_weekly_period"
    now_iso = datetime.now(timezone.utc).isoformat()

    with _conn() as c:
        row = c.execute("SELECT * FROM leaderboard_stats WHERE user_email = ?", (user_email,)).fetchone()
        if not row or row[col_name] == period_key:
            return None

        c.execute(
            f"UPDATE leaderboard_stats SET {col_name} = ?, win_streak = win_streak + 1 WHERE user_email = ?",
            (period_key, user_email),
        )
        c.execute(
            "INSERT INTO victory_history (user_email, period_type, period_key, xp_at_victory, medal_earned, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (user_email, mode.capitalize(), period_key, user_xp, "Platinum Champion Medal", now_iso),
        )
        c.execute(
            "INSERT INTO xp_transactions (user_email, source, reason, xp_amount, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_email, "platinum", f"DEFEAT THE CHAMPIONS ({mode.capitalize()} {period_key})", 1000, now_iso),
        )

    return {"bonus_xp": 1000, "period_key": period_key, "mode": mode}


MISSION_DEFS = [
    {"id": "daily-lesson", "scope": "Daily", "title": "Lesson Explorer", "desc": "Complete at least 1 video lesson.", "metric": "lessons_completed", "target": 1, "xp": 60, "icon": "🎬"},
    {"id": "daily-quiz", "scope": "Daily", "title": "Quiz Challenger", "desc": "Complete at least 1 QuizVerse assessment.", "metric": "quizzes_completed", "target": 1, "xp": 80, "icon": "🧠"},
    {"id": "daily-code", "scope": "Daily", "title": "Code Builder", "desc": "Solve 1 Practice or Game Arena challenge.", "metric": "challenges_solved", "target": 1, "xp": 90, "icon": "💻"},
    {"id": "weekly-scholar", "scope": "Weekly", "title": "Weekly Scholar", "desc": "Complete 3 video lessons across courses.", "metric": "lessons_completed", "target": 3, "xp": 200, "icon": "📚"},
    {"id": "weekly-community", "scope": "Weekly", "title": "Community Voice", "desc": "Publish 1 helpful Community discussion.", "metric": "community_posts", "target": 1, "xp": 120, "icon": "💬"},
]


def get_missions_status(user_email: str, metrics: dict) -> list[dict]:
    daily_key, weekly_key = _current_period_keys()
    with _conn() as c:
        claims = {
            (r["mission_id"], r["period_key"])
            for r in c.execute("SELECT mission_id, period_key FROM mission_claims WHERE user_email = ?", (user_email,))
        }
    out = []
    for m in MISSION_DEFS:
        pkey = daily_key if m["scope"] == "Daily" else weekly_key
        cur = min(m["target"], int(metrics.get(m["metric"], 0)))
        claimed = cur >= m["target"] and (m["id"], pkey) in claims
        out.append({**m, "period_key": pkey, "current": cur, "completed": cur >= m["target"], "claimed": claimed})
    return out


def claim_mission_reward(user_email: str, mission_id: str, metrics: dict) -> int:
    m = next((x for x in MISSION_DEFS if x["id"] == mission_id), None)
    if not m:
        return 0
    if int(metrics.get(m["metric"], 0)) < m["target"]:
        return 0
    daily_key, weekly_key = _current_period_keys()
    pkey = daily_key if m["scope"] == "Daily" else weekly_key
    now = datetime.now(timezone.utc).isoformat()
    with _conn() as c:
        cur = c.execute(
            "INSERT OR IGNORE INTO mission_claims (user_email, mission_id, period_key, xp_reward, claimed_at) VALUES (?, ?, ?, ?, ?)",
            (user_email, mission_id, pkey, m["xp"], now),
        )
        if cur.rowcount > 0:
            c.execute(
                "INSERT INTO xp_transactions (user_email, source, reason, xp_amount, created_at) VALUES (?, ?, ?, ?, ?)",
                (user_email, "mission", f"Mission Completed: {m['title']} ({m['scope']})", m["xp"], now),
            )
            return m["xp"]
    return 0

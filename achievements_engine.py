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
    ("first-spark", "First Spark", "Joined Eduverse and started your learning journey.", "Academic Excellence", "Common", 50, "joined", 1, "✨"),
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
]


def _conn():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    return c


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

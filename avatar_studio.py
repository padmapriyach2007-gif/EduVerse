DEFAULT_AVATAR = {
    "body_style": "Classic",
    "skin_tone": "#38BDF8",
    "face_shape": "Oval",
    "eye_style": "Bright",
    "eye_color": "#BAE6FD",
    "eyebrow_style": "Natural",
    "mouth_style": "Smile",
    "hair_style": "ShortWave",
    "hair_color": "#1E1B4B",
    "clothing": "Hoodie",
    "clothing_color": "#7C3AED",
    "accessory": "Headphones",
    "special": "None",
    "pose": "Front",
    "zoom": 1.0,
}

SUIT_PALETTES = {
    "#7C3AED": ("#9B7BFF", "#5B21B6"),
    "#2563EB": ("#3B82F6", "#1E40AF"),
    "#0EA5E9": ("#38BDF8", "#0369A1"),
    "#EC4899": ("#F472B6", "#9D174D"),
    "#10B981": ("#34D399", "#065F46"),
    "#1E293B": ("#E2E8F0", "#64748B"),
    "#EF4444": ("#EF4444", "#991B1B"),
    "#F97316": ("#FB923C", "#C2410C"),
    "#22C55E": ("#4ADE80", "#15803D"),
}

UNLOCKABLE_ITEMS = {
    "ScholarGlasses": ("quiz-5", "Complete 5 quizzes (Quiz Regular)"),
    "LightningHeadphones": ("streak-7", "Maintain a 7-day streak (7-Day Velocity)"),
    "CodeNinjaHoodie": ("code-25", "Complete 25 coding challenges (Grandmaster Debugger)"),
    "GoldenCrown": ("level_10", "Reach Level 10: Eduverse Legend"),
    "PlatinumCrown": ("platinum", "Earn a Platinum Champion Medal"),
    "PlatinumFireAura": ("platinum", "Earn a Platinum Champion Medal"),
    "AchievementMedal": ("any_achievement", "Unlock at least 1 achievement"),
}


def is_item_unlocked(item_key: str, unlocked_ids: set[str], level: int) -> tuple[bool, str]:
    if item_key not in UNLOCKABLE_ITEMS:
        return True, ""
    req, label = UNLOCKABLE_ITEMS[item_key]
    if req == "level_10":
        return level >= 10, label
    if req == "platinum":
        return ("platinum-daily" in unlocked_ids or "platinum-weekly" in unlocked_ids), label
    if req == "any_achievement":
        return len(unlocked_ids) > 0, label
    return req in unlocked_ids, label


def render_avatar_svg(cfg: dict, size: int = 160) -> str:
    c = {**DEFAULT_AVATAR, **(cfg or {})}
    ccol = c.get("clothing_color", "#7C3AED")
    main_col, dark_col = SUIT_PALETTES.get(ccol, (ccol, "#1E1B4B"))
    cloth = c.get("clothing", "Hoodie")
    if cloth == "CodeNinjaHoodie":
        main_col, dark_col = "#1E293B", "#090D16"
    elif cloth == "StudentUniform":
        main_col, dark_col = "#3B82F6", "#1E3A8A"

    body_scale = 1.06 if c.get("body_style") == "Athletic" else (0.92 if c.get("body_style") == "Chibi" else 1.0)
    sp = c.get("special", "None")
    acc = c.get("accessory", "Headphones")
    visor_main = c.get("eye_color", "#93C5FD")

    parts = [f'<svg width="{size}" height="{size}" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">']

    # Special background aura / wings
    if sp in ("FireAura", "PlatinumFireAura"):
        acol = "#67E8F9" if sp == "PlatinumFireAura" else "#FB923C"
        afill = "rgba(103,232,249,0.22)" if sp == "PlatinumFireAura" else "rgba(251,146,60,0.26)"
        parts.append(f'<path d="M24 118 Q14 78 40 48 Q36 26 60 18 Q72 4 84 18 Q108 26 102 48 Q126 78 114 118 Z" fill="{afill}" stroke="{acol}" stroke-width="2"/>')
    if sp == "GamingWings":
        parts.append('<g fill="rgba(167,139,250,0.35)" stroke="#67E8F9" stroke-width="2"><path d="M40 82 L10 56 L18 88 L36 96 Z"/><path d="M98 82 L128 56 L120 88 L102 96 Z"/></g>')

    parts.append(f'<g transform="translate(70, 76) scale({body_scale}) translate(-70, -76)">')

    # Ground shadow
    parts.append('<ellipse cx="68" cy="124" rx="34" ry="8" fill="rgba(0,0,0,0.48)"/>')

    # Backpack on right side
    parts.append(f'<rect x="86" y="54" width="22" height="44" rx="9" fill="{dark_col}" stroke="#080B16" stroke-width="5"/>')
    parts.append(f'<path d="M90 58 H102 V72 H90 Z" fill="{main_col}" opacity="0.55"/>')

    # Main Space-Bean Body + Two Legs with bold black outline
    parts.append(
        f'<path d="M40 58 C40 34, 52 26, 68 26 C84 26, 94 34, 94 58 L94 110 '
        f'C94 117, 89 121, 82 121 C76 121, 73 117, 73 111 L73 103 L61 103 L61 111 '
        f'C61 117, 57 121, 50 121 C44 121, 40 117, 40 110 Z" '
        f'fill="{main_col}" stroke="#080B16" stroke-width="5.5" stroke-linejoin="round"/>'
    )
    # Lower two-tone shading inside body
    parts.append(
        f'<path d="M43 84 Q68 92 91 80 L91 110 C91 115, 87 118, 82 118 C77 118, 76 115, 76 110 L76 100 L58 100 L58 110 C58 115, 55 118, 50 118 C46 118, 43 115, 43 110 Z" '
        f'fill="{dark_col}" opacity="0.65"/>'
    )

    # Clothing details on crewmate suit
    if cloth == "StudentUniform":
        parts.append('<path d="M58 84 L66 104 L74 84 Z" fill="#F8FAFC" opacity="0.9"/><path d="M64 88 L68 88 L67 104 L65 104 Z" fill="#A78BFA"/>')
    elif cloth == "GamingJersey":
        parts.append('<path d="M45 92 H89" stroke="#67E8F9" stroke-width="3" opacity="0.85"/>')
    elif cloth == "Jacket":
        parts.append('<line x1="67" y1="78" x2="67" y2="100" stroke="#080B16" stroke-width="3"/>')

    # Glossy Visor on left-front
    vfill = "#1E293B" if acc == "Sunglasses" else visor_main
    parts.append(f'<rect x="31" y="45" width="44" height="26" rx="13" fill="{vfill}" stroke="#080B16" stroke-width="5"/>')
    parts.append('<path d="M35 61 Q53 68 71 60" stroke="#475569" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.55"/>')
    parts.append('<ellipse cx="48" cy="52" rx="12" ry="4.5" fill="#FFFFFF" opacity="0.85"/>')

    # Accessories on Crewmate
    if acc in ("Glasses", "ScholarGlasses"):
        gcol = "#FBBF24" if acc == "ScholarGlasses" else "#67E8F9"
        parts.append(f'<rect x="31" y="45" width="44" height="26" rx="13" fill="none" stroke="{gcol}" stroke-width="2.5"/>')
    elif acc in ("Headphones", "LightningHeadphones"):
        hcol = "#FBBF24" if acc == "LightningHeadphones" else "#A78BFA"
        parts.append(f'<path d="M38 44 A30 26 0 0 1 96 48" fill="none" stroke="{hcol}" stroke-width="4.5" stroke-linecap="round"/>')
        parts.append(f'<rect x="88" y="44" width="9" height="16" rx="4" fill="{hcol}" stroke="#080B16" stroke-width="2"/>')
    elif acc == "Cap":
        parts.append('<path d="M38 34 Q67 16 94 34 Z" fill="#67E8F9" stroke="#080B16" stroke-width="3.5"/>')
        parts.append('<path d="M26 34 H84" stroke="#080B16" stroke-width="5" stroke-linecap="round"/>')

    # Achievement Medal on chest
    if sp == "AchievementMedal":
        parts.append('<circle cx="67" cy="92" r="7" fill="#FBBF24" stroke="#080B16" stroke-width="2.5"/>')

    # Crowns on top of crewmate head
    if sp in ("SilverCrown", "GoldenCrown", "PlatinumCrown"):
        cfill = "#E0F2FE" if sp == "PlatinumCrown" else ("#FBBF24" if sp == "GoldenCrown" else "#CBD5E1")
        parts.append(f'<path d="M48 29 L52 14 L61 22 L68 10 L75 22 L84 14 L88 29 Z" fill="{cfill}" stroke="#080B16" stroke-width="3" stroke-linejoin="round"/>')

    parts.append("</g>")
    if sp == "MagicalSparkles":
        parts.append('<g fill="#67E8F9" font-size="13"><text x="16" y="34">✦</text><text x="114" y="42" fill="#F17BC4">✧</text><text x="20" y="108" fill="#A78BFA">✦</text></g>')
    parts.append("</svg>")
    return "".join(parts)

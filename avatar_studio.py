DEFAULT_AVATAR = {
    "body_style": "Classic",
    "skin_tone": "#F6C6A5",
    "face_shape": "Oval",
    "eye_style": "Bright",
    "eye_color": "#38BDF8",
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
    zoom = float(c.get("zoom", 1.0))
    body_scale = 1.08 if c["body_style"] == "Athletic" else (0.92 if c["body_style"] == "Chibi" else 1.0)
    scale = round(zoom * body_scale, 3)
    head_rx = 22 if c["face_shape"] == "Round" else (21 if c["face_shape"] == "Square" else 20)
    head_ry = 22 if c["face_shape"] == "Round" else (21 if c["face_shape"] == "Square" else 23)

    parts = [
        f'<svg width="{size}" height="{size}" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">',
    ]

    sp = c.get("special", "None")
    if sp in ("FireAura", "PlatinumFireAura"):
        col = "#67E8F9" if sp == "PlatinumFireAura" else "#FB923C"
        fill = "rgba(103,232,249,0.22)" if sp == "PlatinumFireAura" else "rgba(251,146,60,0.26)"
        parts.append(
            f'<path d="M28 112 Q18 75 42 52 Q36 32 58 24 Q70 8 82 24 Q104 32 98 52 Q122 75 112 112 Z" fill="{fill}" stroke="{col}" stroke-width="1.5"/>'
        )
    if sp == "GamingWings":
        parts.append('<g fill="rgba(155,123,255,0.28)" stroke="#56D9EE" stroke-width="1.5"><path d="M44 88 L12 62 L18 92 L38 102 Z"/><path d="M96 88 L128 62 L122 92 L102 102 Z"/></g>')
    if c.get("accessory") == "Backpack":
        parts.append('<rect x="40" y="84" width="60" height="34" rx="10" fill="#334155" stroke="#56D9EE" stroke-width="1.5"/>')

    parts.append(f'<g transform="translate(70, 74) scale({scale}) translate(-70, -74)">')

    # Clothing
    cloth = c.get("clothing", "Hoodie")
    ccol = c.get("clothing_color", "#7C3AED")
    if cloth == "CodeNinjaHoodie":
        parts.append('<path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill="#0F172A" stroke="#56D9EE" stroke-width="2"/>')
    elif cloth == "Jacket":
        parts.append(f'<path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill="{ccol}"/><path d="M62 92 L70 128 L78 92 Z" fill="#0F172A"/>')
    elif cloth == "StudentUniform":
        parts.append('<path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill="#1E293B"/><path d="M60 90 L70 108 L80 90 Z" fill="#F8FAFC"/><path d="M68 96 L72 96 L71 116 L69 116 Z" fill="#9B7BFF"/>')
    else:
        parts.append(f'<path d="M36 128 C38 98, 50 90, 70 90 C90 90, 102 98, 104 128 Z" fill="{ccol}"/>')

    skin = c.get("skin_tone", "#F6C6A5")
    if c.get("pose") == "Wave":
        parts.append(f'<path d="M98 102 Q116 86 112 68" stroke="{skin}" stroke-width="8" stroke-linecap="round" fill="none"/>')
    elif c.get("pose") == "Victory":
        parts.append(f'<path d="M42 102 Q24 84 28 66" stroke="{skin}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M98 102 Q116 84 112 66" stroke="{skin}" stroke-width="8" stroke-linecap="round" fill="none"/>')

    # Head
    cyber_stroke = ' stroke="#56D9EE" stroke-width="1.5"' if c["body_style"] == "Cyber" else ""
    parts.append(f'<rect x="63" y="76" width="14" height="18" rx="6" fill="{skin}"/>')
    parts.append(f'<ellipse cx="70" cy="58" rx="{head_rx}" ry="{head_ry}" fill="{skin}"{cyber_stroke}/>')

    # Hair
    hs = c.get("hair_style", "ShortWave")
    hc = c.get("hair_color", "#1E1B4B")
    if hs == "Bob":
        parts.append(f'<path d="M46 58 Q46 30 70 30 Q94 30 94 58 L96 74 L86 70 L86 52 Q70 46 54 52 L54 70 L44 74 Z" fill="{hc}"/>')
    elif hs == "Ponytail":
        parts.append(f'<circle cx="94" cy="48" r="10" fill="{hc}"/><path d="M48 54 Q50 32 70 32 Q90 32 92 54 Q76 44 48 54 Z" fill="{hc}"/>')
    elif hs == "Spiky":
        parts.append(f'<path d="M46 54 L42 36 L56 42 L64 24 L74 38 L86 24 L90 42 L100 36 L94 54 Q70 44 46 54 Z" fill="{hc}"/>')
    elif hs == "Curly":
        parts.append(f'<g fill="{hc}"><circle cx="54" cy="42" r="10"/><circle cx="70" cy="36" r="11"/><circle cx="86" cy="42" r="10"/></g>')
    elif hs == "Buzz":
        parts.append(f'<path d="M49 52 Q52 34 70 34 Q88 34 91 52 Q70 44 49 52 Z" fill="{hc}"/>')
    else:
        parts.append(f'<path d="M47 54 Q48 30 70 30 Q92 30 93 54 Q80 42 70 45 Q58 42 47 54 Z" fill="{hc}"/>')

    # Eyebrows
    eb = c.get("eyebrow_style", "Natural")
    eb_w = "2.8" if eb == "Bold" else "1.8"
    if eb == "Arched":
        parts.append(f'<g stroke="#1E1B4B" stroke-width="{eb_w}" stroke-linecap="round" fill="none"><path d="M54 48 Q60 44 65 48"/><path d="M75 48 Q80 44 86 48"/></g>')
    else:
        parts.append(f'<g stroke="#1E1B4B" stroke-width="{eb_w}" stroke-linecap="round" fill="none"><path d="M54 47 L65 47"/><path d="M75 47 L86 47"/></g>')

    # Eyes
    es = c.get("eye_style", "Bright")
    ec = c.get("eye_color", "#38BDF8")
    if es == "Happy":
        parts.append('<g stroke="#0F172A" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M55 56 Q60 51 65 56"/><path d="M75 56 Q80 51 85 56"/></g>')
    else:
        r = "3.2" if es == "Focused" else "4"
        parts.append(f'<circle cx="60" cy="56" r="{r}" fill="{ec}"/><circle cx="80" cy="56" r="{r}" fill="{ec}"/><circle cx="61" cy="54.8" r="1.3" fill="#FFFFFF"/><circle cx="81" cy="54.8" r="1.3" fill="#FFFFFF"/>')

    # Mouth
    ms = c.get("mouth_style", "Smile")
    if ms == "Grin":
        parts.append('<path d="M62 67 Q70 75 78 67 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>')
    elif ms == "Cool":
        parts.append('<line x1="63" y1="69" x2="77" y2="67" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>')
    else:
        parts.append('<path d="M62 67 Q70 74 78 67" stroke="#0F172A" stroke-width="2" fill="none" stroke-linecap="round"/>')

    # Accessories
    acc = c.get("accessory", "Headphones")
    if acc in ("Glasses", "ScholarGlasses", "Sunglasses"):
        gfill = "rgba(15,23,42,0.85)" if acc == "Sunglasses" else "rgba(86,217,238,0.12)"
        gstroke = "#FBBF24" if acc == "ScholarGlasses" else "#56D9EE"
        parts.append(f'<g fill="{gfill}" stroke="{gstroke}" stroke-width="1.8"><rect x="52" y="50" width="15" height="11" rx="3"/><rect x="73" y="50" width="15" height="11" rx="3"/><line x1="67" y1="55" x2="73" y2="55"/></g>')
    elif acc in ("Headphones", "LightningHeadphones"):
        hcol = "#FBBF24" if acc == "LightningHeadphones" else "#9B7BFF"
        earcol = "#FBBF24" if acc == "LightningHeadphones" else "#56D9EE"
        parts.append(f'<path d="M46 56 A24 24 0 0 1 94 56" fill="none" stroke="{hcol}" stroke-width="4"/><rect x="42" y="50" width="7" height="15" rx="3" fill="{earcol}"/><rect x="91" y="50" width="7" height="15" rx="3" fill="{earcol}"/>')
    elif acc == "Cap":
        parts.append('<path d="M47 42 Q70 24 93 42 Z" fill="#56D9EE"/><rect x="45" y="40" width="54" height="5" rx="2.5" fill="#9B7BFF"/>')

    # Special Chest/Head
    if sp == "AchievementMedal":
        parts.append('<line x1="66" y1="90" x2="70" y2="105" stroke="#FBBF24" stroke-width="2"/><line x1="74" y1="90" x2="70" y2="105" stroke="#FBBF24" stroke-width="2"/><circle cx="70" cy="108" r="6" fill="#FBBF24" stroke="#FFFFFF" stroke-width="1.2"/>')
    if sp in ("SilverCrown", "GoldenCrown", "PlatinumCrown"):
        cfill = "#E0F2FE" if sp == "PlatinumCrown" else ("#FBBF24" if sp == "GoldenCrown" else "#CBD5E1")
        cstroke = "#56D9EE" if sp == "PlatinumCrown" else "#FFFFFF"
        parts.append(f'<path d="M54 32 L57 18 L65 25 L70 14 L75 25 L83 18 L86 32 Z" fill="{cfill}" stroke="{cstroke}" stroke-width="1.2"/>')

    parts.append("</g>")
    if sp == "MagicalSparkles":
        parts.append('<g fill="#56D9EE" font-size="12"><text x="18" y="34">✦</text><text x="112" y="42" fill="#F17BC4">✧</text><text x="22" y="106" fill="#9B7BFF">✦</text></g>')
    parts.append("</svg>")
    return "".join(parts)

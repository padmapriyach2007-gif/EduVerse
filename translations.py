import json
import streamlit.components.v1 as components

SUPPORTED_LANGUAGES = [
    "English",
    "Telugu (తెలుగు)",
    "Hindi (हिन्दी)",
    "Tamil (தமிழ்)",
    "Kannada (ಕನ್ನಡ)",
    "Spanish (Español)",
    "French (Français)",
    "German (Deutsch)",
    "Japanese (日本語)",
]

LANG_ALIASES = {
    "English": "English",
    "Telugu": "Telugu (తెలుగు)",
    "Hindi": "Hindi (हिन्दी)",
    "Tamil": "Tamil (தமிழ்)",
    "Kannada": "Kannada (ಕನ್ನಡ)",
    "Spanish": "Spanish (Español)",
    "French": "French (Français)",
    "German": "German (Deutsch)",
    "Japanese": "Japanese (日本語)",
}

UI_STRINGS: dict[str, dict[str, str]] = {
    "Telugu (తెలుగు)": {
        "Overview": "అవలోకనం",
        "Video Learning": "వీడియో లెర్నింగ్",
        "Study Notes": "స్టడీ నోట్స్",
        "Practice Arena": "ప్రాక్టీస్ అరేనా",
        "QuizVerse": "క్విజ్‌వర్స్",
        "Game Arena": "గేమ్ అరేనా",
        "Skill Exchange": "స్కిల్ ఎక్స్ఛేంజ్",
        "AI Tutor": "AI ట్యూటర్",
        "Community": "కమ్యూనిటీ",
        "Achievements": "విజయాలు",
        "Learning Preferences": "లెర్నింగ్ ప్రాధాన్యతలు",
        "Settings": "సెట్టింగ్‌లు",
        "Logout": "లాగ్ అవుట్",
        "Profile & Account": "ప్రొఫైల్ & ఖాతా",
        "Study Goals & Productivity": "అధ్యయన లక్ష్యాలు & ఉత్పాదకత",
        "Notifications": "నోటిఫికేషన్లు",
        "Appearance & Customization": "రూపం & కస్టమైజేషన్",
        "Privacy & Security": "గోప్యత & భద్రత",
        "Settings Categories": "సెట్టింగ్‌ల వర్గాలు",
        "Display Name": "ప్రదర్శన పేరు",
        "Email Address": "ఇమెయిల్ చిరునామా",
        "Preferred Language": "ఇష్టపడే భాష",
        "Save Preferences": "ప్రాధాన్యతలను సేవ్ చేయండి",
        "Save Study Goals": "అధ్యయన లక్ష్యాలను సేవ్ చేయండి",
        "Reset to Defaults": "డిఫాల్ట్‌కు రీసెట్ చేయండి",
        "Total XP": "మొత్తం XP",
        "Current Streak": "ప్రస్తుత స్ట్రీక్",
        "Lessons Completed": "పూర్తయిన పాఠాలు",
        "Daily Goal": "రోజువారీ లక్ష్యం",
        "Skill Coins": "స్కిల్ నాణేలు",
        "Randomize Avatar": "అవతార్ మార్చండి",
        "Avatar Creator Studio": "అవతార్ క్రియేటర్ స్టూడియో",
        "Preferred Learning Style": "ఇష్టపడే అభ్యాస శైలి",
        "Difficulty Level": "కష్టతర స్థాయి",
        "Preferred Subjects / Technologies": "ఇష్టపడే విషయాలు / సాంకేతికతలు",
        "Learning Pace": "అభ్యాస వేగం",
        "Content Format Preferences": "కంటెంట్ ఫార్మాట్ ప్రాధాన్యతలు",
        "Daily Learning Goal": "రోజువారీ అభ్యాస లక్ష్యం",
        "Weekly Learning Goal": "వారపు అభ్యాస లక్ష్యం",
        "Pomodoro Timer Duration (15–60 min)": "పోమోడోరో టైమర్ వ్యవధి (15–60 నిమి)",
        "Break Duration (5–20 min)": "విరామ వ్యవధి (5–20 నిమి)",
        "Daily Study Reminders": "రోజువారీ అధ్యయన రిమైండర్లు",
        "Focus Mode": "ఫోకస్ మోడ్",
        "Notification Control Center": "నోటిఫికేషన్ నియంత్రణ కేంద్రం",
        "Start a discussion (+25 XP)": "చర్చను ప్రారంభించండి (+25 XP)",
        "Latest": "తాజా",
        "Popular": "ప్రజాదరణ పొందిన",
        "My Posts": "నా పోస్ట్‌లు",
    },
    "Hindi (हिन्दी)": {
        "Overview": "अवलोकन",
        "Video Learning": "वीडियो लर्निंग",
        "Study Notes": "अध्ययन नोट्स",
        "Practice Arena": "प्रैक्टिस एरीना",
        "QuizVerse": "क्विज़वर्स",
        "Game Arena": "गेम एरीना",
        "Skill Exchange": "स्किल एक्सचेंज",
        "AI Tutor": "AI ट्यूटर",
        "Community": "कम्युनिटी",
        "Achievements": "उपलब्धियां",
        "Learning Preferences": "लर्निंग प्राथमिकताएं",
        "Settings": "सेटिंग्स",
        "Logout": "लॉग आउट",
        "Profile & Account": "प्रोफ़ाइल और खाता",
        "Study Goals & Productivity": "अध्ययन लक्ष्य और उत्पादकता",
        "Notifications": "सूचनाएं",
        "Appearance & Customization": "दिखावट और कस्टमाइज़ेशन",
        "Privacy & Security": "गोपनीयता और सुरक्षा",
        "Settings Categories": "सेटिंग श्रेणियाँ",
        "Display Name": "प्रदर्शित नाम",
        "Email Address": "ईमेल पता",
        "Preferred Language": "पसंदीदा भाषा",
        "Save Preferences": "प्राथमिकताएं सहेजें",
        "Save Study Goals": "अध्ययन लक्ष्य सहेजें",
        "Reset to Defaults": "डिफ़ॉल्ट पर रीसेट करें",
        "Total XP": "कुल XP",
        "Current Streak": "वर्तमान स्ट्रीक",
        "Lessons Completed": "पूर्ण पाठ",
        "Daily Goal": "दैनिक लक्ष्य",
        "Skill Coins": "स्किल कॉइन्स",
        "Randomize Avatar": "अवतार बदलें",
        "Avatar Creator Studio": "अवतार क्रिएटर स्टूडियो",
        "Preferred Learning Style": "पसंदीदा सीखने की शैली",
        "Difficulty Level": "कठिनाई स्तर",
        "Preferred Subjects / Technologies": "पसंदीदा विषय / तकनीक",
        "Learning Pace": "सीखने की गति",
        "Content Format Preferences": "सामग्री प्रारूप प्राथमिकताएं",
        "Daily Learning Goal": "दैनिक सीखने का लक्ष्य",
        "Weekly Learning Goal": "साप्ताहिक सीखने का लक्ष्य",
        "Daily Study Reminders": "दैनिक अध्ययन अनुस्मारक",
        "Focus Mode": "फ़ोकस मोड",
        "Latest": "नवीनतम",
        "Popular": "लोकप्रिय",
        "My Posts": "मेरी पोस्ट",
    },
    "Tamil (தமிழ்)": {
        "Overview": "கண்ணோட்டம்",
        "Video Learning": "வீடியோ கற்றல்",
        "Study Notes": "படிப்பு குறிப்புகள்",
        "Practice Arena": "பயிற்சி களம்",
        "QuizVerse": "வினாடி வினா",
        "Game Arena": "விளையாட்டு களம்",
        "Skill Exchange": "திறன் பரிமாற்றம்",
        "AI Tutor": "AI ஆசிரியர்",
        "Community": "சமூகம்",
        "Achievements": "சாதனைகள்",
        "Learning Preferences": "கற்றல் விருப்பங்கள்",
        "Settings": "அமைப்புகள்",
        "Logout": "வெளியேறு",
        "Profile & Account": "சுயவிவரம் & கணக்கு",
        "Study Goals & Productivity": "படிப்பு இலக்குகள்",
        "Notifications": "அறிவிப்புகள்",
        "Appearance & Customization": "தோற்றம்",
        "Privacy & Security": "தனியுரிமை & பாதுகாப்பு",
        "Settings Categories": "அமைப்பு வகைகள்",
        "Display Name": "காட்சி பெயர்",
        "Email Address": "மின்னஞ்சல் முகவரி",
        "Preferred Language": "விருப்பமான மொழி",
        "Save Preferences": "விருப்பங்களை சேமி",
        "Save Study Goals": "இலக்குகளை சேமி",
        "Reset to Defaults": "இயல்புநிலைக்கு மீட்டமை",
    },
    "Kannada (ಕನ್ನಡ)": {
        "Overview": "ಅವಲೋಕನ",
        "Video Learning": "ವೀಡಿಯೊ ಕಲಿಕೆ",
        "Study Notes": "ಅಧ್ಯಯನ ಟಿಪ್ಪಣಿಗಳು",
        "Practice Arena": "ಅಭ್ಯಾಸ ಕಣ",
        "QuizVerse": "ಕ್ವಿಜ್‌ವರ್ಸ್",
        "Game Arena": "ಗೇಮ್ ಅರೀನಾ",
        "Skill Exchange": "ಕೌಶಲ್ಯ ವಿನಿಮಯ",
        "AI Tutor": "AI ಬೋಧಕ",
        "Community": "ಸಮುದಾಯ",
        "Achievements": "ಸಾಧನೆಗಳು",
        "Learning Preferences": "ಕಲಿಕೆಯ ಆದ್ಯತೆಗಳು",
        "Settings": "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
        "Logout": "ಲಾಗ್ ಔಟ್",
        "Profile & Account": "ಪ್ರೊಫೈಲ್ ಮತ್ತು ಖಾತೆ",
        "Study Goals & Productivity": "ಅಧ್ಯಯನ ಗುರಿಗಳು",
        "Notifications": "ಅಧಿಸೂಚನೆಗಳು",
        "Appearance & Customization": "ನೋಟ ಮತ್ತು ಕಸ್ಟಮೈಸೇಶನ್",
        "Privacy & Security": "ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ",
        "Settings Categories": "ಸೆಟ್ಟಿಂಗ್ ವಿಭಾಗಗಳು",
        "Display Name": "ಪ್ರದರ್ಶನ ಹೆಸರು",
        "Email Address": "ಇಮೇಲ್ ವಿಳಾಸ",
        "Preferred Language": "ಆದ್ಯತೆಯ ಭಾಷೆ",
        "Save Preferences": "ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಿ",
    },
    "Spanish (Español)": {
        "Overview": "Resumen",
        "Video Learning": "Videoaprendizaje",
        "Study Notes": "Apuntes",
        "Practice Arena": "Práctica",
        "QuizVerse": "Cuestionarios",
        "Game Arena": "Juegos",
        "Skill Exchange": "Intercambio",
        "AI Tutor": "Tutor IA",
        "Community": "Comunidad",
        "Achievements": "Logros",
        "Learning Preferences": "Preferencias",
        "Settings": "Configuración",
        "Logout": "Cerrar sesión",
        "Profile & Account": "Perfil y cuenta",
        "Study Goals & Productivity": "Metas de estudio",
        "Notifications": "Notificaciones",
        "Appearance & Customization": "Apariencia",
        "Privacy & Security": "Privacidad y seguridad",
        "Settings Categories": "Categorías de configuración",
        "Display Name": "Nombre visible",
        "Email Address": "Correo electrónico",
        "Preferred Language": "Idioma preferido",
        "Save Preferences": "Guardar preferencias",
        "Save Study Goals": "Guardar metas",
    },
    "French (Français)": {
        "Overview": "Aperçu",
        "Video Learning": "Vidéos",
        "Study Notes": "Notes de cours",
        "Practice Arena": "Pratique",
        "QuizVerse": "QuizVerse",
        "Game Arena": "Jeux",
        "Skill Exchange": "Échange",
        "AI Tutor": "Tuteur IA",
        "Community": "Communauté",
        "Achievements": "Succès",
        "Learning Preferences": "Préférences",
        "Settings": "Paramètres",
        "Logout": "Déconnexion",
        "Profile & Account": "Profil et compte",
        "Study Goals & Productivity": "Objectifs d'étude",
        "Notifications": "Notifications",
        "Appearance & Customization": "Apparence",
        "Privacy & Security": "Confidentialité",
        "Settings Categories": "Catégories",
        "Display Name": "Nom affiché",
        "Email Address": "Adresse e-mail",
        "Preferred Language": "Langue préférée",
        "Save Preferences": "Enregistrer",
        "Save Study Goals": "Enregistrer les objectifs",
    },
    "German (Deutsch)": {
        "Overview": "Übersicht",
        "Video Learning": "Videokurse",
        "Study Notes": "Lernnotizen",
        "Practice Arena": "Übungsarena",
        "QuizVerse": "QuizVerse",
        "Game Arena": "Spielarena",
        "Skill Exchange": "Fähigkeitentausch",
        "AI Tutor": "KI-Tutor",
        "Community": "Community",
        "Achievements": "Erfolge",
        "Learning Preferences": "Lernpräferenzen",
        "Settings": "Einstellungen",
        "Logout": "Abmelden",
        "Profile & Account": "Profil & Konto",
        "Study Goals & Productivity": "Lernziele",
        "Notifications": "Benachrichtigungen",
        "Appearance & Customization": "Darstellung",
        "Privacy & Security": "Datenschutz & Sicherheit",
        "Settings Categories": "Einstellungskategorien",
        "Display Name": "Anzeigename",
        "Email Address": "E-Mail-Adresse",
        "Preferred Language": "Bevorzugte Sprache",
        "Save Preferences": "Einstellungen speichern",
    },
    "Japanese (日本語)": {
        "Overview": "概要",
        "Video Learning": "動画学習",
        "Study Notes": "学習ノート",
        "Practice Arena": "練習アリーナ",
        "QuizVerse": "クイズ",
        "Game Arena": "ゲームアリーナ",
        "Skill Exchange": "スキル交換",
        "AI Tutor": "AIチューター",
        "Community": "コミュニティ",
        "Achievements": "実績",
        "Learning Preferences": "学習設定",
        "Settings": "設定",
        "Logout": "ログアウト",
        "Profile & Account": "プロフィール",
        "Study Goals & Productivity": "学習目標",
        "Notifications": "通知",
        "Appearance & Customization": "外観",
        "Privacy & Security": "プライバシー",
        "Settings Categories": "設定カテゴリ",
        "Display Name": "表示名",
        "Email Address": "メールアドレス",
        "Preferred Language": "優先言語",
        "Save Preferences": "設定を保存",
    },
}


def normalize_lang(lang: str | None) -> str:
    if not lang:
        return "English"
    return LANG_ALIASES.get(lang, lang if lang in UI_STRINGS or lang == "English" else "English")


def tr(text: str, lang: str | None) -> str:
    canon = normalize_lang(lang)
    if canon == "English":
        return text
    return UI_STRINGS.get(canon, {}).get(text, text)


def inject_dom_translator(lang: str | None) -> None:
    canon = normalize_lang(lang)
    mapping = UI_STRINGS.get(canon, {}) if canon != "English" else {}
    payload = json.dumps(mapping, ensure_ascii=False)
    components.html(
        f"""
        <script>
        (function() {{
            const dict = {payload};
            const pDoc = window.parent && window.parent.document;
            if (!pDoc) return;
            window.parent.__eduLangDict = dict;

            function applyTranslations(root) {{
                const d = window.parent.__eduLangDict || {{}};
                if (!Object.keys(d).length) return;
                const walker = pDoc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
                let node;
                while ((node = walker.nextNode())) {{
                    const parent = node.parentElement;
                    if (!parent) continue;
                    const tag = parent.tagName;
                    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'PRE') continue;
                    const raw = node.nodeValue;
                    const trimmed = raw && raw.trim();
                    if (!trimmed) continue;
                    if (d[trimmed]) {{
                        node.nodeValue = raw.replace(trimmed, d[trimmed]);
                    }}
                }}
            }}

            if (Object.keys(dict).length) {{
                applyTranslations(pDoc.body);
                if (!window.parent.__eduLangObserver) {{
                    const obs = new MutationObserver((muts) => {{
                        for (const m of muts) {{
                            for (const n of m.addedNodes) {{
                                if (n.nodeType === 1) applyTranslations(n);
                            }}
                        }}
                    }});
                    obs.observe(pDoc.body, {{ childList: true, subtree: true }});
                    window.parent.__eduLangObserver = obs;
                }}
            }}
        }})();
        </script>
        """,
        height=0,
        scrolling=False,
    )

from pathlib import Path
import streamlit.components.v1 as components

_COMPONENT_DIR = Path(__file__).parent
_pw_comp = components.declare_component("edu_password_panel", path=str(_COMPONENT_DIR))


def password_panel(
    theme_mode: str = "Dark",
    accent_color: str = "#9B7BFF",
    key: str | None = None,
) -> dict | None:
    """Bidirectional live password strength + caps-lock + match component."""
    return _pw_comp(
        themeMode=theme_mode,
        accentColor=accent_color,
        default=None,
        key=key,
    )

from pathlib import Path
import streamlit.components.v1 as components

_COMPONENT_DIR = Path(__file__).parent
_notif_center_func = components.declare_component("edu_notification_center", path=str(_COMPONENT_DIR))


def notification_center(settings: dict, key: str | None = None) -> dict | None:
    """Bidirectional Notification Control Center custom component."""
    payload = {
        "notif_daily": bool(settings.get("notif_daily", True)),
        "notif_assignments": bool(settings.get("notif_assignments", True)),
        "notif_quizzes": bool(settings.get("notif_quizzes", True)),
        "notif_achievements": bool(settings.get("notif_achievements", True)),
        "notif_weekly_report": bool(settings.get("notif_weekly_report", True)),
        "notif_email": bool(settings.get("notif_email", True)),
        "notif_push": bool(settings.get("notif_push", False)),
    }
    return _notif_center_func(settings=payload, default=None, key=key)

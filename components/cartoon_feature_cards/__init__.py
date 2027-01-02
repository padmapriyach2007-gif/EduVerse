from pathlib import Path
import streamlit.components.v1 as components

_COMPONENT_DIR = Path(__file__).parent
_cfc_func = components.declare_component("edu_cartoon_feature_cards", path=str(_COMPONENT_DIR))


def cartoon_feature_cards(has_video: bool = False, key: str | None = None) -> dict | None:
    """Bidirectional playful cartoon feature cards returning chosen section without losing state."""
    return _cfc_func(hasVideo=bool(has_video), default=None, key=key)

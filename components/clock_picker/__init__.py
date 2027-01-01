from pathlib import Path
import streamlit.components.v1 as components

_COMPONENT_DIR = Path(__file__).parent
_clock_picker_func = components.declare_component("edu_clock_picker", path=str(_COMPONENT_DIR))


def clock_picker(
    label: str,
    value_seconds: int,
    min_seconds: int = 0,
    max_seconds: int = 86399,
    mode: str = "duration",
    size: str = "normal",
    default_unit: str = "minutes",
    key: str | None = None,
) -> int:
    """Bidirectional SVG/JS circular clock picker returning total seconds."""
    res = _clock_picker_func(
        label=label,
        valueSeconds=int(value_seconds),
        minSeconds=int(min_seconds),
        maxSeconds=int(max_seconds),
        mode=mode,
        size=size,
        defaultUnit=default_unit,
        default=int(value_seconds),
        key=key,
    )
    return int(res) if res is not None else int(value_seconds)

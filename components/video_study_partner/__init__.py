from pathlib import Path
import streamlit.components.v1 as components

_COMPONENT_DIR = Path(__file__).parent
_vsp_func = components.declare_component("edu_video_study_partner", path=str(_COMPONENT_DIR))


def video_study_partner(
    video_url: str = "",
    platform: str = "",
    source_type: str = "",
    embed_url: str = "",
    video_id: str = "",
    start_sec: int = 0,
    has_valid_link: bool = False,
    is_processing: bool = False,
    glb_url: str = "",
    buddy_id: str = "lumi",
    section_name: str = "Video Learning",
    roaming: bool = False,
    key: str | None = None,
) -> dict | None:
    """Unified 3D Study Partner (with Japanese Hachimaki study band, arms/legs, GLB support) & YouTube IFrame API player."""
    return _vsp_func(
        videoUrl=video_url,
        platform=platform,
        sourceType=source_type,
        embedUrl=embed_url,
        videoId=video_id,
        startSec=int(start_sec),
        hasValidLink=bool(has_valid_link),
        isProcessing=bool(is_processing),
        glbUrl=glb_url,
        buddyId=buddy_id,
        sectionName=section_name,
        roaming=bool(roaming),
        default=None,
        key=key,
    )

import html as html_lib
import json
import os
import secrets
import time
from pathlib import Path
from urllib.parse import urlencode

import requests
import streamlit as st
import achievements_engine as ach
import ai_video_learn as avl
import avatar_studio as av
import security_backend as sec
import translations as i18n
from components.cartoon_feature_cards import cartoon_feature_cards
from components.clock_picker import clock_picker
from components.notification_center import notification_center
from components.password_strength import password_panel
from components.video_study_partner import video_study_partner

st.set_page_config(
    page_title="Eduverse — Learn. Play. Practice. Evolve.",
    page_icon="✨",
    layout="wide",
    initial_sidebar_state="expanded",
)

# --- Dark Futuristic Theme & Glassmorphism CSS ---
st.markdown(
    """
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet">
    <style>
    :root {
        --edu-font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        --edu-font-heading: 'Poppins', 'Inter', sans-serif;
        --edu-text-primary: #F8FAFC;
        --edu-text-secondary: #DCE3EF;
        --edu-text-body: #CBD5E1;
        --edu-text-muted: #AAB6C8;
        --edu-accent-cyan: #67E8F9;
        --edu-accent-purple: #A78BFA;
    }
    html, body, .stApp, [class*="css"] {
        font-family: var(--edu-font-sans) !important;
        color: var(--edu-text-body);
    }
    .stApp {
        background-color: #080B16;
        background-image:
            radial-gradient(circle at 12% 10%, rgba(155, 123, 255, 0.22), transparent 40%),
            radial-gradient(circle at 88% 85%, rgba(86, 217, 238, 0.18), transparent 42%),
            radial-gradient(circle at 50% 45%, rgba(241, 123, 196, 0.08), transparent 50%);
        background-attachment: fixed;
        color: var(--edu-text-body);
        font-size: 16px;
        line-height: 1.65;
    }
    h1, .stMarkdown h1 {
        font-family: var(--edu-font-heading) !important;
        font-size: clamp(1.9rem, 2.5vw, 2.15rem) !important;
        font-weight: 700 !important;
        color: var(--edu-text-primary) !important;
        line-height: 1.22 !important;
    }
    h2, h3, .stMarkdown h2, .stMarkdown h3 {
        font-family: var(--edu-font-heading) !important;
        font-size: clamp(1.375rem, 2vw, 1.625rem) !important;
        font-weight: 600 !important;
        color: var(--edu-text-secondary) !important;
        line-height: 1.3 !important;
    }
    h4, h5, .stMarkdown h4, .stMarkdown h5 {
        font-family: var(--edu-font-heading) !important;
        font-size: 1.18rem !important;
        font-weight: 600 !important;
        color: var(--edu-text-primary) !important;
    }
    p, li, .stMarkdown p, .stMarkdown li {
        font-size: 1rem !important;
        line-height: 1.65 !important;
        color: var(--edu-text-body);
    }
    [data-testid="stCaptionContainer"], small, .stCaption {
        font-size: 0.92rem !important;
        color: var(--edu-text-muted) !important;
        line-height: 1.5 !important;
    }
    label, .stTextInput label, .stSelectbox label, .stSlider label, .stMultiSelect label, .stCheckbox label {
        font-size: 1rem !important;
        font-weight: 500 !important;
        color: var(--edu-text-primary) !important;
    }
    input, textarea, select, [data-baseweb="select"] {
        font-size: 1rem !important;
        color: var(--edu-text-primary) !important;
    }
    input::placeholder, textarea::placeholder {
        color: var(--edu-text-muted) !important;
        opacity: 0.85 !important;
    }
    [data-testid="stMetricLabel"] p {
        font-size: 0.95rem !important;
        font-weight: 500 !important;
        color: var(--edu-text-muted) !important;
    }
    [data-testid="stMetricValue"] {
        font-family: var(--edu-font-heading) !important;
        font-size: 1.85rem !important;
        font-weight: 700 !important;
        color: var(--edu-text-primary) !important;
    }
    .study-bg-layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 0;
    }
    .study-float {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 54px;
        height: 54px;
        border-radius: 16px;
        background: linear-gradient(145deg, rgba(16, 22, 41, 0.72), rgba(11, 15, 29, 0.55));
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        user-select: none;
        opacity: 0.55;
    }
    .study-float-cyan {
        border: 1px solid rgba(86, 217, 238, 0.35);
        box-shadow: 0 0 24px rgba(86, 217, 238, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        color: #56D9EE;
    }
    .study-float-purple {
        border: 1px solid rgba(155, 123, 255, 0.38);
        box-shadow: 0 0 24px rgba(155, 123, 255, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        color: #9B7BFF;
    }
    .study-float-pink {
        border: 1px solid rgba(241, 123, 196, 0.35);
        box-shadow: 0 0 24px rgba(241, 123, 196, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        color: #F17BC4;
    }
    .study-bg-inside .study-float {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        opacity: 0.16 !important;
    }
    @keyframes st-drift-1 {
        0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
        25% { transform: translate(42px, -30px) rotate(9deg); }
        50% { transform: translate(-24px, -55px) rotate(-7deg); }
        75% { transform: translate(-44px, 20px) rotate(5deg); }
    }
    @keyframes st-drift-2 {
        0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
        30% { transform: translate(-46px, 32px) rotate(-10deg); }
        60% { transform: translate(28px, 50px) rotate(8deg); }
        85% { transform: translate(36px, -18px) rotate(-5deg); }
    }
    @keyframes st-drift-3 {
        0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
        33% { transform: translate(-32px, -42px) rotate(11deg); }
        66% { transform: translate(46px, -14px) rotate(-9deg); }
    }
    section[data-testid="stSidebar"] {
        background: linear-gradient(180deg, rgba(11, 15, 31, 0.62) 0%, rgba(8, 11, 22, 0.52) 100%) !important;
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border-right: 1px solid rgba(155, 123, 255, 0.18);
    }
    section[data-testid="stSidebar"] > div,
    section[data-testid="stSidebarContent"] {
        background: transparent !important;
    }
    section[data-testid="stSidebar"] .stButton > button,
    section[data-testid="stSidebar"] button[kind="secondary"] {
        background: transparent !important;
        border: 1px solid transparent !important;
        color: #CBD5E1 !important;
        font-size: 1rem !important;
        justify-content: flex-start !important;
        text-align: left !important;
        padding: 0.62rem 0.9rem !important;
        border-radius: 12px !important;
        font-weight: 500 !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
    }
    section[data-testid="stSidebar"] .stButton > button > div,
    section[data-testid="stSidebar"] .stButton > button p {
        width: 100% !important;
        text-align: left !important;
        justify-content: flex-start !important;
        margin: 0 !important;
    }
    section[data-testid="stSidebar"] .stButton > button:hover,
    section[data-testid="stSidebar"] button[kind="secondary"]:hover {
        background: rgba(255, 255, 255, 0.04) !important;
        color: #F8FAFC !important;
        border-color: transparent !important;
        box-shadow: none !important;
        transform: none !important;
    }
    section[data-testid="stSidebar"] button[kind="primary"] {
        background: rgba(103, 232, 249, 0.12) !important;
        border: 1px solid rgba(103, 232, 249, 0.5) !important;
        color: #67E8F9 !important;
        font-size: 1rem !important;
        justify-content: flex-start !important;
        text-align: left !important;
        padding: 0.62rem 0.9rem !important;
        border-radius: 12px !important;
        font-weight: 600 !important;
        box-shadow: 0 0 16px rgba(103, 232, 249, 0.14) !important;
    }
    section[data-testid="stSidebar"] button[kind="primary"] p {
        color: #67E8F9 !important;
    }
    section[data-testid="stSidebar"] .stButton {
        margin-bottom: -0.35rem;
    }
    .stMain button[kind="primary"] {
        background: rgba(86, 217, 238, 0.14) !important;
        border: 1px solid rgba(86, 217, 238, 0.55) !important;
        color: #56D9EE !important;
        justify-content: flex-start !important;
        text-align: left !important;
        box-shadow: 0 0 18px rgba(86, 217, 238, 0.18) !important;
    }
    div[data-testid="stPills"] > div {
        display: flex !important;
        justify-content: center !important;
    }
    button[kind="pills"] {
        background: rgba(16, 22, 41, 0.78) !important;
        border: 1px solid rgba(155, 123, 255, 0.25) !important;
        border-radius: 999px !important;
        color: rgba(244, 246, 255, 0.8) !important;
        padding: 0.4rem 0.95rem !important;
        font-weight: 600 !important;
        transition: all 0.2s ease !important;
    }
    button[kind="pills"]:hover {
        border-color: #56D9EE !important;
        color: #56D9EE !important;
        transform: translateY(-1px);
    }
    button[kind="pillsActive"] {
        background: linear-gradient(135deg, #9B7BFF 0%, #56D9EE 100%) !important;
        border: none !important;
        border-radius: 999px !important;
        color: #080B16 !important;
        font-weight: 700 !important;
        padding: 0.4rem 0.95rem !important;
        box-shadow: 0 6px 18px -4px rgba(86, 217, 238, 0.45) !important;
    }
    .edu-card {
        background: linear-gradient(145deg, rgba(16, 22, 41, 0.92), rgba(11, 15, 29, 0.85));
        border: 1px solid rgba(155, 123, 255, 0.22);
        border-radius: 18px;
        padding: 1.25rem;
        box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.65);
        margin-bottom: 1rem;
    }
    .edu-gradient-text {
        background: linear-gradient(135deg, #F4F6FF 0%, #9B7BFF 35%, #56D9EE 68%, #F17BC4 100%);
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-weight: 800;
        animation: st-shimmer 6s ease-in-out infinite;
    }
    @keyframes st-shimmer {
        0%, 100% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
    }
    @keyframes st-spark-orbit-1 {
        0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); opacity: 0.95; }
        35% { transform: translate(26px, -16px) scale(1.25) rotate(25deg); opacity: 1; }
        65% { transform: translate(-12px, 10px) scale(0.85) rotate(-15deg); opacity: 0.8; }
    }
    @keyframes st-spark-orbit-2 {
        0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); opacity: 0.9; }
        40% { transform: translate(-28px, -14px) scale(1.2) rotate(-20deg); opacity: 1; }
        70% { transform: translate(18px, 12px) scale(0.9) rotate(18deg); opacity: 0.85; }
    }
    @keyframes st-spark-orbit-3 {
        0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); opacity: 0.95; }
        35% { transform: translate(-24px, 14px) scale(1.25) rotate(-25deg); opacity: 1; }
        70% { transform: translate(14px, -14px) scale(0.88) rotate(16deg); opacity: 0.82; }
    }
    @keyframes st-spark-orbit-4 {
        0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); opacity: 0.9; }
        45% { transform: translate(30px, -18px) scale(1.22) rotate(22deg); opacity: 1; }
        75% { transform: translate(-14px, 8px) scale(0.85) rotate(-12deg); opacity: 0.8; }
    }
    .edu-spark-1 { display: inline-block; animation: st-spark-orbit-1 4.2s ease-in-out infinite; }
    .edu-spark-2 { display: inline-block; animation: st-spark-orbit-2 4.8s ease-in-out infinite; }
    .edu-spark-3 { display: inline-block; animation: st-spark-orbit-3 4.5s ease-in-out infinite; }
    .edu-spark-4 { display: inline-block; animation: st-spark-orbit-4 5.1s ease-in-out infinite; }
    .edu-badge {
        display: inline-block;
        padding: 0.2rem 0.65rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        background: rgba(86, 217, 238, 0.15);
        color: #56D9EE;
        border: 1px solid rgba(86, 217, 238, 0.35);
    }
    .stButton > button {
        border-radius: 12px;
        font-weight: 600;
        background: linear-gradient(145deg, rgba(16, 22, 41, 0.88), rgba(11, 15, 29, 0.78));
        color: #F4F6FF;
        border: 1px solid rgba(155, 123, 255, 0.32);
        backdrop-filter: blur(12px);
        transition: all 0.22s ease;
    }
    .stButton > button:hover {
        border-color: #56D9EE;
        color: #56D9EE;
        box-shadow: 0 0 20px rgba(86, 217, 238, 0.25);
        transform: translateY(-1px);
    }
    div[data-testid="stForm"] {
        background: linear-gradient(145deg, rgba(16, 22, 41, 0.84), rgba(10, 14, 28, 0.76));
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border: 1px solid rgba(155, 123, 255, 0.28);
        border-radius: 20px;
        padding: 1.5rem 1.65rem;
        box-shadow: 0 24px 55px -15px rgba(0, 0, 0, 0.72), 0 0 32px -10px rgba(155, 123, 255, 0.22);
    }
    div[data-testid="stFormSubmitButton"] > button {
        background: linear-gradient(135deg, #9B7BFF 0%, #56D9EE 100%) !important;
        color: #080B16 !important;
        font-weight: 700 !important;
        border: none !important;
        border-radius: 12px !important;
        padding: 0.65rem 1.25rem !important;
        box-shadow: 0 8px 24px -6px rgba(155, 123, 255, 0.55) !important;
        transition: all 0.22s ease !important;
    }
    div[data-testid="stFormSubmitButton"] > button:hover {
        filter: brightness(1.08);
        box-shadow: 0 12px 28px -4px rgba(86, 217, 238, 0.55) !important;
        transform: translateY(-1px);
    }
    div[data-baseweb="input"] > div,
    div[data-baseweb="base-input"] {
        background-color: rgba(8, 11, 22, 0.85) !important;
        border: 1px solid rgba(155, 123, 255, 0.26) !important;
        border-radius: 12px !important;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    div[data-baseweb="input"]:focus-within > div,
    div[data-baseweb="base-input"]:focus-within {
        border-color: #56D9EE !important;
        box-shadow: 0 0 0 2px rgba(86, 217, 238, 0.22) !important;
    }
    div[data-baseweb="tab-list"] {
        display: inline-flex !important;
        gap: 0.45rem !important;
        background: rgba(16, 22, 41, 0.78) !important;
        backdrop-filter: blur(14px);
        border: 1px solid rgba(155, 123, 255, 0.28) !important;
        border-radius: 14px !important;
        padding: 5px !important;
        margin-bottom: 1rem !important;
        box-shadow: 0 10px 28px -10px rgba(0, 0, 0, 0.6) !important;
    }
    button[data-baseweb="tab"] {
        color: rgba(244, 246, 255, 0.72) !important;
        font-weight: 600 !important;
        font-size: 0.92rem !important;
        padding: 0.5rem 1.35rem !important;
        border-radius: 10px !important;
        border: none !important;
        background: transparent !important;
        transition: all 0.22s ease !important;
    }
    button[data-baseweb="tab"]:hover {
        color: #56D9EE !important;
        background: rgba(86, 217, 238, 0.08) !important;
    }
    button[data-baseweb="tab"][aria-selected="true"] {
        background: linear-gradient(135deg, #9B7BFF 0%, #56D9EE 100%) !important;
        color: #080B16 !important;
        font-weight: 700 !important;
        box-shadow: 0 6px 18px -4px rgba(155, 123, 255, 0.55) !important;
    }
    div[data-baseweb="tab-highlight"],
    div[data-baseweb="tab-border"] {
        display: none !important;
    }
    </style>
    <div class="study-bg-layer" aria-hidden="true">
        <!-- Open Book -->
        <div class="study-float study-float-cyan" style="top:10%;left:7%;animation:st-drift-1 18s ease-in-out infinite;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        </div>
        <!-- Graduation Cap -->
        <div class="study-float study-float-purple" style="top:12%;left:85%;width:58px;height:58px;animation:st-drift-2 22s ease-in-out -4s infinite;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
        </div>
        <!-- Code Brackets -->
        <div class="study-float study-float-pink" style="top:32%;left:14%;width:48px;height:48px;animation:st-drift-3 20s ease-in-out -7s infinite;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        </div>
        <!-- Atom / Science -->
        <div class="study-float study-float-cyan" style="top:30%;left:78%;width:52px;height:52px;animation:st-drift-1 25s ease-in-out -2s infinite;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/></svg>
        </div>
        <!-- Lightbulb -->
        <div class="study-float study-float-purple" style="top:56%;left:8%;width:50px;height:50px;animation:st-drift-2 19s ease-in-out -9s infinite;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
        </div>
        <!-- Trophy / Gamification -->
        <div class="study-float study-float-pink" style="top:58%;left:86%;width:54px;height:54px;animation:st-drift-3 24s ease-in-out -5s infinite;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
        </div>
        <!-- Terminal / Practice -->
        <div class="study-float study-float-cyan" style="top:78%;left:18%;width:48px;height:48px;animation:st-drift-1 21s ease-in-out -11s infinite;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>
        </div>
        <!-- Sparkles / AI -->
        <div class="study-float study-float-purple" style="top:80%;left:76%;width:50px;height:50px;animation:st-drift-2 23s ease-in-out -3s infinite;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
        </div>
        <!-- Compass / Learning Path -->
        <div class="study-float study-float-cyan" style="top:20%;left:24%;width:46px;height:46px;animation:st-drift-3 24s ease-in-out -6s infinite;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
        </div>
        <!-- Pen / Study Notes -->
        <div class="study-float study-float-pink" style="top:44%;left:22%;width:46px;height:46px;animation:st-drift-1 22s ease-in-out -10s infinite;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        </div>
        <!-- Laptop / Practice -->
        <div class="study-float study-float-purple" style="top:42%;left:74%;width:52px;height:52px;animation:st-drift-2 26s ease-in-out -8s infinite;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>
        </div>
        <!-- Target / Daily Goal -->
        <div class="study-float study-float-cyan" style="top:68%;left:70%;width:48px;height:48px;animation:st-drift-3 20s ease-in-out -12s infinite;">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
        </div>
        <!-- Layers / Flashcards & Modules -->
        <div class="study-float study-float-pink" style="top:88%;left:8%;width:48px;height:48px;animation:st-drift-1 23s ease-in-out -4s infinite;">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
        </div>
        <!-- Flame / Streak -->
        <div class="study-float study-float-purple" style="top:88%;left:88%;width:48px;height:48px;animation:st-drift-2 19s ease-in-out -7s infinite;">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
        </div>
    </div>
    """,
    unsafe_allow_html=True,
)

# --- Seed Data ---
COURSES = [
    {
        "id": "c1",
        "title": "Full-Stack React 19 & TypeScript Architecture",
        "instructor": "Dr. Elena Vance",
        "category": "Web Dev",
        "level": "Intermediate",
        "lessons": [
            {"id": "vid-1-1", "title": "Modern Component Composition & Render Pipelines", "duration": "14:20", "xp": 60, "url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"},
            {"id": "vid-1-2", "title": "Type-Safe Custom Hooks & Generics", "duration": "18:45", "xp": 75, "url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4"},
        ],
    },
    {
        "id": "c2",
        "title": "Data Structures & Graph Algorithms Mastery",
        "instructor": "Arjun Patel",
        "category": "DSA & Algorithms",
        "level": "Advanced",
        "lessons": [
            {"id": "vid-2-1", "title": "BFS, DFS & Shortest Path Intuition", "duration": "16:30", "xp": 80, "url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4"},
            {"id": "vid-2-2", "title": "Dynamic Programming: Recursion to Tabulation", "duration": "24:05", "xp": 100, "url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4"},
        ],
    },
    {
        "id": "c3",
        "title": "Futuristic UI/UX & Design Systems",
        "instructor": "Maya Lin",
        "category": "UI/UX Design",
        "level": "Beginner",
        "lessons": [
            {"id": "vid-3-1", "title": "Color Hierarchy, Contrast & Neon Glows", "duration": "12:50", "xp": 55, "url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4"},
        ],
    },
]

NOTES = [
    {
        "id": "note-dsa-1",
        "title": "Sliding Window & Two-Pointer Patterns",
        "topic": "DSA",
        "difficulty": "Intermediate",
        "summary": "Eliminate nested loops on contiguous subarrays by maintaining a dynamic window invariant.",
        "concepts": ["Fixed vs variable window", "O(N) amortized complexity", "Hash map frequency tracking"],
        "code": 'def longest_unique_substring(s: str) -> int:\n    seen, left, best = {}, 0, 0\n    for right, ch in enumerate(s):\n        if ch in seen and seen[ch] >= left:\n            left = seen[ch] + 1\n        seen[ch] = right\n        best = max(best, right - left + 1)\n    return best',
        "lang": "python",
    },
    {
        "id": "note-react-1",
        "title": "React Reconciliation & Key Stability",
        "topic": "React",
        "difficulty": "Beginner",
        "summary": "Understand how React diffs fiber trees and why stable keys prevent state corruption.",
        "concepts": ["Virtual DOM Fiber diffing", "Element type vs key matching", "Avoiding array index keys"],
        "code": '{lessons.map((lesson) => (\n  <LessonRow key={lesson.id} lesson={lesson} />\n))}',
        "lang": "tsx",
    },
    {
        "id": "note-python-1",
        "title": "Asyncio Event Loop & Coroutines",
        "topic": "Python",
        "difficulty": "Intermediate",
        "summary": "Write high-concurrency I/O pipelines in Python using async/await and asyncio.gather.",
        "concepts": ["Single-thread cooperative multitasking", "await yields control", "asyncio.gather concurrency"],
        "code": 'import asyncio\n\nasync def main():\n    res = await asyncio.gather(fetch("Video"), fetch("Quizzes"))\n    print(res)',
        "lang": "python",
    },
]

PEERS = [
    {"id": "p1", "name": "Maya Lin", "title": "Senior Product Designer", "teach": ["UI/UX Design", "Figma"], "learn": ["Python", "Data Structures"], "rating": 4.95},
    {"id": "p2", "name": "Arjun Patel", "title": "Algorithms & Systems Mentor", "teach": ["System Design", "Graph Algorithms"], "learn": ["TypeScript", "UI/UX Design"], "rating": 4.9},
    {"id": "p3", "name": "Sofia Alvarez", "title": "AI & ML Engineer", "teach": ["PyTorch", "Python"], "learn": ["React", "TypeScript"], "rating": 4.88},
]

BADGES = [
    {"id": "first-spark", "name": "First Spark", "desc": "Joined Eduverse and started learning.", "rarity": "Common", "xp": 50},
    {"id": "streak-7", "name": "7-Day Velocity", "desc": "Maintained a 7-day learning streak.", "rarity": "Rare", "xp": 150},
    {"id": "quiz-master", "name": "QuizVerse Ace", "desc": "Scored 100% on a QuizVerse challenge.", "rarity": "Epic", "xp": 250},
    {"id": "code-ninja", "name": "Code Ninja", "desc": "Solved challenges in Practice or Game Arena.", "rarity": "Rare", "xp": 180},
    {"id": "skill-mentor", "name": "Peer Mentor", "desc": "Completed a 1-on-1 Skill Exchange.", "rarity": "Legendary", "xp": 350},
]


# --- Session State Initialization ---
SETTINGS_STORE_PATH = Path(".streamlit/user_settings.json")


def _load_persisted_settings():
    if SETTINGS_STORE_PATH.exists():
        try:
            saved = json.loads(SETTINGS_STORE_PATH.read_text(encoding="utf-8"))
            if isinstance(saved, dict):
                st.session_state.user_name = saved.get("user_name", st.session_state.user_name)
                st.session_state.user_email = saved.get("user_email", st.session_state.user_email)
                st.session_state.user_role = saved.get("user_role", st.session_state.user_role)
                st.session_state.daily_goal = int(saved.get("daily_goal", st.session_state.daily_goal))
                if isinstance(saved.get("edu_settings"), dict):
                    st.session_state.edu_settings.update(saved["edu_settings"])
        except Exception:
            pass


def _save_persisted_settings():
    SETTINGS_STORE_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "user_name": st.session_state.user_name,
        "user_email": st.session_state.user_email,
        "user_role": st.session_state.user_role,
        "daily_goal": st.session_state.daily_goal,
        "edu_settings": st.session_state.edu_settings,
    }
    SETTINGS_STORE_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def init_state():
    defaults = {
        "authenticated": False,
        "active_section": "Overview",
        "user_name": "Alex Mercer",
        "user_email": "alex@eduverse.io",
        "user_role": "Learner",
        "xp": 0,
        "daily_xp": 0,
        "streak": 0,
        "skill_coins": 0,
        "challenges_solved": 0,
        "daily_goal": 45,
        "daily_progress": 0,
        "settings_category": "Profile & Account",
        "active_sessions": [
            {"id": "sess-1", "device": "Windows 11 · Chrome 131 (This device)", "location": "Hyderabad, IN", "last_active": "Active now"},
            {"id": "sess-2", "device": "iPad Pro · Safari", "location": "Hyderabad, IN", "last_active": "2 hours ago"},
        ],
        "edu_settings": {
            "avatar": "⚡",
            "avatar_config": dict(av.DEFAULT_AVATAR),
            "learning_level": "Intermediate",
            "language": "English",
            "learning_style": "Hands-on",
            "difficulty": "Intermediate",
            "subjects": ["Python", "TypeScript", "DSA"],
            "learning_pace": "Normal",
            "content_formats": ["HD Video", "Interactive Quizzes", "Code Snippets"],
            "weekly_goal_hours": 8,
            "daily_reminders": True,
            "reminder_time": "19:30",
            "pomodoro_minutes": 25,
            "break_minutes": 5,
            "focus_mode": False,
            "notif_daily": True,
            "notif_assignments": True,
            "notif_quizzes": True,
            "notif_achievements": True,
            "notif_weekly_report": True,
            "notif_email": True,
            "notif_push": False,
            "theme_mode": "Dark",
            "accent_color": "#9B7BFF",
            "font_size": "Medium",
            "density": "Comfortable",
            "animations": True,
            "quiz_difficulty": "Intermediate",
            "quiz_questions": 10,
            "quiz_timer": True,
            "quiz_instant_answers": True,
            "quiz_retakes": True,
            "quiz_randomize": True,
            "quiz_explanations": True,
            "quiz_passing_score": 70,
            "two_factor": False,
            "profile_visibility": "Public",
        },
        "completed_lessons": [],
        "bookmarked_notes": [],
        "unlocked_badges": [],
        "teach_skills": [],
        "learn_skills": [],
        "blocked_peers": [],
        "skill_requests": [],
        "quiz_history": [],
        "community_posts": [
            {"id": "p1", "author": "Maya Lin", "tag": "UI/UX", "title": "How I mastered CSS Grid + Glassmorphism in 7 days", "likes": 42, "created_at": time.time() - 3600 * 18, "liked_by_me": False},
            {"id": "p2", "author": "Arjun Patel", "tag": "DSA", "title": "Dynamic Programming pattern cheat-sheet", "likes": 67, "created_at": time.time() - 3600 * 42, "liked_by_me": False},
        ],
        "ai_messages": [
            {"role": "assistant", "text": "Hello! I'm Nova, your Eduverse AI Tutor. Ask me to explain topics, summarize notes, or generate practice questions."}
        ],
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


SETTINGS_STORE_PATH = Path(".streamlit/user_settings.json")


def _load_persisted_settings():
    if SETTINGS_STORE_PATH.exists():
        try:
            saved = json.loads(SETTINGS_STORE_PATH.read_text(encoding="utf-8"))
            if isinstance(saved, dict):
                st.session_state.user_name = saved.get("user_name", st.session_state.user_name)
                st.session_state.user_email = saved.get("user_email", st.session_state.user_email)
                st.session_state.user_role = saved.get("user_role", st.session_state.user_role)
                st.session_state.daily_goal = int(saved.get("daily_goal", st.session_state.daily_goal))
                if isinstance(saved.get("edu_settings"), dict):
                    st.session_state.edu_settings.update(saved["edu_settings"])
        except Exception:
            pass


def _save_persisted_settings():
    SETTINGS_STORE_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "user_name": st.session_state.user_name,
        "user_email": st.session_state.user_email,
        "user_role": st.session_state.user_role,
        "daily_goal": st.session_state.daily_goal,
        "edu_settings": st.session_state.edu_settings,
    }
    SETTINGS_STORE_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")


ach.init_db()
init_state()


def _contrast_text_for_hex(hex_col: str) -> str:
    return "var(--text-color)"


def _apply_global_appearance_css() -> None:
    cfg_src = st.session_state.get("appearance_draft") or st.session_state.get("edu_settings") or {}
    theme = cfg_src.get("theme_mode", "Dark")
    accent = cfg_src.get("accent_color", "#9B7BFF")
    font_sz = cfg_src.get("font_size", "Medium")
    density = cfg_src.get("density", "Comfortable")
    anims = bool(cfg_src.get("animations", True))

    fs_px = {"Small": "14px", "Medium": "16px", "Large": "18px", "Extra Large": "20px"}.get(font_sz, "16px")
    gap_rem, pad_rem, ctrl_h = {
        "Compact": ("0.45rem", "0.75rem", "40px"),
        "Comfortable": ("0.75rem", "1.15rem", "48px"),
        "Spacious": ("1.15rem", "1.55rem", "56px"),
    }.get(density, ("0.75rem", "1.15rem", "48px"))

    dark_vars = f"""
        --text-color: #FFFFFF;
        --edu-bg: #05070E;
        --edu-card: #0C101E;
        --edu-text: var(--text-color);
        --edu-muted: var(--text-color);
        --edu-input-bg: #0B0F1C;
        --edu-border: #272E4F;
        --edu-accent-bg: color-mix(in srgb, {accent} 34%, #0B1020);
        --edu-disabled-bg: rgba(255, 255, 255, 0.08);
    """
    light_vars = f"""
        --text-color: #000000;
        --edu-bg: #FFFFFF;
        --edu-card: #F8FAFC;
        --edu-text: var(--text-color);
        --edu-muted: var(--text-color);
        --edu-input-bg: #FFFFFF;
        --edu-border: #CBD5E1;
        --edu-accent-bg: color-mix(in srgb, {accent} 24%, #FFFFFF);
        --edu-disabled-bg: rgba(0, 0, 0, 0.08);
    """
    if theme == "Light":
        theme_css = f":root {{ {light_vars} }}"
    elif theme == "System":
        theme_css = (
            f":root {{ {dark_vars} }}\n"
            f"@media (prefers-color-scheme: light) {{ :root {{ {light_vars} }} }}"
        )
    else:
        theme_css = f":root {{ {dark_vars} }}"

    anim_off_css = (
        ".study-bg-layer, .edu-spark-1, .edu-spark-2, .edu-spark-3, .edu-spark-4 { display: none !important; }\n"
        "* { transition: none !important; animation: none !important; }"
        if not anims
        else "@media (prefers-reduced-motion: reduce) { .study-bg-layer, .edu-spark-1, .edu-spark-2, .edu-spark-3, .edu-spark-4 { animation: none !important; } * { transition: none !important; } }"
    )

    st.markdown(
        f"""
        <style>
        {theme_css}
        :root {{
            --edu-accent: {accent};
            --edu-accent-fg: var(--text-color);
            --edu-font-size: {fs_px};
            --edu-gap: {gap_rem};
            --edu-pad: {pad_rem};
            --edu-ctrl-h: {ctrl_h};
        }}
        html, body, [data-testid="stAppViewContainer"], [data-testid="stHeader"] {{
            background-color: var(--edu-bg) !important;
            color: var(--text-color) !important;
            font-size: var(--edu-font-size) !important;
        }}
        section[data-testid="stSidebar"],
        section[data-testid="stSidebar"] > div {{
            background-color: var(--edu-card) !important;
            border-right: 1px solid var(--edu-border) !important;
            color: var(--text-color) !important;
        }}
        .main .block-container [data-testid="stVerticalBlock"] {{
            gap: var(--edu-gap) !important;
        }}
        .edu-card, div[data-testid="stVerticalBlockBorderWrapper"], div[data-testid="stForm"] {{
            background: var(--edu-card) !important;
            border-color: var(--edu-border) !important;
            padding: var(--edu-pad) !important;
            color: var(--text-color) !important;
        }}
        /* Enforce --text-color across headings, labels, body, captions, tabs, tables, alerts, tooltips, popovers */
        h1, h2, h3, h4, h5, h6, p, label, span, li, a, strong, em, th, td,
        [data-testid="stWidgetLabel"] *,
        [data-testid="stCaptionContainer"] *,
        [data-testid="stMarkdownContainer"] *,
        [data-testid="stMetricLabel"] *,
        [data-testid="stMetricValue"] *,
        [data-testid="stExpander"] *,
        [data-testid="stAlert"] *,
        [data-testid="stToast"] *,
        [data-testid="stDataFrame"] *,
        [data-testid="stSlider"] *,
        [data-testid="stCheckbox"] *,
        button[data-baseweb="tab"] *,
        [data-baseweb="tooltip"] *,
        [role="dialog"] * {{
            color: var(--text-color) !important;
        }}
        /* Inputs, textareas, dropdowns & dropdown option menus */
        input, textarea, select,
        div[data-baseweb="input"] > div,
        div[data-baseweb="textarea"] > div,
        div[data-baseweb="select"] > div,
        div[data-baseweb="base-input"],
        div[data-baseweb="input"] input,
        div[data-baseweb="textarea"] textarea,
        div[data-baseweb="select"] * {{
            background-color: var(--edu-input-bg) !important;
            border-color: var(--edu-border) !important;
            color: var(--text-color) !important;
            min-height: var(--edu-ctrl-h) !important;
        }}
        input::placeholder, textarea::placeholder {{
            color: var(--text-color) !important;
            opacity: 0.65 !important;
        }}
        div[data-baseweb="popover"],
        div[data-baseweb="popover"] > div,
        ul[role="listbox"],
        ul[role="listbox"] li,
        ul[role="listbox"] li *,
        [role="option"],
        [role="option"] * {{
            background-color: var(--edu-card) !important;
            color: var(--text-color) !important;
        }}
        ul[role="listbox"] li:hover,
        [role="option"]:hover {{
            background-color: var(--edu-accent-bg) !important;
        }}
        /* Accent-coloured buttons & chips follow --text-color on --edu-accent-bg */
        button[kind="primary"],
        button[data-testid="stBaseButton-primary"],
        div[data-testid="stFormSubmitButton"] button,
        button[kind="pillsActive"],
        div[data-testid="stMultiSelect"] span[data-baseweb="tag"] {{
            background: var(--edu-accent-bg) !important;
            color: var(--text-color) !important;
            border: 1.5px solid var(--edu-accent) !important;
            min-height: var(--edu-ctrl-h) !important;
        }}
        button[kind="primary"] *,
        button[data-testid="stBaseButton-primary"] *,
        div[data-testid="stFormSubmitButton"] button *,
        button[kind="pillsActive"] *,
        div[data-testid="stMultiSelect"] span[data-baseweb="tag"] * {{
            color: var(--text-color) !important;
        }}
        button[kind="secondary"],
        button[data-testid="stBaseButton-secondary"],
        button[kind="pills"] {{
            background: var(--edu-card) !important;
            color: var(--text-color) !important;
            border: 1.5px solid var(--edu-border) !important;
            min-height: var(--edu-ctrl-h) !important;
        }}
        button[kind="secondary"] *,
        button[data-testid="stBaseButton-secondary"] *,
        button[kind="pills"] * {{
            color: var(--text-color) !important;
        }}
        /* Disabled items: faded background + disabled cursor, preserving --text-color */
        button:disabled,
        input:disabled,
        textarea:disabled,
        select:disabled,
        [aria-disabled="true"] {{
            background: var(--edu-disabled-bg) !important;
            color: var(--text-color) !important;
            cursor: not-allowed !important;
            opacity: 0.72 !important;
        }}
        button:focus-visible, input:focus-visible, select:focus-visible {{
            outline: 2px solid var(--edu-accent) !important;
            outline-offset: 2px !important;
        }}
        {anim_off_css}
        </style>
        """,
        unsafe_allow_html=True,
    )


_apply_global_appearance_css()


def _evaluate_achievements(source: str = "", reason: str = "", xp_gain: int = 0):
    email = st.session_state.user_email.strip().lower()
    if xp_gain > 0:
        st.session_state.xp += xp_gain
        st.session_state.daily_xp += xp_gain
        ach.record_xp_tx(email, source, reason, xp_gain)
    elif (
        st.session_state.xp == 0
        and st.session_state.streak == 0
        and st.session_state.skill_coins == 0
        and st.session_state.challenges_solved == 0
        and not st.session_state.completed_lessons
        and not st.session_state.quiz_history
        and not st.session_state.bookmarked_notes
    ):
        ach.reset_user_progress(email)
    lb_stats = ach.get_or_sync_leaderboard_stats(email, xp_gain)
    st.session_state.daily_xp = lb_stats["daily_xp"]

    # Check DEFEAT THE CHAMPIONS for both daily and weekly
    plat_daily = ach.check_and_award_platinum(email, "daily", lb_stats["daily_xp"])
    plat_weekly = ach.check_and_award_platinum(email, "weekly", lb_stats["weekly_xp"])
    for p_res in (plat_daily, plat_weekly):
        if p_res:
            st.session_state.xp += p_res["bonus_xp"]
            st.session_state.daily_xp += p_res["bonus_xp"]
            ach.get_or_sync_leaderboard_stats(email, p_res["bonus_xp"])
            st.toast(f"💠 PLATINUM CHAMPION ({p_res['mode'].upper()})! +{p_res['bonus_xp']} XP!")
            st.balloons()

    perfect = sum(1 for q in st.session_state.quiz_history if str(q.get("score", "")).split("/")[0] == str(q.get("score", "")).split("/")[-1])
    posts = sum(1 for p in st.session_state.community_posts if p.get("author") == st.session_state.user_name)
    swaps_completed = sum(1 for r in st.session_state.skill_requests if r.get("status") == "Completed")
    newly, bonus = ach.sync_and_unlock(
        email,
        {
            "joined": 1,
            "streak": st.session_state.streak,
            "lessons_completed": len(st.session_state.completed_lessons),
            "quizzes_completed": len(st.session_state.quiz_history),
            "perfect_quizzes": perfect,
            "challenges_solved": st.session_state.challenges_solved,
            "notes_bookmarked": len(st.session_state.bookmarked_notes),
            "teach_skills": len(st.session_state.teach_skills),
            "community_posts": posts,
            "skill_swaps_started": len(st.session_state.skill_requests),
            "skill_swaps_completed": swaps_completed,
            "skill_coins": st.session_state.skill_coins,
            "total_xp": st.session_state.xp,
            "platinum_daily": 1 if lb_stats["platinum_daily_period"] or plat_daily else 0,
            "platinum_weekly": 1 if lb_stats["platinum_weekly_period"] or plat_weekly else 0,
        },
    )
    if bonus > 0:
        st.session_state.xp += bonus
        for item in newly:
            if item["id"] not in st.session_state.unlocked_badges:
                st.session_state.unlocked_badges.append(item["id"])
            st.toast(f"🏆 Achievement Unlocked: {item['name']} (+{item['xp_reward']} XP)")


if "settings_loaded" not in st.session_state:
    _load_persisted_settings()
    _evaluate_achievements()
    st.session_state.settings_loaded = True


def _get_secret(key: str, default: str = "") -> str:
    val = os.getenv(key, "").strip()
    if val:
        return val
    try:
        return str(st.secrets.get(key, default)).strip()
    except Exception:
        return default


def _oauth_redirect_uri() -> str:
    return _get_secret("STREAMLIT_REDIRECT_URI", "http://localhost:8501").rstrip("/")


def _build_google_auth_url() -> str | None:
    cid = _get_secret("GOOGLE_CLIENT_ID")
    csec = _get_secret("GOOGLE_CLIENT_SECRET")
    if not (cid and csec):
        return None
    state = f"google_{secrets.token_urlsafe(16)}"
    st.session_state["oauth_state"] = state
    params = urlencode(
        {
            "client_id": cid,
            "redirect_uri": _oauth_redirect_uri(),
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "consent select_account",
            "state": state,
        }
    )
    return f"https://accounts.google.com/o/oauth2/v2/auth?{params}"


def _build_github_auth_url() -> str | None:
    cid = _get_secret("GITHUB_CLIENT_ID")
    csec = _get_secret("GITHUB_CLIENT_SECRET")
    if not (cid and csec):
        return None
    state = f"github_{secrets.token_urlsafe(16)}"
    st.session_state["oauth_state"] = state
    params = urlencode(
        {
            "client_id": cid,
            "redirect_uri": _oauth_redirect_uri(),
            "scope": "read:user user:email",
            "state": state,
        }
    )
    return f"https://github.com/login/oauth/authorize?{params}"


def _handle_oauth_callback() -> None:
    params = st.query_params
    code = params.get("code")
    state = params.get("state", "")
    if not code or st.session_state.authenticated:
        return

    if state.startswith("google_"):
        cid = _get_secret("GOOGLE_CLIENT_ID")
        csec = _get_secret("GOOGLE_CLIENT_SECRET")
        if not (cid and csec):
            st.error("Google OAuth credentials are not configured.")
            return
        token_res = requests.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": cid,
                "client_secret": csec,
                "redirect_uri": _oauth_redirect_uri(),
                "grant_type": "authorization_code",
            },
            timeout=15,
        )
        if token_res.status_code != 200:
            st.error("Google OAuth token exchange failed. Please try again.")
            st.query_params.clear()
            return
        access_token = token_res.json().get("access_token")
        info_res = requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=15,
        )
        if info_res.status_code == 200:
            info = info_res.json()
            st.session_state.user_email = info.get("email", st.session_state.user_email)
            st.session_state.user_name = info.get("name", st.session_state.user_name)
            st.session_state.authenticated = True
            st.query_params.clear()
            st.rerun()
        else:
            st.error("Unable to fetch Google user profile.")
            st.query_params.clear()

    elif state.startswith("github_"):
        cid = _get_secret("GITHUB_CLIENT_ID")
        csec = _get_secret("GITHUB_CLIENT_SECRET")
        if not (cid and csec):
            st.error("GitHub OAuth credentials are not configured.")
            return
        token_res = requests.post(
            "https://github.com/login/oauth/access_token",
            headers={"Accept": "application/json"},
            data={
                "client_id": cid,
                "client_secret": csec,
                "code": code,
                "redirect_uri": _oauth_redirect_uri(),
            },
            timeout=15,
        )
        access_token = token_res.json().get("access_token") if token_res.status_code == 200 else None
        if not access_token:
            st.error("GitHub OAuth token exchange failed. Please try again.")
            st.query_params.clear()
            return
        headers = {"Authorization": f"Bearer {access_token}", "Accept": "application/json"}
        prof_res = requests.get("https://api.github.com/user", headers=headers, timeout=15)
        emails_res = requests.get("https://api.github.com/user/emails", headers=headers, timeout=15)
        if prof_res.status_code == 200:
            prof = prof_res.json()
            email = prof.get("email") or ""
            if not email and emails_res.status_code == 200:
                primary = next((e for e in emails_res.json() if e.get("primary") and e.get("verified")), None)
                if primary:
                    email = primary["email"]
            st.session_state.user_name = prof.get("name") or prof.get("login") or st.session_state.user_name
            if email:
                st.session_state.user_email = email
            st.session_state.authenticated = True
            st.query_params.clear()
            st.rerun()
        else:
            st.error("Unable to fetch GitHub user profile.")
            st.query_params.clear()


_handle_oauth_callback()

if st.session_state.authenticated:
    st.markdown(
        """
        <style>
        .study-bg-layer .study-float {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            opacity: 0.16 !important;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


# --- Living 3D Study Buddy (Three.js + Static SVG Fallback) ---
def _render_study_buddy_3d(buddy: str, mood: str, speech: str, glb_url: str = "") -> None:
    safe_speech = (
        speech.replace("\\", "\\\\")
        .replace('"', '\\"')
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )
    is_err = "true" if mood == "error" else "false"
    is_ok = "true" if mood == "success" else "false"
    buddy_colors = {
        "lumi": ("0xf472b6", "0xfdf2f8", "0xfbcfe8", "#F472B6", "#FDF2F8"),
        "pip": ("0x38bdf8", "0xe0f2fe", "0x7dd3fc", "#38BDF8", "#E0F2FE"),
        "nova": ("0xa78bfa", "0xede9fe", "0xc4b5fd", "#A78BFA", "#EDE9FE"),
    }
    c_body, c_belly, c_ear, hex_body, hex_belly = buddy_colors.get(buddy, buddy_colors["lumi"])
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        html, body {{
          background: transparent;
          overflow: hidden;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 170px;
          user-select: none;
        }}
        .bubble {{
          max-width: 400px;
          padding: 5px 14px;
          border-radius: 14px;
          font-size: 12.5px;
          font-weight: 500;
          text-align: center;
          color: #F8FAFC;
          background: rgba(17, 24, 39, 0.9);
          border: 1px solid rgba(103, 232, 249, 0.38);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
          margin-bottom: 2px;
          transition: all 0.25s ease;
        }}
        .bubble.error {{
          border-color: rgba(251, 113, 133, 0.6);
          background: rgba(251, 113, 133, 0.16);
          color: #FFE4E6;
        }}
        .bubble.success {{
          border-color: rgba(74, 222, 128, 0.6);
          background: rgba(74, 222, 128, 0.16);
          color: #DCFCE7;
        }}
        #stage {{
          width: 180px;
          height: 136px;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }}
        #fallback-svg {{ display: none; }}
      </style>
    </head>
    <body>
      <div id="speech" class="bubble {"error" if mood == "error" else ("success" if mood == "success" else "")}">{safe_speech}</div>
      <div id="stage">
        <svg id="fallback-svg" width="160" height="140" viewBox="0 0 160 140" role="img" aria-label="Eduverse Study Buddy">
          <ellipse cx="80" cy="126" rx="40" ry="8" fill="rgba(0,0,0,0.45)"/>
          <path d="M44 42 L34 16 L60 32 Z" fill="{hex_body}" stroke="#080B16" stroke-width="3"/>
          <path d="M116 42 L126 16 L100 32 Z" fill="{hex_body}" stroke="#080B16" stroke-width="3"/>
          <circle cx="80" cy="76" r="44" fill="{hex_body}" stroke="#080B16" stroke-width="3.5"/>
          <ellipse cx="80" cy="90" rx="26" ry="22" fill="{hex_belly}"/>
          <circle cx="63" cy="64" r="11" fill="#FFF"/>
          <circle cx="97" cy="64" r="11" fill="#FFF"/>
          <circle cx="63" cy="64" r="5.5" fill="#0F172A"/>
          <circle cx="97" cy="64" r="5.5" fill="#0F172A"/>
          <circle cx="65" cy="62" r="2" fill="#FFF"/>
          <circle cx="99" cy="62" r="2" fill="#FFF"/>
        </svg>
      </div>
      <script>
      (function () {{
        const stage = document.getElementById('stage');
        const bubble = document.getElementById('speech');
        const fallback = document.getElementById('fallback-svg');
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const initialError = {is_err};
        const initialSuccess = {is_ok};
        const defaultSpeech = "{safe_speech}";

        function showFallback() {{
          fallback.style.display = 'block';
        }}

        function bootThree() {{
          if (typeof THREE === 'undefined') {{
            showFallback();
            return;
          }}

          let renderer;
          try {{
            renderer = new THREE.WebGLRenderer({{ antialias: true, alpha: true, powerPreference: 'high-performance' }});
          }} catch (e) {{
            showFallback();
            return;
          }}

          const W = 180, H = 136;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(W, H);
          if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {{
            renderer.outputColorSpace = THREE.SRGBColorSpace;
          }} else if (THREE.sRGBEncoding) {{
            renderer.outputEncoding = THREE.sRGBEncoding;
          }}
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.08;
          stage.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 30);
        camera.position.set(0, 0.32, 4.35);

        // Soft Pixar-like lighting
        scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e1b4b, 1.15));
        const keyLight = new THREE.DirectionalLight(0xfff1f2, 1.75);
        keyLight.position.set(2.4, 3.2, 3.4);
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight(0x67e8f9, 0.72);
        fillLight.position.set(-2.8, 1.2, 2.2);
        scene.add(fillLight);
        const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.95);
        rimLight.position.set(0.2, 2.5, -3.2);
        scene.add(rimLight);

        // Procedural velvet/short-fur texture
        function makeVelvetTextures() {{
          const sz = 128;
          const bC = document.createElement('canvas'); bC.width = sz; bC.height = sz;
          const bCtx = bC.getContext('2d'); const bImg = bCtx.createImageData(sz, sz);
          const rC = document.createElement('canvas'); rC.width = sz; rC.height = sz;
          const rCtx = rC.getContext('2d'); const rImg = rCtx.createImageData(sz, sz);
          for (let i = 0; i < sz * sz; i++) {{
            const n = Math.floor(110 + Math.random() * 55);
            const r = Math.floor(185 + Math.random() * 45);
            const k = i * 4;
            bImg.data[k] = bImg.data[k+1] = bImg.data[k+2] = n; bImg.data[k+3] = 255;
            rImg.data[k] = rImg.data[k+1] = rImg.data[k+2] = r; rImg.data[k+3] = 255;
          }}
          bCtx.putImageData(bImg, 0, 0);
          rCtx.putImageData(rImg, 0, 0);
          const bumpMap = new THREE.CanvasTexture(bC);
          bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(4, 4);
          const roughnessMap = new THREE.CanvasTexture(rC);
          roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping; roughnessMap.repeat.set(4, 4);
          return {{ bumpMap, roughnessMap }};
        }}

        function makeShadowTexture() {{
          const c = document.createElement('canvas'); c.width = 128; c.height = 128;
          const ctx = c.getContext('2d');
          const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
          g.addColorStop(0, 'rgba(3,6,18,0.62)');
          g.addColorStop(0.55, 'rgba(3,6,18,0.28)');
          g.addColorStop(1, 'rgba(3,6,18,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
          return new THREE.CanvasTexture(c);
        }}

        const {{ bumpMap, roughnessMap }} = makeVelvetTextures();
        const bodyMat = new THREE.MeshPhysicalMaterial({{
          color: {c_body}, roughness: 0.78, metalness: 0.0,
          sheen: 0.85, sheenRoughness: 0.55, sheenColor: new THREE.Color({c_ear}),
          bumpMap, bumpScale: 0.015, roughnessMap
        }});
        const bellyMat = new THREE.MeshPhysicalMaterial({{
          color: {c_belly}, roughness: 0.82, sheen: 0.7, sheenRoughness: 0.6,
          sheenColor: new THREE.Color(0xffffff), bumpMap, bumpScale: 0.01
        }});
        const earInnerMat = new THREE.MeshStandardMaterial({{ color: {c_ear}, roughness: 0.7 }});
        const scleraMat = new THREE.MeshPhysicalMaterial({{ color: 0xffffff, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 }});
        const irisMat = new THREE.MeshPhysicalMaterial({{ color: 0x0f172a, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.02 }});
        const catchMat = new THREE.MeshBasicMaterial({{ color: 0xffffff }});
        const blushMat = new THREE.MeshBasicMaterial({{ color: 0xfb7185, transparent: true, opacity: 0.42 }});

        const shadowMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(1.75, 1.75),
          new THREE.MeshBasicMaterial({{ map: makeShadowTexture(), transparent: true, depthWrite: false }})
        );
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.set(0, -0.92, 0);
        scene.add(shadowMesh);

        const buddyGroup = new THREE.Group();
        scene.add(buddyGroup);

        const torso = new THREE.Mesh(new THREE.SphereGeometry(0.84, 36, 32), bodyMat);
        torso.scale.set(1.04, 0.98, 0.96);
        buddyGroup.add(torso);

        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), bellyMat);
        belly.position.set(0, -0.15, 0.42);
        belly.scale.set(0.92, 0.88, 0.62);
        buddyGroup.add(belly);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.14, 0);
        buddyGroup.add(headGroup);

        function makeEar(side) {{
          const piv = new THREE.Group();
          piv.position.set(side * 0.56, 0.62, -0.02);
          piv.rotation.z = side * -0.42;
          const outer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 24), bodyMat);
          outer.position.y = 0.24;
          const inner = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 18), earInnerMat);
          inner.position.set(0, 0.2, 0.08);
          piv.add(outer, inner);
          return piv;
        }}
        const leftEar = makeEar(-1), rightEar = makeEar(1);
        headGroup.add(leftEar, rightEar);

        function makeEye(side) {{
          const eg = new THREE.Group();
          eg.position.set(side * 0.29, 0.14, 0.72);
          const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), scleraMat);
          sclera.scale.set(0.95, 1.05, 0.55);
          eg.add(sclera);

          const pupilGroup = new THREE.Group();
          pupilGroup.position.z = 0.085;
          const iris = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 20), irisMat);
          iris.scale.set(1, 1.05, 0.5);
          const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), catchMat);
          s1.position.set(0.04, 0.045, 0.055);
          const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), catchMat);
          s2.position.set(-0.035, -0.03, 0.052);
          pupilGroup.add(iris, s1, s2);
          eg.add(pupilGroup);

          const lid = new THREE.Mesh(
            new THREE.SphereGeometry(0.212, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
            bodyMat
          );
          lid.scale.set(0.98, 1.06, 0.6);
          lid.rotation.x = -Math.PI * 0.48;
          eg.add(lid);
          return {{ eg, pupilGroup, lid }};
        }}
        const leftEye = makeEye(-1), rightEye = makeEye(1);
        headGroup.add(leftEye.eg, rightEye.eg);

        const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), blushMat);
        leftCheek.position.set(-0.48, -0.04, 0.68);
        leftCheek.scale.set(1.2, 0.72, 0.35);
        const rightCheek = leftCheek.clone(); rightCheek.position.x = 0.48;
        headGroup.add(leftCheek, rightCheek);

        const smile = new THREE.Mesh(
          new THREE.TorusGeometry(0.095, 0.022, 12, 24, Math.PI),
          new THREE.MeshStandardMaterial({{ color: 0x3b0764, roughness: 0.4 }})
        );
        smile.position.set(0, -0.04, 0.79);
        smile.rotation.z = Math.PI;
        headGroup.add(smile);

        function makeHand(side) {{
          const piv = new THREE.Group();
          piv.position.set(side * 0.84, -0.14, 0.22);
          const paw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), bellyMat);
          paw.scale.set(0.92, 1.05, 0.88);
          piv.add(paw);
          return piv;
        }}
        const leftHand = makeHand(-1), rightHand = makeHand(1);
        buddyGroup.add(leftHand, rightHand);

        // Tiny 3D book for reading idle animation
        const tinyBook = new THREE.Group();
        const coverMat = new THREE.MeshStandardMaterial({{ color: 0x67e8f9, roughness: 0.45 }});
        const pageMat = new THREE.MeshStandardMaterial({{ color: 0xf8fafc, roughness: 0.8 }});
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.42), pageMat);
        pL.position.set(-0.15, 0.015, 0); pL.rotation.z = 0.24;
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.42), pageMat);
        pR.position.set(0.15, 0.015, 0); pR.rotation.z = -0.24;
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.025, 0.45), coverMat);
        tinyBook.add(spine, pL, pR);
        tinyBook.position.set(0, -0.34, 0.88);
        tinyBook.rotation.x = 0.45;
        tinyBook.visible = false;
        buddyGroup.add(tinyBook);

        // Interactive state from parent Streamlit DOM
        let mood = initialError ? 'error' : (initialSuccess ? 'success' : 'idle');
        let lookX = 0, lookY = 0;
        let lastActivity = performance.now();
        let nodUntil = 0;
        let lastValidEmail = false;
        let isSleepy = false;
        let currentAction = 'greet';
        let actionEnd = performance.now() + 2600;
        let nextActionAt = performance.now() + 5500;
        let nextBlinkAt = performance.now() + 2300;
        let blinkProgress = 0;
        let nextTwitchAt = performance.now() + 3000;
        let twitchEnd = 0;
        let twitchSide = 1;

        let talkUntil = performance.now() + 1800;
        let lastBubbleText = defaultSpeech;
        function setBubble(text, cls) {{
          if (text !== lastBubbleText) {{
            lastBubbleText = text;
            talkUntil = performance.now() + 1800;
          }}
          bubble.textContent = text;
          bubble.className = 'bubble' + (cls ? ' ' + cls : '');
        }}

        function wakeUp() {{
          lastActivity = performance.now();
          if (isSleepy) {{
            isSleepy = false;
            setBubble("Oh, I'm up! What did I miss? Ready when you are!", '');
          }}
        }}

        // Hook parent Streamlit document safely for cursor + password/email reactions
        try {{
          const pDoc = window.parent.document;
          const onPointer = (e) => {{
            wakeUp();
            const pt = e.touches ? e.touches[0] : e;
            if (!pt) return;
            const w = window.parent.innerWidth || 1200;
            const h = window.parent.innerHeight || 800;
            lookX = Math.max(-1, Math.min(1, (pt.clientX / w - 0.5) * 2));
            lookY = Math.max(-1, Math.min(1, (pt.clientY / h - 0.5) * 2));
          }};
          pDoc.addEventListener('pointermove', onPointer, {{ passive: true }});
          pDoc.addEventListener('touchstart', onPointer, {{ passive: true }});
          pDoc.addEventListener('keydown', wakeUp, {{ passive: true }});

          let activeKind = 'none';
          let trackedPwInput = null;
          pDoc.addEventListener('focusin', (e) => {{
            wakeUp();
            const el = e.target;
            if (!el || el.tagName !== 'INPUT') return;
            const aria = (el.getAttribute('aria-label') || '').toLowerCase();
            if (el.type === 'password' || aria.includes('password')) {{
              trackedPwInput = el;
              activeKind = 'password';
              mood = el.type === 'text' ? 'password-peek' : 'password';
              setBubble(mood === 'password-peek' ? 'Checking for a typo? I will just take a tiny peek!' : "I'm covering my eyes — go ahead, your secret is safe with me!", '');
            }} else if (aria.includes('email')) {{
              activeKind = 'email';
              mood = 'email';
              setBubble('Sure thing! Type your email right there and I will check it.', '');
            }}
          }}, true);

          pDoc.addEventListener('focusout', () => {{
            setTimeout(() => {{
              const ae = pDoc.activeElement;
              if (!ae || ae.tagName !== 'INPUT') {{
                activeKind = 'none';
                mood = initialError ? 'error' : (initialSuccess ? 'success' : 'idle');
                setBubble(defaultSpeech, initialError ? 'error' : (initialSuccess ? 'success' : ''));
              }}
            }}, 120);
          }}, true);

          pDoc.addEventListener('input', (e) => {{
            wakeUp();
            const el = e.target;
            if (!el || el.tagName !== 'INPUT') return;
            const aria = (el.getAttribute('aria-label') || '').toLowerCase();
            if (aria.includes('email')) {{
              const ok = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(el.value || '');
              if (ok && !lastValidEmail) {{
                nodUntil = performance.now() + 900;
                setBubble('Awesome, that email looks good! Now pop in your password.', '');
              }}
              lastValidEmail = ok;
            }}
          }}, true);

          // Detect Streamlit's Show/Hide Password eye button click
          pDoc.addEventListener('click', () => {{
            wakeUp();
            if (trackedPwInput && activeKind === 'password') {{
              setTimeout(() => {{
                mood = trackedPwInput.type === 'text' ? 'password-peek' : 'password';
                setBubble(mood === 'password-peek' ? 'Checking for a typo? I will just take a tiny peek!' : "I'm covering my eyes — go ahead, your secret is safe with me!", '');
              }}, 30);
            }}
          }}, true);
        }} catch (err) {{}}

        let rafId = 0;
        let hidden = document.hidden;
        document.addEventListener('visibilitychange', () => {{
          hidden = document.hidden;
          if (!hidden && !rafId) rafId = requestAnimationFrame(animate);
        }});

        function animate(now) {{
          if (hidden) {{ rafId = 0; return; }}
          const mScale = reduceMotion ? 0.25 : 1.0;
          const t = now * 0.001;

          if (!isSleepy && mood === 'idle' && now - lastActivity > 30000) {{
            isSleepy = true;
            currentAction = 'none';
            setBubble('Yawn... getting a bit sleepy here. Move or tap if you need me!', '');
          }}

          if (!isSleepy && mood === 'idle' && now > actionEnd) {{
            if (currentAction !== 'none') {{
              currentAction = 'none';
              tinyBook.visible = false;
            }}
            if (now > nextActionAt && !reduceMotion) {{
              const choices = ['look', 'wave', 'stretch', 'read', 'hop'];
              currentAction = choices[Math.floor(Math.random() * choices.length)];
              actionEnd = now + (currentAction === 'hop' ? 1200 : 3200);
              nextActionAt = now + 5200 + Math.random() * 4200;
              tinyBook.visible = currentAction === 'read';
              if (currentAction === 'wave') setBubble('Hey! Take your time — I am right here with you.', '');
              else if (currentAction === 'read') setBubble('Ooh, I was just reading ahead in your notes — looks fun!', '');
              else if (currentAction === 'stretch') setBubble('Quick stretch! Sitting too long is tough on the shoulders.', '');
              else if (currentAction === 'hop') setBubble('By the way, what are we learning today? Let us dive in!', '');
              else setBubble('Just looking around... let me know when you are ready!', '');
            }}
          }} else if (mood !== 'idle') {{
            tinyBook.visible = false;
          }}

          // Talking mouth animation when speaking
          if (now < talkUntil && !reduceMotion) {{
            smile.scale.y = 0.7 + Math.abs(Math.sin(t * 16)) * 1.1;
          }} else {{
            smile.scale.y += (1 - smile.scale.y) * 0.2;
          }}

          const breath = Math.sin(t * 2.2) * 0.028 * mScale;
          buddyGroup.scale.set(1 + breath * 0.6, 1 - breath * 0.5, 1 + breath * 0.6);

          let hopY = 0;
          if (mood === 'success') {{
            hopY = Math.abs(Math.sin(t * 7.5)) * 0.24 * mScale;
            buddyGroup.rotation.z = Math.sin(t * 7.5) * 0.14 * mScale;
          }} else if (currentAction === 'hop') {{
            hopY = Math.abs(Math.sin(t * 6.5)) * 0.18 * mScale;
            buddyGroup.rotation.z = 0;
          }} else if (currentAction === 'stretch') {{
            buddyGroup.scale.y = 1.09;
            buddyGroup.scale.x = 0.94;
          }} else {{
            buddyGroup.rotation.z += (0 - buddyGroup.rotation.z) * 0.1;
          }}
          buddyGroup.position.y = hopY;
          shadowMesh.scale.setScalar(1 - hopY * 0.9);

          let targetYaw = lookX * 0.38;
          let targetPitch = lookY * 0.24;
          if (currentAction === 'look' && mood === 'idle') targetYaw = Math.sin(t * 2.0) * 0.38;
          else if (currentAction === 'read') targetPitch = 0.28;
          else if (isSleepy) targetPitch = 0.22 + Math.sin(t * 1.1) * 0.05;
          if (now < nodUntil) targetPitch += Math.sin(t * 14) * 0.18;

          const targetRoll = mood === 'error' ? 0.22 : 0;
          headGroup.rotation.y += (targetYaw - headGroup.rotation.y) * 0.12;
          headGroup.rotation.x += (targetPitch - headGroup.rotation.x) * 0.12;
          headGroup.rotation.z += (targetRoll - headGroup.rotation.z) * 0.12;

          leftEye.pupilGroup.position.x += (targetYaw * 0.09 - leftEye.pupilGroup.position.x) * 0.18;
          leftEye.pupilGroup.position.y += (-targetPitch * 0.08 - leftEye.pupilGroup.position.y) * 0.18;
          rightEye.pupilGroup.position.x = leftEye.pupilGroup.position.x;
          rightEye.pupilGroup.position.y = leftEye.pupilGroup.position.y;

          if (now > nextBlinkAt) {{
            blinkProgress = 1;
            nextBlinkAt = now + 2600 + Math.random() * 3200;
          }}
          if (blinkProgress > 0) blinkProgress = Math.max(0, blinkProgress - 0.14);
          const blinkClosed = Math.sin(blinkProgress * Math.PI);
          const lidTarget = isSleepy ? 0.12 : -Math.PI * 0.48 + blinkClosed * 1.45;
          leftEye.lid.rotation.x += (lidTarget - leftEye.lid.rotation.x) * 0.35;
          rightEye.lid.rotation.x += ((mood === 'password-peek' ? -Math.PI * 0.48 : lidTarget) - rightEye.lid.rotation.x) * 0.35;

          if (now > nextTwitchAt) {{
            twitchSide = Math.random() > 0.5 ? 1 : -1;
            twitchEnd = now + 240;
            nextTwitchAt = now + 2800 + Math.random() * 3800;
          }}
          const twitchOff = now < twitchEnd ? Math.sin(t * 40) * 0.16 * mScale : 0;
          leftEar.rotation.z = 0.42 + (twitchSide === -1 ? twitchOff : 0);
          rightEar.rotation.z = -0.42 + (twitchSide === 1 ? twitchOff : 0);

          let lx = -0.84, ly = -0.14, lz = 0.22;
          let rx = 0.84, ry = -0.14, rz = 0.22;
          if (mood === 'password') {{
            lx = -0.3; ly = 0.26; lz = 0.84;
            rx = 0.3; ry = 0.26; rz = 0.84;
          }} else if (mood === 'password-peek') {{
            lx = -0.3; ly = 0.26; lz = 0.84;
            rx = 0.58; ry = 0.02; rz = 0.64;
          }} else if (mood === 'success') {{
            ly = 0.28 + Math.sin(t * 10) * 0.2;
            ry = 0.28 - Math.sin(t * 10) * 0.2;
          }} else if (currentAction === 'greet' || currentAction === 'wave') {{
            rx = 0.92; ry = 0.38 + Math.sin(t * 9) * 0.16 * mScale;
          }} else if (currentAction === 'stretch') {{
            lx = -0.62; ly = 0.55; rx = 0.62; ry = 0.55;
          }} else if (currentAction === 'read') {{
            lx = -0.34; ly = -0.32; lz = 0.8; rx = 0.34; ry = -0.32; lz = 0.8;
          }}

          leftHand.position.x += (lx - leftHand.position.x) * 0.16;
          leftHand.position.y += (ly - leftHand.position.y) * 0.16;
          leftHand.position.z += (lz - leftHand.position.z) * 0.16;
          rightHand.position.x += (rx - rightHand.position.x) * 0.16;
          rightHand.position.y += (ry - rightHand.position.y) * 0.16;
          rightHand.position.z += (rz - rightHand.position.z) * 0.16;

          renderer.render(scene, camera);
          rafId = requestAnimationFrame(animate);
        }}
        rafId = requestAnimationFrame(animate);
        }}

        // Load UMD Three.js 0.149.0 (with unpkg fallback) so 3D renders reliably
        const s1 = document.createElement('script');
        s1.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
        s1.onload = bootThree;
        s1.onerror = function () {{
          const s2 = document.createElement('script');
          s2.src = 'https://unpkg.com/three@0.149.0/build/three.min.js';
          s2.onload = bootThree;
          s2.onerror = showFallback;
          document.head.appendChild(s2);
        }};
        document.head.appendChild(s1);
      }})();
      </script>
    </body>
    </html>
    """
    st.components.v1.html(html, height=174, scrolling=False)


# --- Authentication View ---
def render_auth():
    if "quest_step" not in st.session_state:
        st.session_state.quest_step = 1
    if "quest_buddy" not in st.session_state:
        st.session_state.quest_buddy = "lumi"
    if "quest_name" not in st.session_state:
        st.session_state.quest_name = ""
    if "quest_subjects" not in st.session_state:
        st.session_state.quest_subjects = ["Web Dev", "Python"]
    if "quest_custom_course" not in st.session_state:
        st.session_state.quest_custom_course = ""
    if "auth_error" not in st.session_state:
        st.session_state.auth_error = ""

    st.markdown(
        """
        <style>
        header[data-testid="stHeader"] { height: 0 !important; min-height: 0 !important; background: transparent !important; }
        .main .block-container { padding-top: 0.45rem !important; padding-bottom: 0.4rem !important; }
        [data-testid="stVerticalBlock"] { gap: 0.5rem !important; }
        div[data-testid="stForm"] { padding: 0.95rem 1.2rem !important; }
        iframe[title="streamlit_components_v1.html_v1"] { margin-bottom: -6px !important; }
        html, body, [data-testid="stAppViewContainer"] { overflow-x: hidden !important; }
        /* --- Restyled Auth Text Boxes & Buttons --- */
        div[data-testid="stTextInput"] label p {
            color: #AAB2D0 !important;
            font-size: 0.88rem !important;
            font-weight: 600 !important;
        }
        div[data-testid="stTextInput"] div[data-baseweb="input"] {
            height: 52px !important;
            min-height: 52px !important;
            border-radius: 14px !important;
            border: 1.5px solid #3A4270 !important;
            background-color: #171D33 !important;
            transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
        }
        div[data-testid="stTextInput"] div[data-baseweb="input"]:focus-within {
            border-color: #9B7BFF !important;
            box-shadow: 0 0 0 3px rgba(155, 123, 255, 0.25), 0 0 18px rgba(155, 123, 255, 0.22) !important;
        }
        div[data-testid="stTextInput"] input {
            height: 48px !important;
            background: transparent !important;
            color: #F4F6FF !important;
            font-size: 0.96rem !important;
            padding-left: 42px !important;
            background-repeat: no-repeat !important;
            background-position: 14px center !important;
            background-size: 18px 18px !important;
        }
        div[data-testid="stTextInput"] input::placeholder {
            color: #AAB2D0 !important;
            opacity: 0.78 !important;
        }
        /* Envelope icon for Email */
        div[data-testid="stTextInput"] input[aria-label*="Email"] {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23AAB2D0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='16' x='2' y='4' rx='2'/%3E%3Cpath d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'/%3E%3C/svg%3E") !important;
        }
        div[data-testid="stTextInput"] input[aria-label*="Email"]:focus {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%235AD8EC' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='16' x='2' y='4' rx='2'/%3E%3Cpath d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'/%3E%3C/svg%3E") !important;
        }
        /* Lock icon for Password */
        div[data-testid="stTextInput"] input[aria-label*="Password"] {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23AAB2D0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='11' x='3' y='11' rx='2' ry='2'/%3E%3Cpath d='M7 11V7a5 5 0 0 1 10 0v4'/%3E%3C/svg%3E") !important;
        }
        div[data-testid="stTextInput"] input[aria-label*="Password"]:focus {
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%235AD8EC' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='11' x='3' y='11' rx='2' ry='2'/%3E%3Cpath d='M7 11V7a5 5 0 0 1 10 0v4'/%3E%3C/svg%3E") !important;
        }
        /* Dark theme browser autofill override */
        div[data-testid="stTextInput"] input:-webkit-autofill,
        div[data-testid="stTextInput"] input:-webkit-autofill:hover,
        div[data-testid="stTextInput"] input:-webkit-autofill:focus {
            -webkit-box-shadow: 0 0 0 1000px #171D33 inset !important;
            -webkit-text-fill-color: #F4F6FF !important;
            caret-color: #F4F6FF !important;
        }
        /* Primary & Secondary BaseButton selectors for Streamlit 1.40+ */
        div[data-testid="stFormSubmitButton"] button,
        button[kind="primary"],
        button[data-testid="stBaseButton-primary"] {
            position: relative !important;
            overflow: hidden !important;
            height: 52px !important;
            min-height: 52px !important;
            margin-top: 0.35rem !important;
            border-radius: 14px !important;
            border: none !important;
            background: linear-gradient(135deg, #9B7BFF 0%, #5AD8EC 100%) !important;
            color: #FFFFFF !important;
            font-weight: 700 !important;
            font-size: 0.98rem !important;
            text-shadow: 0 1px 2px rgba(11, 16, 32, 0.35) !important;
            box-shadow: 0 8px 22px rgba(155, 123, 255, 0.32) !important;
            transition: transform 0.18s ease, box-shadow 0.2s ease !important;
        }
        div[data-testid="stFormSubmitButton"] button *,
        button[kind="primary"] *,
        button[data-testid="stBaseButton-primary"] * {
            color: #FFFFFF !important;
            font-weight: 700 !important;
        }
        div[data-testid="stFormSubmitButton"] button::after,
        button[kind="primary"]::after,
        button[data-testid="stBaseButton-primary"]::after {
            content: "" !important;
            position: absolute !important;
            top: 0; left: -120%; width: 70%; height: 100%;
            background: linear-gradient(105deg, transparent, rgba(255,255,255,0.42), transparent) !important;
            transition: left 0.55s ease !important;
            pointer-events: none !important;
        }
        div[data-testid="stFormSubmitButton"] button:hover,
        button[kind="primary"]:hover,
        button[data-testid="stBaseButton-primary"]:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 12px 28px rgba(90, 216, 236, 0.38) !important;
        }
        div[data-testid="stFormSubmitButton"] button:hover::after,
        button[kind="primary"]:hover::after,
        button[data-testid="stBaseButton-primary"]:hover::after {
            left: 140% !important;
        }
        div[data-testid="stFormSubmitButton"] button:active,
        button[kind="primary"]:active,
        button[data-testid="stBaseButton-primary"]:active {
            transform: translateY(1px) scale(0.99) !important;
        }
        div[data-testid="stFormSubmitButton"] button:focus-visible,
        button[kind="primary"]:focus-visible,
        button[data-testid="stBaseButton-primary"]:focus-visible,
        button[kind="secondary"]:focus-visible,
        button[data-testid="stBaseButton-secondary"]:focus-visible {
            outline: 2px solid #5AD8EC !important;
            outline-offset: 2px !important;
        }
        /* Secondary / Back Button */
        button[kind="secondary"],
        button[data-testid="stBaseButton-secondary"] {
            height: 52px !important;
            min-height: 52px !important;
            margin-top: 0.35rem !important;
            border-radius: 14px !important;
            background: transparent !important;
            border: 1.5px solid #9B7BFF !important;
            color: #F4F6FF !important;
            font-weight: 600 !important;
        }
        button[kind="secondary"]:hover,
        button[data-testid="stBaseButton-secondary"]:hover {
            background: rgba(155, 123, 255, 0.14) !important;
            border-color: #5AD8EC !important;
        }
        /* Native Clickable Cartoon Character Flashcards (no absolute overlay) */
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] button {
            height: 84px !important;
            min-height: 84px !important;
            margin-top: 0 !important;
            border-radius: 14px !important;
            background-color: #171D33 !important;
            background-repeat: no-repeat !important;
            background-position: center !important;
            background-size: 64px 58px !important;
            border: 1.5px solid #3A4270 !important;
            box-shadow: none !important;
            transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease !important;
        }
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] button::after {
            display: none !important;
        }
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] button:hover {
            transform: translateY(-2px) !important;
            border-color: #9B7BFF !important;
        }
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] button[data-testid="stBaseButton-primary"],
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] button[kind="primary"] {
            background-color: rgba(90, 216, 236, 0.16) !important;
            border: 2px solid #5AD8EC !important;
            box-shadow: 0 0 18px rgba(90, 216, 236, 0.28) !important;
        }
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(1) button {
            background-image: url("data:image/svg+xml,%3Csvg width='64' height='58' viewBox='0 0 80 72' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M22 28 L14 8 L34 20 Z' fill='%23F472B6' stroke='%230B1020' stroke-width='2.5'/%3E%3Cpath d='M58 28 L66 8 L46 20 Z' fill='%23F472B6' stroke='%230B1020' stroke-width='2.5'/%3E%3Ccircle cx='40' cy='40' r='24' fill='%23F472B6' stroke='%230B1020' stroke-width='2.5'/%3E%3Cellipse cx='40' cy='47' rx='14' ry='11' fill='%23FDF2F8'/%3E%3Ccircle cx='31' cy='34' r='5.5' fill='%23FFF'/%3E%3Ccircle cx='49' cy='34' r='5.5' fill='%23FFF'/%3E%3Ccircle cx='31' cy='34' r='2.8' fill='%230F172A'/%3E%3Ccircle cx='49' cy='34' r='2.8' fill='%230F172A'/%3E%3Ccircle cx='32' cy='33' r='1.1' fill='%23FFF'/%3E%3Ccircle cx='50' cy='33' r='1.1' fill='%23FFF'/%3E%3Cpath d='M36 42 Q40 46 44 42' stroke='%230B1020' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") !important;
        }
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(2) button {
            background-image: url("data:image/svg+xml,%3Csvg width='64' height='58' viewBox='0 0 80 72' xmlns='http://www.w3.org/2000/svg'%3E%3Cline x1='40' y1='16' x2='40' y2='5' stroke='%235AD8EC' stroke-width='3' stroke-linecap='round'/%3E%3Ccircle cx='40' cy='5' r='4' fill='%235AD8EC'/%3E%3Ccircle cx='40' cy='40' r='24' fill='%2338BDF8' stroke='%230B1020' stroke-width='2.5'/%3E%3Cellipse cx='40' cy='47' rx='14' ry='11' fill='%23E0F2FE'/%3E%3Ccircle cx='31' cy='34' r='5.5' fill='%23FFF'/%3E%3Ccircle cx='49' cy='34' r='5.5' fill='%23FFF'/%3E%3Ccircle cx='31' cy='34' r='2.8' fill='%230F172A'/%3E%3Ccircle cx='49' cy='34' r='2.8' fill='%230F172A'/%3E%3Ccircle cx='32' cy='33' r='1.1' fill='%23FFF'/%3E%3Ccircle cx='50' cy='33' r='1.1' fill='%23FFF'/%3E%3Cpath d='M36 42 Q40 46 44 42' stroke='%230B1020' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") !important;
        }
        div[data-testid="stElementContainer"]:has(.buddy-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(3) button {
            background-image: url("data:image/svg+xml,%3Csvg width='64' height='58' viewBox='0 0 80 72' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 30 L12 6 L34 19 Z' fill='%23A78BFA' stroke='%230B1020' stroke-width='2.5'/%3E%3Cpath d='M60 30 L68 6 L46 19 Z' fill='%23A78BFA' stroke='%230B1020' stroke-width='2.5'/%3E%3Ccircle cx='40' cy='40' r='24' fill='%23A78BFA' stroke='%230B1020' stroke-width='2.5'/%3E%3Cellipse cx='40' cy='47' rx='14' ry='11' fill='%23EDE9FE'/%3E%3Ccircle cx='31' cy='34' r='5.5' fill='%23FFF'/%3E%3Ccircle cx='49' cy='34' r='5.5' fill='%23FFF'/%3E%3Ccircle cx='31' cy='34' r='2.8' fill='%230F172A'/%3E%3Ccircle cx='49' cy='34' r='2.8' fill='%230F172A'/%3E%3Ccircle cx='32' cy='33' r='1.1' fill='%23FFF'/%3E%3Ccircle cx='50' cy='33' r='1.1' fill='%23FFF'/%3E%3Cpath d='M36 42 Q40 46 44 42' stroke='%230B1020' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") !important;
        }
        button:disabled {
            background: #262C4A !important;
            color: #AAB2D0 !important;
            opacity: 0.55 !important;
            cursor: not-allowed !important;
            transform: none !important;
            box-shadow: none !important;
        }
        @media (prefers-reduced-motion: reduce) {
            div[data-testid="stFormSubmitButton"] button,
            button[kind="primary"] { transition: none !important; }
            div[data-testid="stFormSubmitButton"] button::after,
            button[kind="primary"]::after { display: none !important; }
        }
        </style>
        <div style="text-align: center; max-width: 780px; margin: 0 auto 0.15rem auto; padding: 0 1rem; position: relative; z-index: 1;">
            <div style="position: relative; display: inline-block; margin: 0 auto;">
                <div role="heading" aria-level="1" class="edu-gradient-text" style="font-size: 2.75rem; line-height: 1.04; margin: 0; letter-spacing: -0.02em; filter: drop-shadow(0 0 26px rgba(155, 123, 255, 0.55));">
                    Eduverse
                </div>
                <span class="edu-spark-1" style="position: absolute; top: -6px; left: -10px; font-size: 1.1rem; color: #FFFFFF; text-shadow: 0 0 12px #56D9EE; pointer-events: none;">✦</span>
                <span class="edu-spark-2" style="position: absolute; top: 3px; left: 46%; font-size: 0.9rem; color: #56D9EE; pointer-events: none;">✧</span>
                <span class="edu-spark-3" style="position: absolute; top: 4px; right: -10px; font-size: 1.15rem; color: #F17BC4; pointer-events: none;">✦</span>
            </div>
            <p style="background: linear-gradient(90deg, #56D9EE, #9B7BFF, #F17BC4); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: 0.26em; font-size: 0.78rem; font-weight: 700; margin-top: 0.2rem; margin-bottom: 0;">
                LEARN. PLAY. PRACTICE. EVOLVE.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    mood = "error" if st.session_state.auth_error else "idle"
    speech = st.session_state.auth_error or "Hey! Good to see you — ready for a quick study session?"
    _render_study_buddy_3d(st.session_state.quest_buddy, mood, speech)

    _, col_center, _ = st.columns([1, 1.45, 1])
    with col_center:
        tab_login, tab_signup = st.tabs(["Login", "Sign Up Quest"])
        with tab_login:
            with st.form("login_form"):
                email = st.text_input("Email Address", value="alex@eduverse.io")
                password = st.text_input("Password", type="password", value="Password123!")
                c1, _ = st.columns(2)
                with c1:
                    st.checkbox("Remember me", value=True)
                submitted = st.form_submit_button("Login to Eduverse", use_container_width=True)
                if submitted:
                    ua = ""
                    try:
                        ua = st.context.headers.get("User-Agent", "")
                    except Exception:
                        pass
                    if "@" not in email or not password:
                        if "@" in email:
                            sec.record_login_activity(email.strip().lower(), "Failed", ua)
                        st.session_state.auth_error = "Enter a valid email and password to unlock the door."
                        st.rerun()
                    else:
                        st.session_state.auth_error = ""
                        clean_email = email.strip().lower()
                        sec.ensure_user_record(clean_email)
                        sid = st.session_state.get("sec_session_id") or secrets.token_hex(12)
                        st.session_state.sec_session_id = sid
                        sec.register_session(clean_email, sid, ua)
                        sec.record_login_activity(clean_email, "Success", ua)
                        if st.session_state.xp == 0 and not st.session_state.completed_lessons and not st.session_state.quiz_history:
                            ach.reset_user_progress(clean_email)
                        st.session_state.authenticated = True
                        st.session_state.user_email = clean_email
                        st.rerun()

        with tab_signup:
            qstep = st.session_state.quest_step
            pct = {1: 22, 2: 54, 3: 82}.get(qstep, 22)
            dot_labels = [(1, "Buddy"), (2, "Subjects"), (3, "Account")]
            dots_html = "".join(
                f'<div style="display:flex;align-items:center;gap:6px;">'
                f'<span style="width:11px;height:11px;border-radius:999px;display:inline-block;'
                f'background:{"#5EE6A8" if s < qstep else ("#5AD8EC" if s == qstep else "#2A3154")};'
                f'box-shadow:{"0 0 10px #5AD8EC" if s == qstep else ("0 0 8px #5EE6A8" if s < qstep else "none")};"></span>'
                f'<span style="font-size:12px;font-weight:600;color:{"#F4F6FF" if s <= qstep else "#AAB2D0"};">{lbl}</span>'
                f'</div>'
                for s, lbl in dot_labels
            )
            st.markdown(
                f'<div style="margin-bottom:0.95rem;">'
                f'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">{dots_html}</div>'
                f'<div style="height:6px;border-radius:999px;background:#171D33;border:1px solid #3A4270;overflow:hidden;">'
                f'<div style="height:100%;width:{pct}%;border-radius:999px;background:linear-gradient(90deg,#9B7BFF,#5AD8EC);transition:width 0.3s ease;"></div>'
                f'</div></div>',
                unsafe_allow_html=True,
            )

            if qstep == 1:
                st.markdown('<p class="buddy-row-marker" style="color:#AAB2D0;font-size:0.88rem;font-weight:600;margin:0 0 0.35rem 0;">Choose your Study Buddy</p>', unsafe_allow_html=True)
                b_cols = st.columns(3)
                for idx, bid in enumerate(["lumi", "pip", "nova"]):
                    is_sel = st.session_state.quest_buddy == bid
                    with b_cols[idx]:
                        if st.button(
                            " ",
                            key=f"pick_{bid}",
                            type="primary" if is_sel else "secondary",
                            use_container_width=True,
                        ):
                            st.session_state.quest_buddy = bid
                            st.rerun()
                nick = st.text_input("Your Nickname / Full Name", value=st.session_state.quest_name, key="quest_nick_input", placeholder="Alex Mercer")
                if st.button("Next: Pick Subjects →", key="quest_next_1", type="primary", use_container_width=True):
                    if len(nick.strip()) < 2:
                        st.session_state.auth_error = "Your nickname needs at least 2 characters!"
                        st.rerun()
                    else:
                        st.session_state.auth_error = ""
                        st.session_state.quest_name = nick.strip()
                        st.session_state.quest_step = 2
                        st.rerun()

            elif qstep == 2:
                st.markdown('<p style="color:#AAB2D0;font-size:0.88rem;font-weight:600;margin:0 0 0.35rem 0;">Top Courses (select one or more)</p>', unsafe_allow_html=True)
                top_courses = ["Web Dev", "DSA & Algorithms", "AI & ML", "UI/UX Design", "Python", "System Design"]
                for row_start in (0, 3):
                    r_cols = st.columns(3)
                    for idx, course in enumerate(top_courses[row_start:row_start + 3]):
                        is_on = course in st.session_state.quest_subjects
                        with r_cols[idx]:
                            if st.button(
                                f"✓ {course}" if is_on else course,
                                key=f"course_pick_{course}",
                                type="primary" if is_on else "secondary",
                                use_container_width=True,
                            ):
                                if is_on:
                                    st.session_state.quest_subjects = [s for s in st.session_state.quest_subjects if s != course]
                                else:
                                    st.session_state.quest_subjects = st.session_state.quest_subjects + [course]
                                st.rerun()
                custom_course = st.text_input(
                    "Write your preferred course",
                    value=st.session_state.quest_custom_course,
                    placeholder="e.g., Cloud & DevOps, Robotics, Cybersecurity...",
                )
                st.session_state.quest_custom_course = custom_course
                for extra in [c.strip() for c in custom_course.split(",") if c.strip()]:
                    if extra not in st.session_state.quest_subjects:
                        st.session_state.quest_subjects.append(extra)
                b_col, n_col = st.columns(2)
                with b_col:
                    if st.button("← Back", use_container_width=True):
                        st.session_state.quest_step = 1
                        st.rerun()
                with n_col:
                    if st.button("Next: Create Passkey →", type="primary", use_container_width=True):
                        st.session_state.auth_error = ""
                        st.session_state.quest_step = 3
                        st.rerun()

            elif qstep == 3:
                with st.form("signup_quest_form"):
                    new_email = st.text_input("Email Address", placeholder="you@eduverse.io")
                    pw1 = st.text_input("Password (powers up your buddy!)", type="password")
                    pw2 = st.text_input("Confirm Password", type="password")
                    terms = st.checkbox("I accept the Terms and Conditions")
                    b_col, s_col = st.columns([1, 2])
                    with b_col:
                        back_clicked = st.form_submit_button("← Back", use_container_width=True)
                    with s_col:
                        create_btn = st.form_submit_button("Complete Quest & Enter", use_container_width=True)

                    if back_clicked:
                        st.session_state.quest_step = 2
                        st.rerun()
                    if create_btn:
                        if "@" not in new_email:
                            st.session_state.auth_error = "Enter a valid email address."
                            st.rerun()
                        elif len(pw1) < 6 or pw1 != pw2:
                            st.session_state.auth_error = "Passwords must match and be at least 6 characters."
                            st.rerun()
                        elif not terms:
                            st.session_state.auth_error = "Please accept the Terms and Conditions."
                            st.rerun()
                        else:
                            st.session_state.auth_error = ""
                            clean_email = new_email.strip().lower()
                            ua = ""
                            try:
                                ua = st.context.headers.get("User-Agent", "")
                            except Exception:
                                pass
                            sec.set_user_password_initial(clean_email, pw1)
                            sid = st.session_state.get("sec_session_id") or secrets.token_hex(12)
                            st.session_state.sec_session_id = sid
                            sec.register_session(clean_email, sid, ua)
                            sec.record_login_activity(clean_email, "Success", ua)
                            ach.reset_user_progress(clean_email)
                            st.session_state.user_name = st.session_state.quest_name or "Scholar"
                            st.session_state.user_email = clean_email
                            st.session_state.user_role = "Learner"
                            st.session_state.learn_skills = list(st.session_state.quest_subjects)
                            st.session_state.xp = 0
                            st.session_state.daily_xp = 0
                            st.session_state.streak = 0
                            st.session_state.skill_coins = 0
                            st.session_state.challenges_solved = 0
                            st.session_state.daily_progress = 0
                            st.session_state.completed_lessons = []
                            st.session_state.bookmarked_notes = []
                            st.session_state.unlocked_badges = []
                            st.session_state.quiz_history = []
                            st.session_state.skill_requests = []
                            st.session_state.authenticated = True
                            st.toast("🏆 First Badge: Quest Starter! Opening Eduverse...")
                            st.rerun()


if not st.session_state.authenticated:
    render_auth()
    st.stop()


# --- Sidebar Navigation ---
NAV_ITEMS = [
    ("Overview", "❖"),
    ("Video Learning", "▷"),
    ("Study Notes", "📖"),
    ("Practice Arena", "01"),
    ("QuizVerse", "◎"),
    ("Game Arena", "◈"),
    ("Skill Exchange", "⇄"),
    ("AI Tutor", "🤖"),
    ("Community", "◈"),
    ("Achievements", "★"),
    ("Learning Preferences", "📚"),
    ("Settings", "⚙"),
    ("Logout", "↩"),
]

with st.sidebar:
    st.markdown(
        """
        <div style="display:flex;align-items:center;gap:0.85rem;padding:0.35rem 0.25rem 0.25rem 0.25rem;">
            <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;border:1.5px solid #67E8F9;background:rgba(103,232,249,0.1);box-shadow:0 0 18px rgba(103,232,249,0.28);font-size:1.35rem;flex-shrink:0;">
                ⚛️
            </div>
            <div>
                <div class="edu-gradient-text" style="font-size:1.45rem;line-height:1.15;letter-spacing:0.04em;margin:0;">
                    EDUVERSE
                </div>
                <p style="font-size:0.68rem;color:#AAB6C8;letter-spacing:0.18em;font-weight:600;margin:0.2rem 0 0 0;">
                    LEARN · PLAY · EVOLVE
                </p>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.divider()
    cur_lang = st.session_state.edu_settings.get("language", "English")
    for label, icon in NAV_ITEMS:
        is_active = st.session_state.active_section == label
        if st.button(
            f"{icon}   {i18n.tr(label, cur_lang)}",
            key=f"nav_{label}",
            type="primary" if is_active else "secondary",
            use_container_width=True,
        ):
            if "page" in st.query_params:
                st.query_params.clear()
            st.session_state.active_section = label
            st.rerun()
    section = st.session_state.active_section

i18n.inject_dom_translator(st.session_state.edu_settings.get("language", "English"))

SUBJECT_COURSE_MAP = {
    "python": "c2",
    "dsa": "c2",
    "react": "c1",
    "typescript": "c1",
    "javascript": "c1",
    "html-css": "c1",
    "ui-ux-design": "c3",
}

if st.query_params.get("page") == "course" and section != "Logout":
    req_id = str(st.query_params.get("id", "")).strip().lower()
    mapped_cid = SUBJECT_COURSE_MAP.get(req_id)
    course_obj = next((c for c in COURSES if c["id"] == mapped_cid), None)
    if st.button("← Back to preferences", key="back_to_prefs_btn"):
        st.query_params.clear()
        st.session_state.active_section = "Learning Preferences"
        st.rerun()
    if not course_obj:
        st.info("Course coming soon for this subject.")
    else:
        done_cnt = sum(1 for ls in course_obj["lessons"] if ls["id"] in st.session_state.completed_lessons)
        tot_cnt = len(course_obj["lessons"])
        st.markdown(f"### 🎬 {course_obj['title']}")
        st.caption(f"Instructor: {course_obj['instructor']} · {course_obj['level']} · Progress: {done_cnt}/{tot_cnt} lessons")
        st.progress(done_cnt / max(1, tot_cnt))
        for ls in course_obj["lessons"]:
            is_done = ls["id"] in st.session_state.completed_lessons
            with st.container(border=True):
                st.markdown(f"**{ls['title']}** ({ls['duration']}) · +{ls['xp']} XP")
                st.video(ls["url"])
                if st.button("✅ Completed" if is_done else f"Mark Complete (+{ls['xp']} XP)", key=f"cp_done_{ls['id']}", disabled=is_done, type="primary"):
                    st.session_state.completed_lessons.append(ls["id"])
                    st.session_state.daily_progress += 15
                    _evaluate_achievements("lesson", f"Completed {ls['title']}", ls["xp"])
                    st.rerun()
    st.stop()

if section == "Logout":
    for k in (
        "authenticated",
        "xp",
        "daily_xp",
        "streak",
        "skill_coins",
        "challenges_solved",
        "daily_progress",
        "completed_lessons",
        "bookmarked_notes",
        "unlocked_badges",
        "quiz_history",
        "skill_requests",
        "settings_loaded",
    ):
        st.session_state.pop(k, None)
    init_state()
    st.rerun()


# --- Top Header ---
st.markdown(f"### {section}")

PARTICIPANTS = [
    {
        "name": "Arjun Patel",
        "title": "Level 7 · Tech Innovator",
        "daily_xp": 420,
        "weekly_xp": 6420,
        "achievements": ["QuizVerse Ace (Epic)", "Algorithm Tactician (Epic)", "Fortnight Focus (Epic)", "Polymath Scholar (Legendary)"],
    },
    {
        "name": "Maya Lin",
        "title": "Level 6 · Quiz Challenger",
        "daily_xp": 360,
        "weekly_xp": 5890,
        "achievements": ["Web Architect (Rare)", "Creative Builder (Epic)", "Peer Mentor (Epic)", "7-Day Velocity (Rare)"],
    },
    {
        "name": "Sofia Alvarez",
        "title": "Level 5 · Code Explorer",
        "daily_xp": 290,
        "weekly_xp": 4310,
        "achievements": ["Code Ninja (Rare)", "Archive Scholar (Rare)", "Community Catalyst (Rare)"],
    },
    {
        "name": "Devon Brooks",
        "title": "Level 4 · Skill Builder",
        "daily_xp": 210,
        "weekly_xp": 3740,
        "achievements": ["Hello World (Common)", "Lesson Sprinter (Rare)", "Peer Connector (Rare)"],
    },
]


def _cartoon_avatar_svg(c1: str, c2: str, is_fire: bool = False) -> str:
    aura = "filter:drop-shadow(0 0 14px rgba(251,146,60,0.85));" if is_fire else "filter:drop-shadow(0 6px 12px rgba(0,0,0,0.45));"
    return (
        f'<svg width="68" height="68" viewBox="0 0 80 80" style="{aura}" xmlns="http://www.w3.org/2000/svg">'
        f'<defs><linearGradient id="g_{c1[1:]}" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0%" stop-color="{c1}"/><stop offset="100%" stop-color="{c2}"/></linearGradient></defs>'
        f'<circle cx="40" cy="40" r="36" fill="url(#g_{c1[1:]})" opacity="0.22" stroke="{c1}" stroke-width="2"/>'
        f'<path d="M22 66c2-11 10-16 18-16s16 5 18 16" fill="url(#g_{c1[1:]})"/>'
        f'<circle cx="40" cy="34" r="15" fill="#FDE68A"/>'
        f'<path d="M25 32c2-10 10-14 15-14s13 4 15 14c-4-4-9-5-15-5s-11 1-15 5z" fill="#1E1B4B"/>'
        f'<rect x="28" y="30" width="10" height="7" rx="3" fill="#080B16" stroke="#56D9EE" stroke-width="1.5"/>'
        f'<rect x="42" y="30" width="10" height="7" rx="3" fill="#080B16" stroke="#56D9EE" stroke-width="1.5"/>'
        f'<line x1="38" y1="33" x2="42" y2="33" stroke="#56D9EE" stroke-width="1.5"/>'
        f'<path d="M35 42q5 4 10 0" stroke="#080B16" stroke-width="2" fill="none" stroke-linecap="round"/>'
        f'</svg>'
    )


def _reset_countdown(mode: str) -> str:
    from datetime import datetime, timedelta
    now = datetime.now()
    if mode == "daily":
        tomorrow = (now + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
        diff = tomorrow - now
        hrs, rem = divmod(int(diff.total_seconds()), 3600)
        mins = rem // 60
        return f"Resets in {hrs:02d}h {mins:02d}m"
    days_ahead = (7 - now.weekday()) % 7 or 7
    next_mon = (now + timedelta(days=days_ahead)).replace(hour=0, minute=0, second=0, microsecond=0)
    diff = next_mon - now
    days = diff.days
    hrs = diff.seconds // 3600
    mins = (diff.seconds % 3600) // 60
    return f"Resets in {days}d {hrs:02d}h {mins:02d}m"


def _render_leaderboards():
    lb_stats = ach.get_or_sync_leaderboard_stats(st.session_state.user_email, 0)
    lvl_info = ach.get_level_info(st.session_state.xp)
    mode = st.pills(
        "Championship Arena",
        ["daily", "weekly"],
        default="daily",
        format_func=lambda m: "⚡ Daily Champions · 24h Sprint" if m == "daily" else "🏆 Weekly Champions · 7d Grand Prix",
        label_visibility="collapsed",
    ) or "daily"

    if mode:
        user_score = lb_stats["daily_xp"] if mode == "daily" else lb_stats["weekly_xp"]
        max_bot = max(b["daily_xp"] if mode == "daily" else b["weekly_xp"] for b in ach.SIMULATED_COMPETITORS)
        fire_mode = user_score > max_bot

        entries = [
            {
                "name": b["name"],
                "is_bot": True,
                "level": b["level"],
                "title": b["title"],
                "xp": b["daily_xp"] if mode == "daily" else b["weekly_xp"],
                "medals": b["medals"],
                "achievements": b["achievements"],
                "palette": b["avatar_palette"],
            }
            for b in ach.SIMULATED_COMPETITORS
        ]
        entries.append(
            {
                "name": f"{st.session_state.user_name} (You)",
                "is_bot": False,
                "level": lvl_info["level"],
                "title": "Platinum Legend" if fire_mode else lvl_info["title"],
                "xp": user_score,
                "medals": (["💠"] if fire_mode else []) + (["🏆"] if st.session_state.unlocked_badges else []),
                "achievements": st.session_state.unlocked_badges[:3] or ["Start learning to unlock!"],
                "palette": ("#9B7BFF", "#56D9EE"),
            }
        )
        entries.sort(key=lambda x: x["xp"], reverse=True)
        for idx, e in enumerate(entries):
            e["rank"] = idx + 1

        my_entry = next(e for e in entries if not e["is_bot"])
        above_entry = entries[my_entry["rank"] - 2] if my_entry["rank"] > 1 else None

        # Header: Reset countdown & Challenge status
        c_cd, c_ch = st.columns([1, 1.4])
        with c_cd:
            st.caption(f"⏱️ {_reset_countdown(mode)} · Personal Best: {lb_stats['personal_best_daily'] if mode == 'daily' else lb_stats['personal_best_weekly']:,} XP")
        with c_ch:
            if fire_mode:
                st.markdown(
                    '<div style="text-align:right;font-weight:800;color:#FBBF24;text-shadow:0 0 14px rgba(251,146,60,0.8);">'
                    '🔥 FIRE MODE: YOU ARE UNSTOPPABLE! 💠 Platinum Champion</div>',
                    unsafe_allow_html=True,
                )
            else:
                need_xp = (max_bot + 1) - user_score
                st.caption(f"⚔️ DEFEAT THE CHAMPIONS: Earn {need_xp:,} more XP to unlock Platinum Medal (+1,000 XP)")

        # XP TO OVERTAKE bar
        if above_entry:
            _my_raw = my_entry.get("xp", 0)
            _ab_raw = above_entry.get("xp", 0)
            my_xp = _my_raw if isinstance(_my_raw, int) else 0
            above_xp = _ab_raw if isinstance(_ab_raw, int) else 0
            gap = max(1, above_xp - my_xp + 1)
            pct = min(98, int((my_xp / max(1, above_xp)) * 100))
            st.markdown(f"**XP TO OVERTAKE:** You need `{gap:,} XP` to overtake **#{above_entry['rank']} {above_entry['name']}**!")
            st.progress(pct / 100)
        else:
            st.success("👑 You are #1 on this leaderboard! Keep defending your Platinum Crown!")

        def _participant_avatar_html(ent_obj: dict, av_size: int = 70, is_fire: bool = False) -> str:
            if not ent_obj["is_bot"]:
                cfg = dict(st.session_state.edu_settings.get("avatar_config") or av.DEFAULT_AVATAR)
                if is_fire:
                    cfg["special"] = "PlatinumFireAura"
                return av.render_avatar_svg(cfg, size=av_size)
            suit_colors = list(av.SUIT_PALETTES.keys())
            accessories = ["Headphones", "Cap", "Glasses", "Sunglasses", "Watch", "None"]
            body_styles = ["Classic", "Athletic", "Chibi"]
            clothes = ["Hoodie", "StudentUniform", "GamingOutfit", "TShirt"]
            seed = sum(ord(ch) for ch in ent_obj["name"])
            cfg = {
                **av.DEFAULT_AVATAR,
                "clothing_color": suit_colors[seed % len(suit_colors)],
                "accessory": accessories[(seed // 3) % len(accessories)],
                "body_style": body_styles[(seed // 5) % len(body_styles)],
                "clothing": clothes[(seed // 7) % len(clothes)],
                "special": "GamingWings" if ent_obj.get("rank", 9) <= 3 else "None",
            }
            return av.render_avatar_svg(cfg, size=av_size)

        # 3D Cartoon Podium (2nd - 1st - 3rd)
        p1, p2, p3 = entries[0], entries[1], entries[2]
        podium_order = [(p2, "🥈", "#CBD5E1", "115px"), (p1, "💠👑" if fire_mode and not p1["is_bot"] else "👑 🥇", "#FBBF24", "150px"), (p3, "🥉", "#D97706", "90px")]
        cols = st.columns(3, gap="medium")
        for col, (ent, medal, color, height) in zip(cols, podium_order):
            is_fire_card = fire_mode and not ent["is_bot"]
            bg = "linear-gradient(180deg, rgba(251,146,60,0.32), rgba(16,22,41,0.9))" if is_fire_card else f"linear-gradient(180deg, {color}26, rgba(16,22,41,0.88))"
            border_col = "#FB923C" if is_fire_card else color
            bot_tag = '<span style="font-size:0.65rem;padding:2px 6px;border-radius:999px;background:rgba(155,123,255,0.2);color:#9B7BFF;">BOT</span>' if ent["is_bot"] else '<span style="font-size:0.65rem;padding:2px 6px;border-radius:999px;background:rgba(86,217,238,0.2);color:#56D9EE;">YOU</span>'
            with col:
                avatar_html = _participant_avatar_html(ent, av_size=74, is_fire=is_fire_card)
                st.markdown(
                    f"""
                    <div style="text-align:center;margin-top:{'0px' if ent['rank']==1 else '24px'};">
                        <div style="font-size:1.35rem;margin-bottom:4px;">{'🔥 ' if is_fire_card else ''}{medal}</div>
                        {avatar_html}
                        <div style="margin-top:6px;font-weight:700;font-size:0.92rem;color:#F4F6FF;">{ent['name']} {bot_tag}</div>
                        <div style="font-size:0.75rem;color:#56D9EE;">Lv.{ent['level']} · {ent['xp']:,} XP</div>
                        <div style="height:{height};margin-top:8px;border-radius:16px 16px 8px 8px;background:{bg};border:1.5px solid {border_col};display:flex;align-items:center;justify-content:center;font-size:1.8rem;font-weight:800;color:{border_col};box-shadow:0 12px 28px -8px {border_col}44;">
                            #{ent['rank']}
                        </div>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )

        # Remaining Community Participants
        st.markdown("##### Community Participants")
        for ent in entries[3:]:
            bot_badge = "BOT · Practice Competitor" if ent["is_bot"] else "Real Student"
            st.markdown(
                f"""
                <div class="edu-card" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;padding:0.9rem 1.1rem;">
                    <div style="display:flex;align-items:center;gap:0.85rem;">
                        <span style="font-weight:800;font-size:1.1rem;color:#9B7BFF;">#{ent['rank']}</span>
                        {_participant_avatar_html(ent, av_size=52, is_fire=False)}
                        <div>
                            <div style="font-weight:700;color:#F4F6FF;">{ent['name']} <span class="edu-badge">{bot_badge}</span></div>
                            <div style="font-size:0.78rem;color:rgba(244,246,255,0.68);">Lv.{ent['level']} · {ent['title']} · Medals: {' '.join(ent['medals']) or '—'}</div>
                            <div style="font-size:0.74rem;color:#56D9EE;">🏅 {' · '.join(ent['achievements'][:3])}</div>
                        </div>
                    </div>
                    <div style="font-family:monospace;font-weight:800;font-size:1rem;color:#56D9EE;">{ent['xp']:,} XP</div>
                </div>
                """,
                unsafe_allow_html=True,
            )

        if lb_stats["victories"]:
            with st.expander("🏅 Your Victory History"):
                for v in lb_stats["victories"]:
                    st.markdown(f"• **{v['period_type']} ({v['period_key']})** — {v['medal_earned']} at `{v['xp_at_victory']:,} XP`")


# --- Global Traveling 3D Study Partner (roams across the entire app with user's selected character) ---
if section not in ("Video Learning", "Logout"):
    video_study_partner(
        buddy_id=st.session_state.get("quest_buddy", "lumi"),
        section_name=section,
        roaming=True,
        key="edu_vsp_global",
    )

# --- 1. Overview ---
if section == "Overview":
    lvl_info = ach.get_level_info(st.session_state.xp)
    st.markdown(
        f"""
        <div class="edu-card">
            <span class="edu-badge">Level {lvl_info['level']} · {lvl_info['title']}</span>
            <h2 style="margin-top:0.6rem;">Welcome back, <span class="edu-gradient-text">{st.session_state.user_name}</span></h2>
            <p style="color:rgba(244,246,255,0.72);">
                You are on a <strong>{st.session_state.streak}-day streak</strong>. Complete
                <strong>{max(0, st.session_state.daily_goal - st.session_state.daily_progress)} min</strong>
                more today to hit your daily learning goal.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    m1, m2, m3, m4, m5 = st.columns(5)
    m1.metric("Total XP", f"{st.session_state.xp:,}", f"+{st.session_state.daily_xp} today")
    m2.metric("Learning Streak", f"{st.session_state.streak} Days", "Real-time")
    m3.metric("Lessons Done", len(st.session_state.completed_lessons), "Completed")
    m4.metric("Skills in Progress", len(st.session_state.learn_skills), ", ".join(st.session_state.learn_skills[:2]) or "None yet")
    goal_pct = min(100, int((st.session_state.daily_progress / max(1, st.session_state.daily_goal)) * 100))
    m5.metric("Daily Goal", f"{goal_pct}%", f"{st.session_state.daily_progress}/{st.session_state.daily_goal}m")

    c_chart, c_lb = st.columns([1.3, 1], gap="large")
    with c_chart:
        st.markdown("#### Your Activity")
        st.bar_chart({"Today XP": st.session_state.daily_xp, "Total XP": st.session_state.xp})
    with c_lb:
        st.markdown("#### Leaderboards")
        _render_leaderboards()

# --- 2. Video Learning (Eduverse AI Learn) ---
elif section == "Video Learning":
    user_em = st.session_state.user_email.strip().lower()
    hist_all = avl.list_video_history(user_em)

    st.markdown(
        """
        <style>
        .study-bg-layer { display: none !important; }
        @keyframes vlGlowShift {
            0%, 100% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
        }
        .vl-hero {
            background: radial-gradient(circle at 12% 20%, rgba(139, 92, 246, 0.24), transparent 48%),
                        radial-gradient(circle at 88% 80%, rgba(34, 211, 238, 0.2), transparent 48%),
                        linear-gradient(135deg, rgba(12, 18, 38, 0.94), rgba(8, 11, 22, 0.92));
            background-size: 160% 160%;
            animation: vlGlowShift 12s ease infinite;
            border: 1.5px solid rgba(139, 92, 246, 0.38);
            border-radius: 18px;
            padding: 1.25rem 1.5rem;
            margin-bottom: 0;
            box-shadow: 0 18px 40px -16px rgba(0, 0, 0, 0.7);
        }
        .vl-headline {
            font-family: 'Poppins', sans-serif;
            font-size: 1.65rem;
            font-weight: 800;
            line-height: 1.22;
            margin: 0.4rem 0 0.45rem 0;
            background: linear-gradient(90deg, #8B5CF6, #22D3EE, #FBBF24);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .vl-steps { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 0.65rem; }
        .vl-chip {
            padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 700;
            background: rgba(139, 92, 246, 0.16); border: 1px solid rgba(34, 211, 238, 0.38);
        }
        /* Compact vertical spacing so no big empty gap appears between header and tabs */
        .main .block-container [data-testid="stVerticalBlock"] {
            gap: 0.65rem !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) {
            height: 0 !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
        }
        div[data-testid="stTabs"] [role="tablist"] {
            gap: 14px !important;
            margin-top: 0.5rem !important;
            margin-bottom: 1.5rem !important;
            flex-wrap: wrap !important;
        }
        div[data-testid="stTabs"] button[data-baseweb="tab"] {
            border-radius: 999px !important;
            padding: 10px 22px !important;
            letter-spacing: 0.02em !important;
            border: 1px solid rgba(139, 92, 246, 0.28) !important;
            transition: all 0.2s ease !important;
        }
        div[data-testid="stTabs"] button[data-baseweb="tab"][aria-selected="true"] {
            background: linear-gradient(135deg, rgba(139, 92, 246, 0.28), rgba(34, 211, 238, 0.22)) !important;
            border-color: #22D3EE !important;
            box-shadow: 0 0 14px rgba(34, 211, 238, 0.25) !important;
        }
        /* Progress strip cards & Feature cards */
        .vl-stat-card {
            border-radius: 16px; padding: 1.2rem 1.4rem;
            background: rgba(16, 22, 41, 0.78);
            border: 1px solid rgba(139, 92, 246, 0.25);
            margin: 1rem 0 1.25rem 0;
            line-height: 1.55;
        }
        /* Unified clickable Feature Cards (no separate Open buttons) */
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] button {
            min-height: 136px !important;
            height: auto !important;
            border-radius: 16px !important;
            padding: 1.3rem 1.4rem !important;
            text-align: left !important;
            justify-content: flex-start !important;
            align-items: flex-start !important;
            white-space: pre-wrap !important;
            line-height: 1.55 !important;
            background: rgba(16, 22, 41, 0.88) !important;
            transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(1) button {
            border: 1.5px solid #8B5CF6 !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(1) button:hover {
            transform: translateY(-3px) !important;
            box-shadow: 0 12px 26px -10px #8B5CF6 !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(2) button {
            border: 1.5px solid #22D3EE !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(2) button:hover {
            transform: translateY(-3px) !important;
            box-shadow: 0 12px 26px -10px #22D3EE !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(3) button {
            border: 1.5px solid #FBBF24 !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-feat-row-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(3) button:hover {
            transform: translateY(-3px) !important;
            box-shadow: 0 12px 26px -10px #FBBF24 !important;
        }
        .vl-url-box div[data-baseweb="input"] > div {
            border-radius: 16px !important;
            min-height: 54px !important;
        }
        .vl-url-box div[data-baseweb="input"]:focus-within > div {
            border-color: #22D3EE !important;
            box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.25), 0 0 22px rgba(139, 92, 246, 0.28) !important;
        }
        .vl-start-marker + div button[kind="primary"],
        div[data-testid="stElementContainer"]:has(.vl-start-marker) + div[data-testid="stElementContainer"] button {
            background: linear-gradient(135deg, #8B5CF6 0%, #22D3EE 100%) !important;
            color: #FFFFFF !important;
            font-weight: 800 !important;
            border: none !important;
            border-radius: 16px !important;
            min-height: 54px !important;
            transition: transform 0.18s ease, box-shadow 0.2s ease !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-start-marker) + div[data-testid="stElementContainer"] button:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 10px 26px rgba(34, 211, 238, 0.35) !important;
        }
        /* 5 Large Colorful Tab Buttons (76px tall, 16px apart, mobile sideways scroll) */
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] {
            gap: 16px !important;
            overflow-x: auto !important;
            flex-wrap: nowrap !important;
            padding: 4px 2px 10px 2px !important;
            margin-bottom: 0.75rem !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"] {
            min-width: 155px !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] button {
            height: 76px !important;
            min-height: 76px !important;
            border-radius: 16px !important;
            font-weight: 800 !important;
            font-size: 0.92rem !important;
            white-space: pre-wrap !important;
            line-height: 1.25 !important;
            transition: transform 0.18s ease, box-shadow 0.2s ease !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] button:hover {
            transform: translateY(-3px) !important;
        }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(1) button { border: 1.5px solid #8B5CF6 !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(2) button { border: 1.5px solid #22D3EE !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(3) button { border: 1.5px solid #22C55E !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(4) button { border: 1.5px solid #FBBF24 !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(5) button { border: 1.5px solid #EC4899 !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(1) button[data-testid="stBaseButton-primary"] { background: linear-gradient(135deg, #8B5CF6, #6D28D9) !important; box-shadow: inset 0 3px 8px rgba(0,0,0,0.45), 0 0 18px rgba(139,92,246,0.45) !important; transform: translateY(1px) !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(2) button[data-testid="stBaseButton-primary"] { background: linear-gradient(135deg, #22D3EE, #0284C7) !important; box-shadow: inset 0 3px 8px rgba(0,0,0,0.45), 0 0 18px rgba(34,211,238,0.45) !important; transform: translateY(1px) !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(3) button[data-testid="stBaseButton-primary"] { background: linear-gradient(135deg, #22C55E, #15803D) !important; box-shadow: inset 0 3px 8px rgba(0,0,0,0.45), 0 0 18px rgba(34,197,94,0.45) !important; transform: translateY(1px) !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(4) button[data-testid="stBaseButton-primary"] { background: linear-gradient(135deg, #FBBF24, #D97706) !important; box-shadow: inset 0 3px 8px rgba(0,0,0,0.45), 0 0 18px rgba(251,191,36,0.45) !important; transform: translateY(1px) !important; }
        div[data-testid="stElementContainer"]:has(.vl-tabs-marker) + div[data-testid="stHorizontalBlock"] > div[data-testid="stColumn"]:nth-child(5) button[data-testid="stBaseButton-primary"] { background: linear-gradient(135deg, #EC4899, #BE185D) !important; box-shadow: inset 0 3px 8px rgba(0,0,0,0.45), 0 0 18px rgba(236,72,153,0.45) !important; transform: translateY(1px) !important; }
        @media (prefers-reduced-motion: reduce) {
            .vl-hero { animation: none !important; }
            .vl-feat-card, div[data-testid="stTabs"] button[data-baseweb="tab"] { transition: none !important; }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    h_left, h_right = st.columns([1.85, 1], gap="medium")
    with h_left:
        st.markdown(
            """
            <div class="vl-hero" style="margin-bottom:0;">
                <span class="edu-badge">✨ Eduverse AI Learn</span>
                <div class="vl-headline">Turn Any Video Into Your Personal Study Material.</div>
                <p style="margin:0;opacity:0.88;font-size:0.95rem;">Welcome to Eduverse! Transform the way you learn.</p>
                <div class="vl-steps">
                    <span class="vl-chip">1. Paste link</span>
                    <span class="vl-chip">→</span>
                    <span class="vl-chip">2. AI processes</span>
                    <span class="vl-chip">→</span>
                    <span class="vl-chip">3. Learn &amp; quiz</span>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with h_right:
        cur_url_val = st.session_state.get("ai_learn_url_input", "")
        has_valid_preview = bool(avl.detect_video_source(cur_url_val))
        active_meta = st.session_state.get("ai_learn_meta") or {}
        video_study_partner(
            video_url=active_meta.get("url", ""),
            platform=active_meta.get("platform", ""),
            source_type=active_meta.get("source_type", ""),
            embed_url=active_meta.get("embed_url") or "",
            video_id=active_meta.get("video_id", ""),
            start_sec=int(st.session_state.get("ai_learn_start_sec", 0)),
            has_valid_link=has_valid_preview,
            is_processing=False,
            buddy_id=st.session_state.get("quest_buddy", "lumi"),
            section_name="Video Learning",
            key="edu_vsp_main",
        )

    if "vl_active_tab" not in st.session_state:
        st.session_state.vl_active_tab = "AI Video Learning"

    vl_tab_defs = [
        ("AI Video Learning", "🎓"),
        ("My Saved Notes", "📝"),
        ("My Quizzes", "🧪"),
        ("My Flashcards", "🗂️"),
        ("Learning History", "🕘"),
    ]
    st.markdown('<div class="vl-tabs-marker"></div>', unsafe_allow_html=True)
    vl_tcols = st.columns(5)
    for idx_vt, (vt_name, vt_ico) in enumerate(vl_tab_defs):
        is_vt = st.session_state.vl_active_tab == vt_name
        dot = "● " if is_vt else ""
        with vl_tcols[idx_vt]:
            if st.button(
                f"{vt_ico}\n{dot}{vt_name}",
                key=f"vl_big_tab_{vt_name}",
                type="primary" if is_vt else "secondary",
                use_container_width=True,
            ):
                st.session_state.vl_active_tab = vt_name
                st.rerun()

    cur_vl_tab = st.session_state.vl_active_tab

    def _copy_to_clipboard_btn(text_to_copy: str, btn_label: str, uid: str) -> None:
        safe_js = json.dumps(text_to_copy or "")
        st.components.v1.html(
            f"""
            <button id="cp_{uid}" style="width:100%;padding:8px 12px;border-radius:10px;border:1px solid rgba(155,123,255,0.45);
            background:#171D33;color:#F8FAFC;font-weight:700;font-size:13px;cursor:pointer;">{btn_label}</button>
            <script>
            document.getElementById("cp_{uid}").addEventListener("click", function() {{
                const b = this;
                navigator.clipboard.writeText({safe_js}).then(function() {{
                    b.textContent = "✅ Copied!";
                    setTimeout(function() {{ b.textContent = {json.dumps(btn_label)}; }}, 1800);
                }});
            }});
            </script>
            """,
            height=42,
        )

    def _finalize_study_kit(meta: dict, segs: list[dict], kit: dict, method_used: str) -> None:
        st.session_state.ai_learn_meta = meta
        st.session_state.ai_learn_method = method_used
        st.session_state.ai_learn_segs = segs
        st.session_state.ai_learn_start_sec = 0
        st.session_state.ai_learn_kit = kit
        st.session_state.ai_notes_editor = kit.get("smart_notes", "")
        st.session_state.ai_fc_idx = 0
        st.session_state.ai_fc_flipped = False
        st.session_state.ai_fc_order = list(range(len(kit.get("flashcards", []))))
        st.session_state.ai_quiz_submitted = False
        st.session_state.ai_quiz_q_idx = 0
        st.session_state.ai_quiz_ans_map = {}

        avl.save_video_history(user_em, meta, segs, kit)
        if kit.get("quiz"):
            qid = avl.save_quiz(user_em, meta["video_id"], f"Quiz: {meta['title'][:60]}", meta["title"], kit["quiz"])
            st.session_state.ai_active_quiz_id = qid
        if kit.get("flashcards"):
            avl.save_flashcard_collection(user_em, meta["video_id"], meta["title"], kit["flashcards"])

        if avl.claim_xp_once(user_em, f"video_{meta['video_id']}", 40):
            _evaluate_achievements("lesson", f"AI Learn: {meta['title']}", 40)

    if cur_vl_tab == "AI Video Learning":
        st.markdown('<div class="vl-url-box">', unsafe_allow_html=True)
        u_col, b_col = st.columns([3.2, 1])
        with u_col:
            yt_url = st.text_input(
                "Paste any video URL (YouTube, Vimeo, Dailymotion, Facebook, Direct MP4/WebM, or Webpages)",
                value=st.session_state.get("ai_learn_url", ""),
                placeholder="Paste any video link here and turn it into study material...",
                key="ai_learn_url_input",
            )
        with b_col:
            st.markdown("<div class='vl-start-marker' style='height:28px;'></div>", unsafe_allow_html=True)
            start_btn = st.button("🚀 Start Learning", type="primary", use_container_width=True, key="ai_learn_start")
        st.markdown("</div>", unsafe_allow_html=True)

        # Live thumbnail preview as soon as a valid link is pasted
        live_src = avl.detect_video_source(yt_url)
        if yt_url.strip() and not live_src:
            st.warning("Please enter a valid `http://` or `https://` video URL (YouTube, Vimeo, Dailymotion, Facebook, MP4/WebM, or public lecture page).")
        elif live_src and not st.session_state.get("ai_learn_kit"):
            live_meta = avl.fetch_source_metadata(live_src)
            pv1, pv2 = st.columns([0.8, 2.6])
            with pv1:
                if live_meta.get("thumbnail"):
                    st.image(live_meta["thumbnail"], width=170)
            with pv2:
                st.markdown(f"**{live_meta['title']}**")
                st.caption(f"Detected: **{live_meta['platform']}** ({live_meta['source_type']}) · Ready to analyze!")

        # Open Transcript Cards (No dropdowns: Cartoon Folder + Cartoon Notepad)
        up_col, txt_col = st.columns(2, gap="medium")
        with up_col:
            with st.container(border=True):
                st.markdown(
                    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px;">'
                    '<svg width="48" height="44" viewBox="0 0 60 54" aria-hidden="true">'
                    '<path d="M6 14 Q6 8 12 8 L24 8 L29 14 L50 14 Q54 14 54 20 L54 44 Q54 48 48 48 L12 48 Q6 48 6 44 Z" fill="#8B5CF6" stroke="#080B16" stroke-width="2.5"/>'
                    '<circle cx="24" cy="30" r="2.6" fill="#FFF"/><circle cx="36" cy="30" r="2.6" fill="#FFF"/>'
                    '<path d="M26 37 Q30 41 34 37" stroke="#FFF" stroke-width="2" fill="none" stroke-linecap="round"/>'
                    '</svg>'
                    '<div><strong>Drop Transcript File</strong><br><span style="font-size:0.8rem;opacity:0.8;">Supports TXT, SRT, or VTT files (max 200MB)</span></div>'
                    '</div>',
                    unsafe_allow_html=True,
                )
                uploaded_tx_file = st.file_uploader(
                    "Drop TXT, SRT or VTT file",
                    type=["txt", "srt", "vtt"],
                    key="ai_learn_tx_file",
                    label_visibility="collapsed",
                )
                if uploaded_tx_file is not None:
                    f_kb = max(0.1, len(uploaded_tx_file.getvalue()) / 1024.0)
                    st.caption(f"📄 `{uploaded_tx_file.name}` ({f_kb:.1f} KB)")
                    gen_file_btn = st.button("✨ Generate Study Materials from File", key="ai_gen_from_file", type="primary", use_container_width=True)
                else:
                    gen_file_btn = False
        with txt_col:
            with st.container(border=True):
                st.markdown(
                    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px;">'
                    '<svg width="48" height="44" viewBox="0 0 60 54" aria-hidden="true">'
                    '<rect x="10" y="6" width="40" height="42" rx="8" fill="#22D3EE" stroke="#080B16" stroke-width="2.5"/>'
                    '<line x1="18" y1="16" x2="42" y2="16" stroke="#080B16" stroke-width="2" stroke-linecap="round"/>'
                    '<circle cx="24" cy="28" r="2.6" fill="#080B16"/><circle cx="36" cy="28" r="2.6" fill="#080B16"/>'
                    '<path d="M26 35 Q30 39 34 35" stroke="#080B16" stroke-width="2" fill="none" stroke-linecap="round"/>'
                    '</svg>'
                    '<div><strong>Paste Transcript</strong><br><span style="font-size:0.8rem;opacity:0.8;">If captions are unavailable, paste text here</span></div>'
                    '</div>',
                    unsafe_allow_html=True,
                )
                manual_tx = st.text_area(
                    "Paste lecture transcript",
                    height=78,
                    key="ai_learn_manual_tx",
                    placeholder="Paste transcript text here...",
                    label_visibility="collapsed",
                )
                tx_chars = len(manual_tx.strip())
                st.caption(f"{tx_chars:,} characters")
                pt_c1, pt_c2 = st.columns([1, 2])
                with pt_c1:
                    if st.button("🧹 Clear", key="ai_clear_manual_tx", use_container_width=True, disabled=tx_chars == 0):
                        st.session_state.ai_learn_manual_tx = ""
                        st.rerun()
                with pt_c2:
                    gen_paste_btn = st.button("✨ Generate Study Materials", key="ai_gen_from_paste", type="primary", use_container_width=True)

        gem_key = _get_secret("GEMINI_API_KEY") or ""
        oai_key = _get_secret("OPENAI_API_KEY") or ""

        if gen_paste_btn:
            if not manual_tx.strip():
                if uploaded_tx_file is not None:
                    gen_file_btn = True
                elif live_src:
                    start_btn = True
                else:
                    st.warning("Please paste transcript text, upload a transcript file, or enter a video URL above.")
            else:
                segs = avl.parse_vtt_srt(manual_tx.strip())
                src_meta = avl.fetch_source_metadata(live_src) if live_src else {
                    "video_id": f"manual_{abs(hash(manual_tx.strip()[:120])) % 10**9}",
                    "url": yt_url.strip() or "",
                    "platform": "Manual Transcript",
                    "source_type": "transcript",
                    "embed_url": None,
                    "title": f"Study Session ({time.strftime('%b %d, %H:%M')})",
                    "channel": "Pasted Transcript",
                    "thumbnail": "",
                }
                with st.status("🤖 Generating study materials from pasted transcript...", expanded=True) as status_box:
                    full_tx = " ".join(s["text"] for s in segs)
                    kit, ai_err = avl.generate_study_kit_with_ai(src_meta["title"], full_tx, gem_key, oai_key)
                    if ai_err or not kit:
                        status_box.update(label="AI generation paused", state="error")
                        st.warning(ai_err)
                    else:
                        _finalize_study_kit(src_meta, segs, kit, "Method 4: Pasted Transcript")
                        status_box.update(label="Study materials ready!", state="complete")
                        st.success("Study materials generated from pasted transcript!")
                        st.rerun()

        if gen_file_btn and uploaded_tx_file is not None:
            raw_file_txt = uploaded_tx_file.getvalue().decode("utf-8", errors="ignore")
            segs = avl.parse_vtt_srt(raw_file_txt)
            if not segs:
                st.error("The uploaded file appears empty or could not be parsed.")
            else:
                src_meta = avl.fetch_source_metadata(live_src) if live_src else {
                    "video_id": f"file_{abs(hash(uploaded_tx_file.name + raw_file_txt[:100])) % 10**9}",
                    "url": yt_url.strip() or "",
                    "platform": "Transcript Upload",
                    "source_type": "transcript",
                    "embed_url": None,
                    "title": Path(uploaded_tx_file.name).stem.replace("_", " ").title(),
                    "channel": uploaded_tx_file.name,
                    "thumbnail": "",
                }
                with st.status("🤖 Generating study materials from uploaded transcript...", expanded=True) as status_box:
                    full_tx = " ".join(s["text"] for s in segs)
                    kit, ai_err = avl.generate_study_kit_with_ai(src_meta["title"], full_tx, gem_key, oai_key)
                    if ai_err or not kit:
                        status_box.update(label="AI generation paused", state="error")
                        st.warning(ai_err)
                    else:
                        _finalize_study_kit(src_meta, segs, kit, f"Method 4: Uploaded {uploaded_tx_file.name}")
                        status_box.update(label="Study materials ready!", state="complete")
                        st.success("Study materials generated from uploaded transcript!")
                        st.rerun()

        if start_btn or st.session_state.pop("ai_retry_start", False):
            src = avl.detect_video_source(yt_url)
            if not src:
                st.error("Invalid video URL. Please enter a full `https://` link from YouTube, Vimeo, Dailymotion, Facebook, a direct `.mp4`/`.webm` file, or a public lecture page.")
            else:
                st.session_state.ai_learn_url = yt_url
                with st.status(f"🤖 Study buddy is reading your {src['platform']} video...", expanded=True) as status_box:
                    st.write(f"1. Detected **{src['platform']}** ({src['source_type']})")
                    meta = avl.fetch_source_metadata(src)
                    st.write("2. Extracting accessible transcript / captions...")
                    segs, method_used, tx_err = avl.process_universal_video(src, meta, openai_key=oai_key, gemini_key=gem_key)

                    if not segs and uploaded_tx_file is not None:
                        raw_file_txt = uploaded_tx_file.getvalue().decode("utf-8", errors="ignore")
                        segs = avl.parse_vtt_srt(raw_file_txt)
                        method_used = f"Method 4: Uploaded {uploaded_tx_file.name}"
                        tx_err = ""
                    elif not segs and manual_tx.strip():
                        segs = avl.parse_vtt_srt(manual_tx.strip())
                        method_used = "Method 4: Manual Transcript"
                        tx_err = ""

                    st.session_state.ai_learn_meta = meta
                    st.session_state.ai_learn_method = method_used
                    st.session_state.ai_learn_segs = segs or []
                    st.session_state.ai_learn_start_sec = 0

                    if not segs:
                        st.session_state.ai_learn_kit = None
                        status_box.update(label="Captions unavailable", state="error")
                        st.error(tx_err)
                        if st.button("🔄 Retry Extraction", key="ai_retry_btn"):
                            st.session_state.ai_retry_start = True
                            st.rerun()
                    else:
                        st.write("3. Generating AI Summary, Smart Notes, Questions, Quiz & Flashcards...")
                        full_tx = " ".join(s["text"] for s in segs)
                        kit, ai_err = avl.generate_study_kit_with_ai(meta["title"], full_tx, gem_key, oai_key)
                        if ai_err or not kit:
                            st.session_state.ai_learn_kit = None
                            status_box.update(label="AI generation paused", state="error")
                            st.warning(ai_err)
                            if st.button("🔄 Retry AI Generation", key="ai_retry_ai_btn"):
                                st.session_state.ai_retry_start = True
                                st.rerun()
                        else:
                            _finalize_study_kit(meta, segs, kit, method_used)
                            status_box.update(label=f"Ready via {method_used}!", state="complete")
                            st.success(f"Study materials ready via {method_used}!")
                            st.rerun()

        # Fun Cartoon Progress Strip
        st.markdown("<div style='height:10px;'></div>", unsafe_allow_html=True)
        streak_n = st.session_state.streak
        xp_n = st.session_state.xp
        vid_n = len(hist_all)
        flame_scale = min(1.35, 0.85 + streak_n * 0.08)
        xp_pct = min(100, int((xp_n % 500) / 500 * 100)) if xp_n > 0 else 8
        trophies = "🏆 " * min(5, vid_n) if vid_n > 0 else "▫️ ▫️ ▫️"

        p_cols = st.columns(3, gap="medium")
        with p_cols[0]:
            st.markdown(
                f'<div class="vl-stat-card" style="display:flex;align-items:center;gap:12px;">'
                f'<svg width="46" height="46" viewBox="0 0 60 60" style="transform:scale({flame_scale:.2f});" aria-hidden="true">'
                f'<path d="M30 6 C38 18 48 24 44 40 C42 48 36 52 30 52 C22 52 16 46 16 36 C16 24 26 18 30 6 Z" fill="#F97316" stroke="#080B16" stroke-width="2.5"/>'
                f'<path d="M30 22 C35 30 39 34 36 44 C34 48 26 48 24 44 C21 36 26 30 30 22 Z" fill="#FBBF24"/>'
                f'<circle cx="26" cy="37" r="2" fill="#080B16"/><circle cx="34" cy="37" r="2" fill="#080B16"/>'
                f'<path d="M27 42 Q30 45 33 42" stroke="#080B16" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
                f'</svg>'
                f'<div><div style="font-size:0.8rem;opacity:0.8;">Study Streak</div><div style="font-size:1.3rem;font-weight:800;color:#FBBF24;">{streak_n} Days</div></div>'
                f'</div>',
                unsafe_allow_html=True,
            )
        with p_cols[1]:
            st.markdown(
                f'<div class="vl-stat-card">'
                f'<div style="display:flex;align-items:center;gap:10px;">'
                f'<svg width="40" height="40" viewBox="0 0 60 60" aria-hidden="true">'
                f'<polygon points="34,6 14,34 28,34 24,54 46,26 32,26" fill="#22D3EE" stroke="#080B16" stroke-width="2.5"/>'
                f'<circle cx="28" cy="29" r="2" fill="#080B16"/><circle cx="35" cy="29" r="2" fill="#080B16"/>'
                f'</svg>'
                f'<div><div style="font-size:0.8rem;opacity:0.8;">Total XP</div><div style="font-size:1.3rem;font-weight:800;color:#22D3EE;">{xp_n:,} XP</div></div>'
                f'</div>'
                f'<div style="height:6px;border-radius:999px;background:#171D33;margin-top:8px;overflow:hidden;"><div style="height:100%;width:{xp_pct}%;background:linear-gradient(90deg,#8B5CF6,#22D3EE);"></div></div>'
                f'</div>',
                unsafe_allow_html=True,
            )
        with p_cols[2]:
            st.markdown(
                f'<div class="vl-stat-card">'
                f'<div style="font-size:0.8rem;opacity:0.8;">Videos Completed</div>'
                f'<div style="font-size:1.3rem;font-weight:800;color:#8B5CF6;">{vid_n}</div>'
                f'<div style="font-size:0.95rem;margin-top:4px;">{trophies}</div>'
                f'</div>',
                unsafe_allow_html=True,
            )

        if streak_n == 0 and vid_n == 0:
            st.caption("🔥 Watch your first video to light the flame!")

        # Big Cartoon Buttons (bidirectional component — preserves state & processed video)
        cfc_res = cartoon_feature_cards(has_video=bool(st.session_state.get("ai_learn_kit")), key="edu_vl_cartoon_cards")
        if isinstance(cfc_res, dict) and cfc_res.get("ts") and st.session_state.get("last_cfc_ts") != cfc_res["ts"]:
            st.session_state.last_cfc_ts = cfc_res["ts"]
            sec_pick = cfc_res.get("section")
            if sec_pick == "notes":
                st.session_state.vl_active_tab = "My Saved Notes"
                st.rerun()
            elif sec_pick == "quiz":
                st.session_state.vl_active_tab = "My Quizzes"
                st.rerun()
            elif sec_pick == "flashcards":
                st.session_state.vl_active_tab = "My Flashcards"
                st.rerun()

        meta = st.session_state.get("ai_learn_meta")
        segs = st.session_state.get("ai_learn_segs") or []
        kit = st.session_state.get("ai_learn_kit")
        method_used = st.session_state.get("ai_learn_method", "")

        if meta:
            m_info1, m_info2 = st.columns([1, 2.4])
            with m_info1:
                if meta.get("thumbnail"):
                    st.image(meta["thumbnail"], width=200)
            with m_info2:
                st.markdown(f"**{meta['title']}**")
                st.caption(f"Platform: **{meta.get('platform', 'Web')}** · Channel: {meta.get('channel', 'Creator')}")
                if method_used:
                    st.caption(f"Processing: `{method_used}`")

        if kit:
            t_sum, t_not, t_imp, t_q, t_fc, t_tr = st.tabs([
                "✨ A. AI Summary",
                "📝 B. Smart Notes",
                "❓ C. Important Questions",
                "🧪 D. AI Quiz",
                "🗂️ E. Flashcards",
                "📜 F. Transcript",
            ])

            with t_sum:
                st.markdown("##### Short Summary")
                st.info(kit.get("short_summary", ""))
                st.markdown("##### Detailed Summary")
                st.write(kit.get("detailed_summary", ""))
                if kit.get("simple_explanations"):
                    st.markdown("##### Simple Concept Explanations")
                    for item in kit["simple_explanations"]:
                        st.markdown(f"- **{item.get('concept', '')}:** {item.get('explanation', '')}")
                if kit.get("key_topics"):
                    st.markdown("**Key Topics:** " + " · ".join(f"`{t}`" for t in kit["key_topics"]))
                c_s1, c_s2, c_s3 = st.columns(3)
                with c_s1:
                    if st.button("💾 Save Summary to My Notes", key="ai_save_sum", use_container_width=True):
                        avl.save_user_note(user_em, meta["video_id"], f"Summary: {meta['title']}", kit.get("detailed_summary", ""))
                        st.toast("✅ Summary saved to My Saved Notes!")
                with c_s2:
                    st.download_button(
                        "⬇️ Download Summary PDF",
                        avl.build_simple_pdf(f"Summary - {meta['title']}", kit.get("detailed_summary", "")),
                        file_name=f"{meta['video_id']}_summary.pdf",
                        mime="application/pdf",
                        use_container_width=True,
                    )
                with c_s3:
                    _copy_to_clipboard_btn(kit.get("detailed_summary", ""), "📋 Copy Summary", "sum_copy")

            with t_not:
                note_search = st.text_input("Search inside notes", key="ai_note_search", placeholder="Filter headings, definitions, or keywords...")
                edited_notes = st.text_area(
                    "Edit Smart Notes (Markdown — auto-saved when you click Save)",
                    value=st.session_state.get("ai_notes_editor", kit.get("smart_notes", "")),
                    height=260,
                    key="ai_notes_editor_box",
                )
                if note_search.strip():
                    matches = [ln for ln in edited_notes.splitlines() if note_search.strip().lower() in ln.lower()]
                    if matches:
                        st.info("\n\n".join(matches[:12]))
                    else:
                        st.caption("No matching lines in notes.")
                n1, n2, n3, n4, n5 = st.columns(5)
                with n1:
                    if st.button("💾 Save Notes", key="ai_save_notes_btn", type="primary", use_container_width=True):
                        st.session_state.ai_notes_editor = edited_notes
                        kit["smart_notes"] = edited_notes
                        avl.upsert_video_note(user_em, meta["video_id"], meta["title"], edited_notes)
                        if avl.claim_xp_once(user_em, f"note_{meta['video_id']}", 15):
                            _evaluate_achievements("lesson", f"Saved Notes: {meta['title'][:28]}", 15)
                        st.success("Notes saved to My Saved Notes!")
                with n2:
                    if st.button("🔄 Regenerate", key="ai_regen_notes_btn", use_container_width=True):
                        full_tx = " ".join(s["text"] for s in segs)
                        new_n, r_err = avl.regenerate_notes_with_ai(meta["title"], full_tx, gem_key, oai_key)
                        if r_err or not new_n:
                            st.warning(r_err or "Could not regenerate notes.")
                        else:
                            kit["smart_notes"] = new_n
                            st.session_state.ai_notes_editor = new_n
                            st.success("Notes regenerated!")
                            st.rerun()
                with n3:
                    _copy_to_clipboard_btn(edited_notes, "📋 Copy", "notes_copy")
                with n4:
                    st.download_button(
                        "⬇️ PDF",
                        avl.build_simple_pdf(meta["title"], edited_notes),
                        file_name=f"{meta['video_id']}_notes.pdf",
                        mime="application/pdf",
                        use_container_width=True,
                    )
                with n5:
                    st.download_button(
                        "⬇️ .md",
                        edited_notes,
                        file_name=f"{meta['video_id']}_notes.md",
                        mime="text/markdown",
                        use_container_width=True,
                    )

            with t_imp:
                imp_list = kit.get("important_questions", [])
                imp_filter = st.selectbox("Filter by type", ["All", "Short Answer", "Long Answer"], key="ai_imp_filter")
                for idx_q, q in enumerate(imp_list, 1):
                    if imp_filter != "All" and q.get("type", "").lower() != imp_filter.lower():
                        continue
                    with st.expander(f"{idx_q}. [{q.get('type', 'Question')} · {q.get('topic', 'Topic')}] {q.get('question', '')}"):
                        st.markdown(f"**Answer:** {q.get('answer', '')}")
                        if q.get("explanation"):
                            st.caption(f"Explanation: {q['explanation']}")

            with t_q:
                qc1, qc2, qc3 = st.columns([1.2, 1.2, 1.6])
                with qc1:
                    q_count_pick = st.selectbox("Question Count", [5, 10, 20], key="ai_qz_count_sel")
                with qc2:
                    st.markdown("<div style='height:28px;'></div>", unsafe_allow_html=True)
                    if st.button("🔄 Generate Questions", key="ai_qz_regen_cnt", use_container_width=True):
                        full_tx = " ".join(s["text"] for s in segs)
                        new_qs, q_err = avl.generate_quiz_questions_with_ai(meta["title"], full_tx, q_count_pick, gem_key, oai_key)
                        if q_err or not new_qs:
                            st.warning(q_err or "Could not generate questions.")
                        else:
                            kit["quiz"] = new_qs
                            st.session_state.ai_quiz_submitted = False
                            st.session_state.ai_quiz_q_idx = 0
                            st.session_state.ai_quiz_ans_map = {}
                            qid = avl.save_quiz(user_em, meta["video_id"], f"Quiz ({len(new_qs)}Q): {meta['title'][:52]}", meta["title"], new_qs)
                            st.session_state.ai_active_quiz_id = qid
                            st.rerun()
                with qc3:
                    practice_mode = st.toggle("Practice Mode (instant feedback)", value=False, key="ai_qz_practice_mode")

                quiz_items = kit.get("quiz", [])
                if not quiz_items:
                    st.info("No quiz questions available.")
                else:
                    ans_map = st.session_state.setdefault("ai_quiz_ans_map", {})
                    q_idx = min(st.session_state.get("ai_quiz_q_idx", 0), len(quiz_items) - 1)
                    active_qid = st.session_state.get("ai_active_quiz_id", 0)

                    if not st.session_state.get("ai_quiz_submitted"):
                        answered_cnt = sum(1 for i in range(len(quiz_items)) if str(i) in ans_map)
                        st.progress(answered_cnt / len(quiz_items), text=f"Question {q_idx + 1} of {len(quiz_items)} · {answered_cnt} answered")

                        # Question navigation pills
                        nav_cols = st.columns(min(10, len(quiz_items)))
                        for ni in range(len(quiz_items)):
                            with nav_cols[ni % len(nav_cols)]:
                                lbl = f"✓{ni+1}" if str(ni) in ans_map else str(ni + 1)
                                if st.button(lbl, key=f"ws_qnav_{ni}", type="primary" if ni == q_idx else "secondary", use_container_width=True):
                                    st.session_state.ai_quiz_q_idx = ni
                                    st.rerun()

                        qobj = quiz_items[q_idx]
                        opts = qobj.get("options", [])
                        st.markdown(f"#### Q{q_idx + 1}. {qobj.get('question', '')}")
                        prev_sel = ans_map.get(str(q_idx), None)
                        choice = st.radio(
                            "Select an option",
                            opts,
                            index=prev_sel if isinstance(prev_sel, int) and 0 <= prev_sel < len(opts) else None,
                            key=f"ai_qz_{meta['video_id']}_{q_idx}",
                            label_visibility="collapsed",
                        )
                        if choice in opts:
                            ans_map[str(q_idx)] = opts.index(choice)
                            if active_qid:
                                avl.save_quiz_attempt(user_em, active_qid, meta["video_id"], ans_map, q_idx, 0, len(quiz_items), "in_progress")
                            if practice_mode:
                                ci = int(qobj.get("answer_index", 0))
                                if ans_map[str(q_idx)] == ci:
                                    st.success(f"✅ Correct! {qobj.get('explanation', '')}")
                                else:
                                    st.error(f"❌ Incorrect. Correct: **{opts[ci] if ci < len(opts) else ''}**. {qobj.get('explanation', '')}")

                        qb1, qb2, qb3 = st.columns(3)
                        with qb1:
                            if st.button("⬅️ Previous", key="ws_qz_prev", disabled=q_idx == 0, use_container_width=True):
                                st.session_state.ai_quiz_q_idx = max(0, q_idx - 1)
                                st.rerun()
                        with qb2:
                            if st.button("Next ➡️", key="ws_qz_next", disabled=q_idx >= len(quiz_items) - 1, use_container_width=True):
                                st.session_state.ai_quiz_q_idx = min(len(quiz_items) - 1, q_idx + 1)
                                st.rerun()
                        with qb3:
                            if st.button("✅ Submit Quiz", key="ai_qz_submit", type="primary", use_container_width=True):
                                correct = sum(1 for i, qo in enumerate(quiz_items) if ans_map.get(str(i), -1) == int(qo.get("answer_index", 0)))
                                st.session_state.ai_quiz_answers = [ans_map.get(str(i), -1) for i in range(len(quiz_items))]
                                st.session_state.ai_quiz_submitted = True
                                st.session_state.ai_quiz_confetti = True
                                if active_qid:
                                    avl.save_quiz_attempt(user_em, active_qid, meta["video_id"], ans_map, q_idx, correct, len(quiz_items), "completed")
                                st.session_state.quiz_history.append({"topic": meta["title"][:32], "score": f"{correct}/{len(quiz_items)}", "xp": correct * 25})
                                if avl.claim_xp_once(user_em, f"quiz_{meta['video_id']}_{len(quiz_items)}", max(15, correct * 25)):
                                    _evaluate_achievements("quiz", f"AI Quiz: {meta['title'][:30]}", max(15, correct * 25))
                                st.rerun()
                    else:
                        if st.session_state.pop("ai_quiz_confetti", False):
                            st.balloons()
                        user_ans = st.session_state.get("ai_quiz_answers", [])
                        correct = sum(1 for i, qobj in enumerate(quiz_items) if i < len(user_ans) and user_ans[i] == int(qobj.get("answer_index", 0)))
                        pct = round((correct / len(quiz_items)) * 100, 1) if quiz_items else 0.0
                        st.success(f"Final Score: **{correct} / {len(quiz_items)} ({pct}%)**")
                        for qi, qobj in enumerate(quiz_items):
                            opts = qobj.get("options", [])
                            ci = int(qobj.get("answer_index", 0))
                            ui = user_ans[qi] if qi < len(user_ans) else -1
                            if ui == ci:
                                st.markdown(f"✅ **Q{qi+1}:** {opts[ci] if ci < len(opts) else ''} — _{qobj.get('explanation', '')}_")
                            else:
                                st.error(f"❌ **Q{qi+1}:** Correct answer is **{opts[ci] if ci < len(opts) else ''}**. {qobj.get('explanation', '')}")
                        if st.button("🔄 Retake Quiz", key="ai_qz_retake", type="primary", use_container_width=True):
                            st.session_state.ai_quiz_submitted = False
                            st.session_state.ai_quiz_q_idx = 0
                            st.session_state.ai_quiz_ans_map = {}
                            st.rerun()

            with t_fc:
                cards = kit.get("flashcards", [])
                if cards:
                    order = st.session_state.get("ai_fc_order") or list(range(len(cards)))
                    if len(order) != len(cards):
                        order = list(range(len(cards)))
                        st.session_state.ai_fc_order = order
                    fc_pos = min(st.session_state.get("ai_fc_idx", 0), len(order) - 1)
                    real_idx = order[fc_pos]
                    fc_states = avl.get_flashcard_states(user_em, meta["video_id"])
                    learned_cnt = sum(1 for v in fc_states.values() if v == "Learned")
                    cur_status = fc_states.get(real_idx, "Unmarked")
                    card = cards[real_idx]
                    flipped = st.session_state.get("ai_fc_flipped", False)

                    st.progress(learned_cnt / len(cards), text=f"Card {fc_pos + 1} of {len(cards)} · Learned: {learned_cnt}/{len(cards)} · Status: {cur_status}")
                    st.markdown(
                        f'<div class="edu-card" style="text-align:center;padding:1.8rem;transition:transform 0.35s ease;border:2px solid {"#22D3EE" if flipped else "#8B5CF6"};">'
                        f'<div style="font-size:0.75rem;opacity:0.75;text-transform:uppercase;letter-spacing:1px;">{"Answer" if flipped else "Question"}</div>'
                        f'<div style="font-size:1.15rem;font-weight:700;margin-top:0.6rem;">{html_lib.escape(card["answer"] if flipped else card["question"])}</div>'
                        f'</div>',
                        unsafe_allow_html=True,
                    )
                    f1, f2, f3, f4, f5, f6 = st.columns(6)
                    with f1:
                        if st.button("⬅️ Prev", key="fc_prev", disabled=fc_pos == 0, use_container_width=True):
                            st.session_state.ai_fc_idx = max(0, fc_pos - 1)
                            st.session_state.ai_fc_flipped = False
                            st.rerun()
                    with f2:
                        if st.button("🔄 Flip", key="fc_flip", type="primary", use_container_width=True):
                            st.session_state.ai_fc_flipped = not flipped
                            st.rerun()
                    with f3:
                        if st.button("Next ➡️", key="fc_next", disabled=fc_pos >= len(order) - 1, use_container_width=True):
                            st.session_state.ai_fc_idx = min(len(order) - 1, fc_pos + 1)
                            st.session_state.ai_fc_flipped = False
                            st.rerun()
                    with f4:
                        if st.button("🔀 Shuffle", key="fc_shuffle", use_container_width=True):
                            import random as _rnd
                            _rnd.shuffle(order)
                            st.session_state.ai_fc_order = order
                            st.session_state.ai_fc_idx = 0
                            st.session_state.ai_fc_flipped = False
                            st.rerun()
                    with f5:
                        if st.button("✅ Learned", key="fc_learned", use_container_width=True):
                            avl.set_flashcard_status(user_em, meta["video_id"], real_idx, "Learned")
                            if avl.claim_xp_once(user_em, f"fc_{meta['video_id']}_{real_idx}", 5):
                                _evaluate_achievements("lesson", f"Mastered Flashcard", 5)
                            st.rerun()
                    with f6:
                        if st.button("🔁 Revise", key="fc_revise", use_container_width=True):
                            avl.set_flashcard_status(user_em, meta["video_id"], real_idx, "Needs Revision")
                            st.rerun()

            with t_tr:
                tx_q = st.text_input("Search transcript", key="ai_tx_search", placeholder="Search keywords...")
                for idx_s, seg in enumerate(segs):
                    if tx_q.strip() and tx_q.strip().lower() not in seg["text"].lower():
                        continue
                    ts_lbl = avl.format_timestamp(seg["start"])
                    c_ts, c_tx = st.columns([0.8, 5])
                    with c_ts:
                        if st.button(ts_lbl, key=f"tx_jump_{idx_s}", use_container_width=True):
                            st.session_state.ai_learn_start_sec = int(seg["start"])
                            st.rerun()
                    with c_tx:
                        st.write(seg["text"])

    elif cur_vl_tab == "My Saved Notes":
        saved_notes = avl.list_user_notes(user_em)
        ns_c1, ns_c2 = st.columns([2.4, 1.2])
        with ns_c1:
            note_q = st.text_input("Search saved notes", key="sn_search_box", placeholder="🔍 Search by title or content...")
        with ns_c2:
            note_sort = st.selectbox("Sort by", ["Recently Modified", "Recently Created", "Title A-Z"], key="sn_sort_sel")

        if note_q.strip():
            ql = note_q.strip().lower()
            saved_notes = [n for n in saved_notes if ql in n["title"].lower() or ql in n["content"].lower()]
        if note_sort == "Recently Created":
            saved_notes = sorted(saved_notes, key=lambda n: n.get("created_at", n["updated_at"]), reverse=True)
        elif note_sort == "Title A-Z":
            saved_notes = sorted(saved_notes, key=lambda n: n["title"].lower())

        if not saved_notes:
            st.info("No saved notes found. Generate notes from a video or transcript and click **Save Notes**.")
        else:
            for sn in saved_notes:
                c_at = time.strftime("%Y-%m-%d %H:%M", time.localtime(sn.get("created_at") or sn["updated_at"]))
                u_at = time.strftime("%Y-%m-%d %H:%M", time.localtime(sn["updated_at"]))
                with st.expander(f"📝 {sn['title']} · Modified {u_at}"):
                    st.caption(f"Source ID: `{sn['video_id']}` · Created: {c_at} · Last modified: {u_at}")
                    new_t = st.text_input("Note Title", value=sn["title"], key=f"sn_title_{sn['id']}")
                    new_c = st.text_area("Note Content (Markdown)", value=sn["content"], height=200, key=f"sn_body_{sn['id']}")
                    a1, a2, a3, a4, a5 = st.columns(5)
                    with a1:
                        if st.button("💾 Save", key=f"sn_save_{sn['id']}", type="primary", use_container_width=True):
                            avl.update_user_note(user_em, sn["id"], new_t.strip() or sn["title"], new_c)
                            st.success("Note updated!")
                            st.rerun()
                    with a2:
                        _copy_to_clipboard_btn(new_c, "📋 Copy", f"sn_{sn['id']}")
                    with a3:
                        st.download_button(
                            "⬇️ PDF",
                            avl.build_simple_pdf(new_t, new_c),
                            file_name=f"notes_{sn['id']}.pdf",
                            mime="application/pdf",
                            key=f"dl_sn_{sn['id']}",
                            use_container_width=True,
                        )
                    with a4:
                        st.download_button(
                            "⬇️ .md",
                            new_c,
                            file_name=f"notes_{sn['id']}.md",
                            mime="text/markdown",
                            key=f"dl_sn_md_{sn['id']}",
                            use_container_width=True,
                        )
                    with a5:
                        confirm_del = st.checkbox("Confirm", key=f"sn_del_chk_{sn['id']}")
                        if st.button("🗑️ Delete", key=f"sn_del_{sn['id']}", disabled=not confirm_del, use_container_width=True):
                            avl.delete_user_note(user_em, sn["id"])
                            st.toast("Note deleted.")
                            st.rerun()

    elif cur_vl_tab == "My Quizzes":
        quizzes = avl.list_user_quizzes(user_em)
        qc_s1, qc_s2 = st.columns([2.4, 1.2])
        with qc_s1:
            qz_search = st.text_input("Search quizzes", key="mq_search", placeholder="🔍 Search quiz or video title...")
        with qc_s2:
            qz_filter = st.selectbox("Filter", ["All", "In Progress", "Completed"], key="mq_filter")

        active_qid = st.session_state.get("mq_open_quiz_id")
        if active_qid:
            chosen = next((q for q in quizzes if q["id"] == active_qid), None)
            if chosen:
                if st.button("⬅️ Back to All Quizzes", key="mq_back_btn"):
                    st.session_state.mq_open_quiz_id = None
                    st.rerun()
                q_list = json.loads(chosen["questions_json"])
                att = avl.get_latest_quiz_attempt(user_em, chosen["id"])
                if st.session_state.get("mq_review_mode") and att and att["status"] == "completed":
                    st.success(f"Score: **{att['score']} / {att['total']} ({att['percentage']}%)**")
                    ans_d = json.loads(att["answers_json"])
                    for qi, qo in enumerate(q_list):
                        opts = qo.get("options", [])
                        ci = int(qo.get("answer_index", 0))
                        ui = ans_d.get(str(qi), -1) if isinstance(ans_d, dict) else -1
                        if ui == ci:
                            st.markdown(f"✅ **Q{qi+1}:** {opts[ci] if ci < len(opts) else ''} — _{qo.get('explanation', '')}_")
                        else:
                            st.error(f"❌ **Q{qi+1}:** Correct: **{opts[ci] if ci < len(opts) else ''}**. {qo.get('explanation', '')}")
                    if st.button("🔄 Retake Quiz", key="mq_retake_now", type="primary"):
                        st.session_state.mq_review_mode = False
                        st.session_state.mq_ans_map = {}
                        st.session_state.mq_q_idx = 0
                        st.rerun()
                else:
                    ans_d = st.session_state.setdefault("mq_ans_map", json.loads(att["answers_json"]) if att and att["status"] == "in_progress" else {})
                    qi = min(st.session_state.get("mq_q_idx", att["current_idx"] if att and att["status"] == "in_progress" else 0), max(0, len(q_list) - 1))
                    st.markdown(f"### {chosen['title']}")
                    st.progress((qi + 1) / max(1, len(q_list)), text=f"Question {qi + 1} of {len(q_list)}")
                    qo = q_list[qi]
                    opts = qo.get("options", [])
                    prev_i = ans_d.get(str(qi))
                    pick = st.radio(qo.get("question", ""), opts, index=prev_i if isinstance(prev_i, int) and 0 <= prev_i < len(opts) else None, key=f"mq_rad_{chosen['id']}_{qi}")
                    if pick in opts:
                        ans_d[str(qi)] = opts.index(pick)
                        avl.save_quiz_attempt(user_em, chosen["id"], chosen["video_id"], ans_d, qi, 0, len(q_list), "in_progress")
                    b1, b2, b3 = st.columns(3)
                    with b1:
                        if st.button("⬅️ Prev", key="mq_prev", disabled=qi == 0, use_container_width=True):
                            st.session_state.mq_q_idx = max(0, qi - 1)
                            st.rerun()
                    with b2:
                        if st.button("Next ➡️", key="mq_next", disabled=qi >= len(q_list) - 1, use_container_width=True):
                            st.session_state.mq_q_idx = min(len(q_list) - 1, qi + 1)
                            st.rerun()
                    with b3:
                        if st.button("✅ Submit Quiz", key="mq_submit", type="primary", use_container_width=True):
                            score = sum(1 for i, qx in enumerate(q_list) if ans_d.get(str(i), -1) == int(qx.get("answer_index", 0)))
                            avl.save_quiz_attempt(user_em, chosen["id"], chosen["video_id"], ans_d, qi, score, len(q_list), "completed")
                            if avl.claim_xp_once(user_em, f"quiz_id_{chosen['id']}", max(15, score * 25)):
                                _evaluate_achievements("quiz", chosen["title"][:35], max(15, score * 25))
                            st.session_state.mq_review_mode = True
                            st.balloons()
                            st.rerun()
            else:
                st.session_state.mq_open_quiz_id = None
                st.rerun()
        else:
            if qz_search.strip():
                ql = qz_search.strip().lower()
                quizzes = [q for q in quizzes if ql in q["title"].lower() or ql in q["source_title"].lower()]
            if not quizzes:
                st.info("No saved quizzes yet. Process a video or transcript to generate an AI Quiz!")
            else:
                for qz in quizzes:
                    q_list = json.loads(qz["questions_json"])
                    att = avl.get_latest_quiz_attempt(user_em, qz["id"])
                    status_lbl = "Not Started"
                    if att:
                        status_lbl = f"Completed · {att['score']}/{att['total']} ({att['percentage']}%)" if att["status"] == "completed" else "In Progress"
                    if qz_filter == "In Progress" and (not att or att["status"] != "in_progress"):
                        continue
                    if qz_filter == "Completed" and (not att or att["status"] != "completed"):
                        continue
                    with st.container(border=True):
                        c1, c2, c3, c4 = st.columns([2.6, 1, 1, 1])
                        with c1:
                            st.markdown(f"**🧪 {qz['title']}**")
                            st.caption(f"Source: {qz['source_title']} · {len(q_list)} questions · {status_lbl} · {time.strftime('%Y-%m-%d', time.localtime(qz['created_at']))}")
                        with c2:
                            btn_txt = "▶️ Resume" if att and att["status"] == "in_progress" else ("🔄 Retake" if att else "▶️ Start")
                            if st.button(btn_txt, key=f"mq_go_{qz['id']}", type="primary", use_container_width=True):
                                st.session_state.mq_open_quiz_id = qz["id"]
                                st.session_state.mq_review_mode = False
                                st.session_state.mq_ans_map = json.loads(att["answers_json"]) if att and att["status"] == "in_progress" else {}
                                st.session_state.mq_q_idx = att["current_idx"] if att and att["status"] == "in_progress" else 0
                                st.rerun()
                        with c3:
                            if att and att["status"] == "completed":
                                if st.button("📊 Review", key=f"mq_rev_{qz['id']}", use_container_width=True):
                                    st.session_state.mq_open_quiz_id = qz["id"]
                                    st.session_state.mq_review_mode = True
                                    st.rerun()
                        with c4:
                            if st.button("🗑️ Delete", key=f"mq_del_{qz['id']}", use_container_width=True):
                                avl.delete_quiz(user_em, qz["id"])
                                st.toast("Quiz deleted.")
                                st.rerun()

    elif cur_vl_tab == "My Flashcards":
        decks = avl.list_flashcard_collections(user_em)
        fc_search = st.text_input("Search flashcard collections", key="mfc_search", placeholder="🔍 Search by video or topic...")
        if fc_search.strip():
            fl = fc_search.strip().lower()
            decks = [d for d in decks if fl in d["title"].lower()]

        active_vid = st.session_state.get("mfc_open_vid")
        if active_vid:
            deck = next((d for d in decks if d["video_id"] == active_vid), None)
            if deck:
                if st.button("⬅️ Back to All Collections", key="mfc_back"):
                    st.session_state.mfc_open_vid = None
                    st.rerun()
                cards = json.loads(deck["cards_json"])
                order = st.session_state.get("mfc_order") or list(range(len(cards)))
                if len(order) != len(cards):
                    order = list(range(len(cards)))
                    st.session_state.mfc_order = order
                pos = min(st.session_state.get("mfc_idx", 0), max(0, len(order) - 1))
                real_i = order[pos]
                states = avl.get_flashcard_states(user_em, deck["video_id"])
                learned_n = sum(1 for v in states.values() if v == "Learned")
                st.markdown(f"### 🗂️ {deck['title']}")
                st.progress(learned_n / max(1, len(cards)), text=f"Card {pos + 1} of {len(cards)} · Learned: {learned_n}/{len(cards)} · Status: {states.get(real_i, 'Unmarked')}")
                flipped = st.session_state.get("mfc_flipped", False)
                card = cards[real_i]
                st.markdown(
                    f'<div class="edu-card" style="text-align:center;padding:2rem;border:2px solid {"#22D3EE" if flipped else "#FBBF24"};">'
                    f'<div style="font-size:0.78rem;opacity:0.75;text-transform:uppercase;">{"Answer" if flipped else "Question"}</div>'
                    f'<div style="font-size:1.2rem;font-weight:700;margin-top:0.6rem;">{html_lib.escape(card["answer"] if flipped else card["question"])}</div>'
                    f'</div>',
                    unsafe_allow_html=True,
                )
                b1, b2, b3, b4, b5, b6 = st.columns(6)
                with b1:
                    if st.button("⬅️ Prev", key="mfc_prev", disabled=pos == 0, use_container_width=True):
                        st.session_state.mfc_idx = max(0, pos - 1)
                        st.session_state.mfc_flipped = False
                        st.rerun()
                with b2:
                    if st.button("🔄 Flip", key="mfc_flip", type="primary", use_container_width=True):
                        st.session_state.mfc_flipped = not flipped
                        st.rerun()
                with b3:
                    if st.button("Next ➡️", key="mfc_next", disabled=pos >= len(order) - 1, use_container_width=True):
                        st.session_state.mfc_idx = min(len(order) - 1, pos + 1)
                        st.session_state.mfc_flipped = False
                        st.rerun()
                with b4:
                    if st.button("🔀 Shuffle", key="mfc_shuf", use_container_width=True):
                        import random as _rnd
                        _rnd.shuffle(order)
                        st.session_state.mfc_order = order
                        st.session_state.mfc_idx = 0
                        st.session_state.mfc_flipped = False
                        st.rerun()
                with b5:
                    if st.button("✅ Learned", key="mfc_learn", use_container_width=True):
                        avl.set_flashcard_status(user_em, deck["video_id"], real_i, "Learned")
                        st.rerun()
                with b6:
                    if st.button("🔁 Revise", key="mfc_rev", use_container_width=True):
                        avl.set_flashcard_status(user_em, deck["video_id"], real_i, "Needs Revision")
                        st.rerun()
            else:
                st.session_state.mfc_open_vid = None
                st.rerun()
        elif not decks:
            st.info("No flashcard collections yet. Process a video or transcript to build your first deck!")
        else:
            for dk in decks:
                cards = json.loads(dk["cards_json"])
                states = avl.get_flashcard_states(user_em, dk["video_id"])
                learned_n = sum(1 for v in states.values() if v == "Learned")
                with st.container(border=True):
                    c1, c2, c3 = st.columns([3, 1, 1])
                    with c1:
                        st.markdown(f"**🗂️ {dk['title']}**")
                        st.caption(f"{len(cards)} cards · {learned_n}/{len(cards)} Learned · Created {time.strftime('%Y-%m-%d', time.localtime(dk['created_at']))}")
                    with c2:
                        if st.button("📂 Open Deck", key=f"mfc_open_{dk['video_id']}", type="primary", use_container_width=True):
                            st.session_state.mfc_open_vid = dk["video_id"]
                            st.session_state.mfc_idx = 0
                            st.session_state.mfc_flipped = False
                            st.session_state.mfc_order = list(range(len(cards)))
                            st.rerun()
                    with c3:
                        if st.button("🗑️ Delete", key=f"mfc_del_{dk['video_id']}", use_container_width=True):
                            avl.delete_flashcard_collection(user_em, dk["video_id"])
                            st.toast("Collection deleted.")
                            st.rerun()

    elif cur_vl_tab == "Learning History":
        hist_rows = avl.list_video_history(user_em)
        lh1, lh2 = st.columns([2.4, 1.2])
        with lh1:
            lh_q = st.text_input("Search learning history", key="lh_search", placeholder="🔍 Search by video title or channel...")
        with lh2:
            plats = ["All"] + sorted({r.get("platform", "Web") for r in hist_rows if r.get("platform")})
            lh_plat = st.selectbox("Platform", plats, key="lh_plat")

        if lh_q.strip():
            ql = lh_q.strip().lower()
            hist_rows = [r for r in hist_rows if ql in r["title"].lower() or ql in r["channel"].lower()]
        if lh_plat != "All":
            hist_rows = [r for r in hist_rows if r.get("platform", "Web") == lh_plat]

        if not hist_rows:
            st.info("No videos yet. Paste your first link!")
        else:
            for hr in hist_rows:
                with st.container(border=True):
                    c_th, c_hi, c_hb, c_hd = st.columns([0.8, 2.7, 1, 0.9])
                    with c_th:
                        if hr.get("thumbnail"):
                            st.image(hr["thumbnail"], width=110)
                    with c_hi:
                        st.markdown(f"🎬 **{hr['title']}**")
                        st.caption(f"{hr.get('platform', 'Web')} · {hr['channel']} · {time.strftime('%Y-%m-%d %H:%M', time.localtime(hr['created_at']))}")
                        st.caption("Available: ✨ Summary · 📝 Notes · 🧪 Quiz · 🗂️ Flashcards · 📜 Transcript")
                    with c_hb:
                        if st.button("📂 Reopen", key=f"open_hist_{hr['id']}", type="primary", use_container_width=True):
                            st.session_state.ai_learn_url = hr["url"]
                            st.session_state.ai_learn_meta = {
                                "video_id": hr["video_id"],
                                "url": hr["url"],
                                "title": hr["title"],
                                "channel": hr["channel"],
                                "thumbnail": hr["thumbnail"],
                                "platform": hr.get("platform", "Web"),
                                "source_type": hr.get("source_type", "webpage"),
                            }
                            st.session_state.ai_learn_segs = json.loads(hr["transcript_json"])
                            st.session_state.ai_learn_kit = json.loads(hr["study_kit_json"])
                            st.session_state.ai_notes_editor = st.session_state.ai_learn_kit.get("smart_notes", "")
                            st.session_state.ai_quiz_submitted = False
                            st.session_state.vl_active_tab = "AI Video Learning"
                            st.rerun()
                    with c_hd:
                        if st.button("🗑️ Delete", key=f"del_hist_{hr['id']}", use_container_width=True):
                            avl.delete_video_history(user_em, hr["id"])
                            st.toast("History entry deleted.")
                            st.rerun()

# --- 3. Study Notes ---
elif section == "Study Notes":
    search = st.text_input("Search notes", placeholder="Sliding Window, React, Asyncio...")
    filtered = [n for n in NOTES if search.lower() in n["title"].lower() or search.lower() in n["topic"].lower()]
    if not filtered:
        st.info("No matching notes found.")
    else:
        note = st.selectbox("Choose Study Note", filtered, format_func=lambda n: f"[{n['topic']}] {n['title']}")
        st.markdown(f"### {note['title']}")
        st.caption(f"Topic: {note['topic']} · Difficulty: {note['difficulty']}")
        st.write(note["summary"])
        st.markdown("**Important Concepts:**")
        for c in note["concepts"]:
            st.markdown(f"- {c}")
        st.code(note["code"], language=note["lang"])

        b1, b2 = st.columns(2)
        with b1:
            saved = note["id"] in st.session_state.bookmarked_notes
            if st.button("🔖 Remove Bookmark" if saved else "🔖 Save Bookmark", use_container_width=True):
                if saved:
                    st.session_state.bookmarked_notes.remove(note["id"])
                else:
                    st.session_state.bookmarked_notes.append(note["id"])
                st.rerun()
        with b2:
            md_content = f"# {note['title']}\n\n{note['summary']}\n\n```{note['lang']}\n{note['code']}\n```"
            st.download_button("⬇️ Download Notes (.md)", md_content, file_name=f"{note['id']}.md", use_container_width=True)

# --- 4. Practice Arena ---
elif section == "Practice Arena":
    st.markdown("#### Coding Challenge: Two Sum Index Finder (+75 XP)")
    st.write("Write a Python function `two_sum(nums, target)` returning indices of the two numbers adding up to `target`.")
    code = st.text_area(
        "Editor",
        value="def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []",
        height=180,
    )
    if st.button("Run & Submit Tests"):
        try:
            ns = {}
            exec(code, ns)
            if ns["two_sum"]([2, 7, 11, 15], 9) == [0, 1]:
                st.session_state.challenges_solved += 1
                _evaluate_achievements("challenge", "Solved Practice Arena: Two Sum", 75)
                st.success("All test cases passed! +75 XP awarded.")
            else:
                st.error("Test failed for input [2, 7, 11, 15], target=9.")
        except Exception as exc:
            st.error(f"Error: {exc}")

# --- 5. QuizVerse ---
elif section == "QuizVerse":
    st.markdown("#### Timed Topic Quiz: Async JavaScript & Event Loop")
    q1 = st.radio(
        "1. Which queue has higher priority after the call stack empties?",
        ["Macrotask queue (setTimeout)", "Microtask queue (Promise.then)", "Animation frame queue"],
    )
    q2 = st.radio("2. What does an async function always return?", ["Raw value", "A Promise", "Generator"])
    if st.button("Submit Quiz (+150 XP)"):
        score = int(q1 == "Microtask queue (Promise.then)") + int(q2 == "A Promise")
        xp_earned = score * 75
        st.session_state.quiz_history.insert(0, {"title": "Async JavaScript", "score": f"{score}/2", "xp": xp_earned, "date": "Today"})
        _evaluate_achievements("quiz", f"Completed QuizVerse ({score}/2)", xp_earned)
        st.success(f"Scored {score}/2! Earned +{xp_earned} XP.")

    st.markdown("#### Quiz History")
    st.table(st.session_state.quiz_history)

# --- 6. Game Arena ---
elif section == "Game Arena":
    st.markdown("#### Output Predictor Mini-Game")
    st.code("const arr = [1, 2, 3];\nconsole.log(arr.map(x => x * 2).filter(x => x > 2).length);", language="javascript")
    guess = st.radio("What is the console output?", ["1", "2", "3", "Undefined"], horizontal=True)
    if st.button("Check Answer (+80 XP)"):
        if guess == "2":
            st.session_state.challenges_solved += 1
            st.session_state.skill_coins += 15
            _evaluate_achievements("challenge", "Solved Game Arena: Output Predictor", 80)
            st.success("Correct! +80 XP and +15 Skill Coins earned.")
        else:
            st.warning("Try again — trace `.map` then `.filter(x > 2)`.")

# --- 7. Skill Exchange ---
elif section == "Skill Exchange":
    c1, c2 = st.columns(2)
    with c1:
        st.write("**Skills I Can Teach:**", ", ".join(st.session_state.teach_skills))
        new_t = st.text_input("Add teach skill")
        if st.button("Add Teach Skill") and new_t.strip():
            st.session_state.teach_skills.append(new_t.strip())
            st.rerun()
    with c2:
        st.write("**Skills I Want to Learn:**", ", ".join(st.session_state.learn_skills))
        new_l = st.text_input("Add learn skill")
        if st.button("Add Learn Skill") and new_l.strip():
            st.session_state.learn_skills.append(new_l.strip())
            st.rerun()

    st.markdown("#### Complementary Peer Matches")
    for peer in PEERS:
        if peer["id"] in st.session_state.blocked_peers:
            continue
        with st.container(border=True):
            st.markdown(f"**{peer['name']}** — {peer['title']} (⭐ {peer['rating']})")
            st.write(f"Teaches: `{', '.join(peer['teach'])}` · Wants to learn: `{', '.join(peer['learn'])}`")
            b_req, b_blk = st.columns([2, 1])
            with b_req:
                if st.button(f"Request 1-on-1 Swap with {peer['name']}", key=f"req_{peer['id']}"):
                    my_skill = st.session_state.teach_skills[0] if st.session_state.teach_skills else "Coding"
                    st.session_state.skill_requests.insert(0, {"peer": peer["name"], "swap": f"{my_skill} ↔ {peer['teach'][0]}", "status": "Pending"})
                    _evaluate_achievements()
                    st.success(f"Request sent to {peer['name']}!")
            with b_blk:
                if st.button("Report / Block", key=f"blk_{peer['id']}"):
                    st.session_state.blocked_peers.append(peer["id"])
                    st.rerun()

# --- 8. AI Tutor ---
elif section == "AI Tutor":
    for msg in st.session_state.ai_messages:
        with st.chat_message(msg["role"]):
            st.write(msg["text"])
    if prompt := st.chat_input("Ask Nova anything about your courses, code, or concepts..."):
        st.session_state.ai_messages.append({"role": "user", "text": prompt})
        reply = (
            f"Great question! Based on your **{', '.join(st.session_state.learn_skills)}** goals: "
            f"break `{prompt}` into inputs, state transitions, and outputs, then test yourself in QuizVerse."
        )
        st.session_state.ai_messages.append({"role": "assistant", "text": reply})
        st.rerun()

# --- 9. Community ---
elif section == "Community":
    # Hide faint background icons & enforce high-contrast dark bold text on Community primary buttons
    st.markdown(
        """
        <style>
        .study-bg-layer { display: none !important; }
        .comm-top-badge {
            display: inline-flex; align-items: center; gap: 4px;
            padding: 2px 9px; border-radius: 999px; font-size: 0.72rem; font-weight: 700;
            background: rgba(251, 191, 36, 0.18); color: #FDE68A; border: 1px solid rgba(251, 191, 36, 0.45);
        }
        .comm-tag {
            display: inline-block; padding: 2px 10px; border-radius: 999px;
            font-size: 0.74rem; font-weight: 700;
        }
        .comm-avatar {
            width: 34px; height: 34px; border-radius: 999px; display: inline-flex;
            align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem;
            color: #0B1020; background: linear-gradient(135deg, #9B7BFF, #5AD8EC); flex-shrink: 0;
        }
        div[data-testid="stExpander"] button[kind="primary"],
        div[data-testid="stExpander"] button[data-testid="stBaseButton-primary"],
        .comm-publish-wrap button {
            background: linear-gradient(135deg, #9B7BFF 0%, #5AD8EC 100%) !important;
            color: #0B1020 !important;
            font-weight: 800 !important;
            border: none !important;
        }
        div[data-testid="stExpander"] button[kind="primary"] *,
        div[data-testid="stExpander"] button[data-testid="stBaseButton-primary"] * {
            color: #0B1020 !important;
            font-weight: 800 !important;
        }
        @keyframes heart-pop {
            0% { transform: scale(1); }
            50% { transform: scale(1.22); }
            100% { transform: scale(1); }
        }
        .comm-liked button { animation: heart-pop 0.28s ease; border-color: #F17BC4 !important; color: #F4F6FF !important; }
        @media (prefers-reduced-motion: reduce) {
            .comm-liked button { animation: none !important; }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    if "comm_filter" not in st.session_state:
        st.session_state.comm_filter = "Latest"
    if "comm_tag_filter" not in st.session_state:
        st.session_state.comm_tag_filter = "All"
    if "comm_draft_title" not in st.session_state:
        st.session_state.comm_draft_title = ""

    def _rel_time(ts_val) -> str:
        if not ts_val:
            return "Earlier"
        diff = max(0, int(time.time() - float(ts_val)))
        if diff < 60:
            return "Just now"
        if diff < 3600:
            return f"{diff // 60}m ago"
        if diff < 86400:
            return f"{diff // 3600}h ago"
        return f"{diff // 86400}d ago"

    # Collapsed Composer: expands on click
    with st.expander("💬 Start a discussion (+25 XP)", expanded=False):
        p_title = st.text_input(
            "Discussion Title",
            key="comm_title_input",
            max_chars=120,
            placeholder="Share a study tip, question, or project idea...",
        )
        st.caption(f"{len(p_title)}/120 characters")
        c_tag, c_pub = st.columns([1.2, 1])
        with c_tag:
            p_tag = st.selectbox(
                "Tag",
                ["General", "UI/UX", "DSA", "Project Collab", "AI/ML"],
                label_visibility="collapsed",
            )
        with c_pub:
            can_publish = bool(p_title.strip())
            if st.button(
                "Publish (+25 XP)",
                type="primary",
                use_container_width=True,
                disabled=not can_publish,
            ):
                new_post = {
                    "id": f"p_{int(time.time() * 1000)}",
                    "author": st.session_state.user_name,
                    "tag": p_tag,
                    "title": p_title.strip(),
                    "likes": 0,
                    "created_at": time.time(),
                    "liked_by_me": False,
                }
                st.session_state.community_posts.insert(0, new_post)
                _evaluate_achievements("community", f"Published discussion: {p_title.strip()}", 25)
                st.toast("🎉 +25 XP earned! Discussion published.")
                st.rerun()

    # Finding Posts: Filter Tabs + Search + Tag Chips
    f_cols = st.columns([1, 1, 1, 2])
    for i, tab_name in enumerate(["Latest", "Popular", "My Posts"]):
        with f_cols[i]:
            if st.button(
                tab_name,
                key=f"comm_tab_{tab_name}",
                type="primary" if st.session_state.comm_filter == tab_name else "secondary",
                use_container_width=True,
            ):
                st.session_state.comm_filter = tab_name
                st.rerun()
    with f_cols[3]:
        comm_search = st.text_input("Search posts", placeholder="🔍 Search discussions...", label_visibility="collapsed")

    all_tags = ["All", "General", "UI/UX", "DSA", "Project Collab", "AI/ML"]
    for p in st.session_state.community_posts:
        if p.get("tag") and p["tag"] not in all_tags:
            all_tags.append(p["tag"])
    tag_cols = st.columns(len(all_tags))
    for idx_t, t_name in enumerate(all_tags):
        with tag_cols[idx_t]:
            if st.button(
                t_name,
                key=f"comm_chip_{t_name}",
                type="primary" if st.session_state.comm_tag_filter == t_name else "secondary",
                use_container_width=True,
            ):
                st.session_state.comm_tag_filter = t_name
                st.rerun()

    # Filter & Sort Posts
    posts_all = st.session_state.community_posts
    top_post_id = None
    if posts_all:
        top_p = max(posts_all, key=lambda x: x.get("likes", 0))
        if top_p.get("likes", 0) > 0:
            top_post_id = top_p.get("id") or top_p.get("title")

    filtered = list(posts_all)
    if st.session_state.comm_filter == "My Posts":
        filtered = [p for p in filtered if p.get("author") == st.session_state.user_name]
    elif st.session_state.comm_filter == "Popular":
        filtered = sorted(filtered, key=lambda x: x.get("likes", 0), reverse=True)
    else:
        filtered = sorted(filtered, key=lambda x: x.get("created_at", 0), reverse=True)

    if st.session_state.comm_tag_filter != "All":
        filtered = [p for p in filtered if p.get("tag") == st.session_state.comm_tag_filter]
    if comm_search.strip():
        q = comm_search.strip().lower()
        filtered = [p for p in filtered if q in p.get("title", "").lower() or q in p.get("author", "").lower()]

    tag_styles = {
        "General": ("rgba(155,123,255,0.18)", "#C4B5FD"),
        "UI/UX": ("rgba(241,123,196,0.18)", "#F9A8D4"),
        "DSA": ("rgba(90,216,236,0.18)", "#67E8F9"),
        "Project Collab": ("rgba(94,230,168,0.18)", "#6EE7B7"),
        "AI/ML": ("rgba(251,191,36,0.18)", "#FDE68A"),
    }

    if not filtered:
        st.info("No posts yet. Start the first one.")
    else:
        for idx, post in enumerate(filtered):
            author_name = post.get("author", "Student")
            initials = "".join(w[0].upper() for w in author_name.split()[:2]) or "S"
            t_bg, t_fg = tag_styles.get(post.get("tag", "General"), ("rgba(155,123,255,0.18)", "#C4B5FD"))
            is_top = (post.get("id") or post.get("title")) == top_post_id
            top_badge = '<span class="comm-top-badge">🏆 Top this week</span>' if is_top else ""
            liked_now = bool(post.get("liked_by_me", False))

            c_card, c_like = st.columns([5.2, 1])
            with c_card:
                st.markdown(
                    f"""
                    <div style="display:flex;align-items:center;gap:0.75rem;padding:0.65rem 0.9rem;border-radius:14px;background:rgba(16,22,41,0.88);border:1px solid rgba(155,123,255,0.22);">
                        <span class="comm-avatar">{initials}</span>
                        <div style="min-width:0;flex:1;">
                            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                                <span style="font-weight:700;font-size:0.96rem;color:#F4F6FF;">{post['title']}</span>
                                <span class="comm-tag" style="background:{t_bg};color:{t_fg};">{post.get('tag', 'General')}</span>
                                {top_badge}
                            </div>
                            <div style="font-size:0.8rem;color:#E2E8F0;margin-top:2px;">
                                <strong style="color:#F4F6FF;">{author_name}</strong> · <span style="color:#AAB6C8;">{_rel_time(post.get('created_at'))}</span>
                            </div>
                        </div>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )
            with c_like:
                heart = "❤️" if liked_now else "🤍"
                if st.button(f"{heart} {post.get('likes', 0)}", key=f"like_{post.get('id', idx)}_{idx}", use_container_width=True):
                    if liked_now:
                        post["likes"] = max(0, post.get("likes", 0) - 1)
                        post["liked_by_me"] = False
                    else:
                        post["likes"] = post.get("likes", 0) + 1
                        post["liked_by_me"] = True
                    st.rerun()

# --- 10. Achievements ---
elif section == "Achievements":
    _evaluate_achievements()
    dash = ach.get_dashboard_data(st.session_state.user_email, st.session_state.xp)
    lvl = dash["level_info"]
    items = dash["achievements"]
    txs = dash["transactions"]
    anims_on = st.session_state.edu_settings.get("animations", True)

    unlocked_items = [a for a in items if a["status"] == "Unlocked"]
    in_prog_items = [a for a in items if a["status"] == "In Progress"]
    bonus_total = sum(a["xp_reward"] for a in unlocked_items)

    # Current live metrics for Missions
    perfect_cnt = sum(1 for q in st.session_state.quiz_history if str(q.get("score", "")).split("/")[0] == str(q.get("score", "")).split("/")[-1])
    posts_cnt = sum(1 for p in st.session_state.community_posts if p.get("author") == st.session_state.user_name)
    live_metrics = {
        "lessons_completed": len(st.session_state.completed_lessons),
        "quizzes_completed": len(st.session_state.quiz_history),
        "challenges_solved": st.session_state.challenges_solved,
        "community_posts": posts_cnt,
        "perfect_quizzes": perfect_cnt,
    }
    missions = ach.get_missions_status(st.session_state.user_email, live_metrics)
    unclaimed_ready = sum(1 for m in missions if m["completed"] and not m["claimed"])
    incomplete_missions = sum(1 for m in missions if not m["completed"])

    # 1. Personalized Dynamic Encouragement
    if lvl["total_xp"] == 0:
        encourage_msg = "Your next adventure starts with one lesson! Complete a video lesson or QuizVerse battle to earn your first XP."
    elif unclaimed_ready > 0:
        encourage_msg = f"You have {unclaimed_ready} completed mission reward(s) ready to claim below!"
    elif lvl["xp_to_next"] > 0 and lvl["xp_to_next"] <= 250:
        encourage_msg = f"You're only {lvl['xp_to_next']:,} XP away from Level {lvl['level'] + 1}!"
    elif st.session_state.streak >= 3:
        encourage_msg = f"Amazing! You've maintained your learning streak for {st.session_state.streak} days!"
    else:
        encourage_msg = f"You've collected {len(unlocked_items)} achievements. {incomplete_missions} missions are waiting for today's treasure!"

    st.info(f"✨ {encourage_msg}")

    # 2. Student Learning Journey (10-Stage Adventure Panel)
    next_lvl_row = next((l for l in ach.LEVELS if l[0] == lvl["level"] + 1), None)
    next_reward_preview = (
        f"Next Reward: Level {next_lvl_row[0]} · {next_lvl_row[1]} Badge & +100 Skill Coins"
        if next_lvl_row
        else "Max Level Reached: Eduverse Legend!"
    )
    milestones_html = "".join(
        f'<div style="text-align:center;flex:1;min-width:52px;">'
        f'<div style="font-size:1.1rem;">{"🏆" if lvl["level"] > l[0] else ("⭐" if lvl["level"] == l[0] else "○")}</div>'
        f'<div style="font-size:0.68rem;color:{"#56D9EE" if lvl["level"] >= l[0] else "rgba(244,246,255,0.45)"};font-weight:700;">Lv.{l[0]}</div>'
        f'</div>'
        for l in ach.LEVELS
    )
    st.markdown(
        f"""
        <div class="edu-card">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
                <div style="display:flex;align-items:center;gap:1rem;">
                    {av.render_avatar_svg(st.session_state.edu_settings.get("avatar_config"), size=78)}
                    <div>
                        <span class="edu-badge">Level {lvl['level']} of 10 · {lvl['title']}</span>
                        <h2 style="margin:0.35rem 0 0 0;">Student Learning Journey</h2>
                        <p style="color:rgba(244,246,255,0.75);margin:0.2rem 0 0 0;font-size:0.88rem;">
                            Total XP: <strong style="color:#56D9EE;">{lvl['total_xp']:,} XP</strong> ·
                            Remaining: <strong style="color:#9B7BFF;">{lvl['xp_to_next']:,} XP</strong> ·
                            <span style="color:#FBBF24;">{next_reward_preview}</span>
                        </p>
                    </div>
                </div>
                <span style="font-size:1.5rem;font-weight:800;color:#56D9EE;">{lvl['progress_pct']}%</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:0.25rem;overflow-x:auto;margin-top:1rem;padding-top:0.75rem;border-top:1px solid rgba(255,255,255,0.08);">
                {milestones_html}
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.progress(lvl["progress_pct"] / 100)

    # 3. Reward Statistics & Learning Streak System
    next_streak_target = next((t for t in (3, 7, 14, 30) if st.session_state.streak < t), 30)
    s1, s2, s3, s4 = st.columns(4)
    s1.metric("🏆 Unlocked", f"{len(unlocked_items)} / {len(items)}", f"{int((len(unlocked_items)/len(items))*100)}% collected")
    s2.metric("⏳ Active Goals", len(in_prog_items), "In Progress")
    s3.metric("⚡ Bonus XP", f"+{bonus_total:,}", "From achievements")
    s4.metric("🔥 Learning Streak", f"{st.session_state.streak} Days", f"Next milestone: {next_streak_target}d")

    # 4. Daily & Weekly Missions Board
    st.markdown("#### 🎯 Daily & Weekly Missions")
    m_cols = st.columns(len(missions))
    for col, m in zip(m_cols, missions):
        with col:
            with st.container(border=True):
                st.markdown(f"**{m['icon']} {m['title']}**")
                st.caption(f"{m['scope']} · +{m['xp']} XP")
                st.write(f"Progress: `{m['current']} / {m['target']}`")
                st.progress(min(1.0, m["current"] / max(1, m["target"])))
                if m["claimed"]:
                    st.success("Claimed ✓")
                elif m["completed"]:
                    if st.button("Claim XP", key=f"claim_{m['id']}", use_container_width=True):
                        gained = ach.claim_mission_reward(st.session_state.user_email, m["id"], live_metrics)
                        if gained > 0:
                            st.session_state.xp += gained
                            st.session_state.daily_xp += gained
                            ach.get_or_sync_leaderboard_stats(st.session_state.user_email, gained)
                            if anims_on:
                                st.balloons()
                            st.toast(f"🎁 Mission Claimed: +{gained} XP!")
                            st.rerun()
                else:
                    st.caption("Complete activity to unlock")

    # 5. Open Storybook Journey: Chapter I (Achievements) & Chapter II (XP Activity Chronicle)
    st.markdown(
        f"""
        <div class="edu-card" style="border-color:rgba(251,191,36,0.35);background:linear-gradient(135deg, rgba(16,22,41,0.92), rgba(22,18,45,0.88));">
            <div style="text-align:center;margin-bottom:0.85rem;">
                <span class="edu-badge" style="color:#FBBF24;border-color:rgba(251,191,36,0.45);background:rgba(251,191,36,0.12);">📖 THE EDUVERSE CHRONICLE</span>
                <h3 style="margin:0.45rem 0 0.15rem 0;">{st.session_state.user_name}'s Storybook Journey</h3>
                <p style="font-size:0.9rem;color:#AAB6C8;margin:0;">Every lesson, quiz, and challenge writes a new page in your learning legend.</p>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    r_col, tx_col = st.columns(2, gap="large")
    with r_col:
        st.markdown('<div class="edu-card" style="border-right:2px solid rgba(155,123,255,0.35);">', unsafe_allow_html=True)
        st.markdown("#### 📖 Chapter I · Badge Chronicles")
        if not unlocked_items:
            st.markdown(
                "<p style='color:#CBD5E1;font-style:italic;'>“Once upon a time in Eduverse, a new scholar opened their chronicle... "
                "Complete your first lesson or quiz to unlock your very first badge and begin Chapter I!”</p>",
                unsafe_allow_html=True,
            )
        else:
            for idx_a, a in enumerate(unlocked_items[:5], start=1):
                st.markdown(
                    f"<div style='border-left:2px solid #67E8F9;padding-left:0.75rem;margin-bottom:0.65rem;'>"
                    f"<span style='color:#FBBF24;font-size:0.82rem;font-weight:700;'>Page {idx_a}</span> · "
                    f"<strong style='color:#F8FAFC;'>{a['icon']} {a['name']}</strong> "
                    f"<span style='color:#67E8F9;'>(+{a['xp_reward']} XP)</span><br>"
                    f"<span style='color:#AAB6C8;font-size:0.88rem;'>{a['description']}</span>"
                    f"</div>",
                    unsafe_allow_html=True,
                )
        st.markdown("</div>", unsafe_allow_html=True)

    with tx_col:
        st.markdown('<div class="edu-card" style="border-left:2px solid rgba(103,232,249,0.35);">', unsafe_allow_html=True)
        st.markdown("#### 🪶 Chapter II · Trail of Progress")
        show_all_tx = st.toggle("View All Chronicle Pages", value=False, key="view_all_xp_tx")
        if not txs:
            st.markdown(
                "<p style='color:#CBD5E1;font-style:italic;'>“The ink is ready and the pages are blank. "
                "Solve a challenge, watch a lesson, or ace a quiz to record your first milestone!”</p>",
                unsafe_allow_html=True,
            )
        else:
            shown_txs = txs if show_all_tx else txs[:5]
            for tx in shown_txs:
                ts = str(tx["created_at"])[:16].replace("T", " ")
                st.markdown(
                    f"<div style='border-left:2px solid #A78BFA;padding-left:0.75rem;margin-bottom:0.6rem;'>"
                    f"<strong style='color:#F8FAFC;'>{tx['reason']}</strong> "
                    f"<span style='color:#67E8F9;font-weight:700;'>(+{tx['xp_amount']} XP)</span><br>"
                    f"<span style='color:#AAB6C8;font-size:0.85rem;'>🕒 {ts}</span>"
                    f"</div>",
                    unsafe_allow_html=True,
                )
        st.markdown("</div>", unsafe_allow_html=True)

    st.divider()
    st.markdown("#### 🏆 3D Gaming Leaderboards & DEFEAT THE CHAMPIONS")
    _render_leaderboards()

    st.divider()
    filter_meta = [
        ("All", f"✨ All ({len(items)})"),
        ("Common", f"⚪ Common ({sum(1 for a in items if a['rarity'] == 'Common')})"),
        ("Rare", f"💠 Rare ({sum(1 for a in items if a['rarity'] == 'Rare')})"),
        ("Epic", f"🟣 Epic ({sum(1 for a in items if a['rarity'] == 'Epic')})"),
        ("Legendary", f"👑 Legendary ({sum(1 for a in items if a['rarity'] == 'Legendary')})"),
        ("Unlocked", f"🏆 Unlocked ({len(unlocked_items)})"),
        ("In Progress", f"⏳ In Progress ({len(in_prog_items)})"),
        ("Locked", f"🔒 Locked ({sum(1 for a in items if a['status'] == 'Locked')})"),
    ]
    filter_keys = [k for k, _ in filter_meta]
    filter_labels = {k: lbl for k, lbl in filter_meta}
    ach_filter = st.pills(
        "Explore Achievements",
        filter_keys,
        default="All",
        format_func=lambda k: filter_labels[k],
    ) or "All"

    if ach_filter == "All":
        shown = items
    elif ach_filter in ("Unlocked", "In Progress", "Locked"):
        shown = [a for a in items if a["status"] == ach_filter]
    else:
        shown = [a for a in items if a["rarity"] == ach_filter]

    RARITY_COLORS = {
        "Common": "#94A3B8",
        "Rare": "#56D9EE",
        "Epic": "#9B7BFF",
        "Legendary": "#FBBF24",
    }

    cols = st.columns(3)
    for idx, a in enumerate(shown):
        r_color = RARITY_COLORS.get(a["rarity"], "#56D9EE")
        pct = min(100, int((a["current"] / max(1, a["target"])) * 100))
        is_un = a["status"] == "Unlocked"
        with cols[idx % 3]:
            st.markdown(
                f"""
                <div class="edu-card" style="border-color:{r_color if is_un else 'rgba(255,255,255,0.1)'};opacity:{'1' if is_un else '0.82'};">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:1.5rem;">{a['icon'] if is_un else '🔒'}</span>
                        <span class="edu-badge" style="color:{r_color};border-color:{r_color};">{a['rarity']}</span>
                    </div>
                    <h4 style="margin-top:0.6rem;margin-bottom:0.25rem;">{a['name']}</h4>
                    <p style="font-size:0.82rem;color:rgba(244,246,255,0.7);min-height:2.4rem;">{a['description']}</p>
                    <div style="background:#080B16;border-radius:999px;height:6px;overflow:hidden;margin:0.5rem 0;">
                        <div style="width:{pct}%;height:100%;background:linear-gradient(90deg,#9B7BFF,#56D9EE);"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
                        <span style="color:#56D9EE;font-weight:600;">+{a['xp_reward']} XP</span>
                        <span style="color:{r_color};font-weight:600;">{a['current']}/{a['target']} · {a['status']}</span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

# --- 10b. Learning Preferences ---
elif section == "Learning Preferences":
    cfg = st.session_state.edu_settings
    is_authed = bool(st.session_state.get("authenticated", False))
    pace_map = {"Relaxed": "Slow", "Intensive": "Fast"}
    saved_pace = pace_map.get(cfg.get("learning_pace", "Normal"), cfg.get("learning_pace", "Normal"))
    if saved_pace not in ("Slow", "Normal", "Fast"):
        saved_pace = "Normal"

    if "lp_style" not in st.session_state:
        st.session_state.lp_style = cfg.get("learning_style", "Visual")
    if "lp_diff" not in st.session_state:
        st.session_state.lp_diff = cfg.get("difficulty", "Intermediate")

    st.markdown(
        """
        <style>
        .lp-glass-card {
            position: relative;
            background: linear-gradient(145deg, rgba(16, 22, 41, 0.9), rgba(11, 15, 29, 0.84));
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            border-radius: 20px;
            padding: 1.35rem 1.5rem 0.75rem 1.5rem;
            border: 1.5px solid transparent;
            background-image: linear-gradient(145deg, rgba(16, 22, 41, 0.94), rgba(11, 15, 29, 0.88)),
                              linear-gradient(135deg, rgba(155, 123, 255, 0.55), rgba(90, 216, 236, 0.55));
            background-origin: border-box;
            background-clip: padding-box, border-box;
            box-shadow: 0 18px 42px -14px rgba(0, 0, 0, 0.7), 0 0 28px -10px rgba(90, 216, 236, 0.2);
            margin-bottom: 0.75rem;
        }
        /* Pill-shaped glowing chips for st.multiselect */
        div[data-testid="stMultiSelect"] span[data-baseweb="tag"] {
            border-radius: 999px !important;
            background: linear-gradient(135deg, rgba(155, 123, 255, 0.26), rgba(90, 216, 236, 0.24)) !important;
            border: 1px solid rgba(90, 216, 236, 0.55) !important;
            color: #F4F6FF !important;
            box-shadow: 0 0 12px rgba(90, 216, 236, 0.24) !important;
            padding: 3px 10px !important;
            transition: transform 0.16s ease, box-shadow 0.16s ease !important;
        }
        .lp-locked-wrap {
            opacity: 0.52;
            filter: grayscale(0.25);
            border-radius: 14px;
            padding: 0.65rem 0.85rem;
            border: 1px dashed rgba(155, 123, 255, 0.35);
            background: rgba(11, 15, 29, 0.65);
        }
        .lp-pace-labels {
            display: flex;
            justify-content: space-between;
            font-size: 0.78rem;
            font-weight: 600;
            color: #AAB2D0;
            margin-top: -0.5rem;
            margin-bottom: 0.75rem;
        }
        .lp-section-card {
            position: relative;
            z-index: 2;
            background: linear-gradient(145deg, rgba(16, 22, 41, 0.9), rgba(11, 15, 29, 0.85));
            border: 1px solid rgba(155, 123, 255, 0.28);
            border-radius: 18px;
            padding: 1rem 1.15rem;
            margin-bottom: 0.75rem;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .lp-section-card:hover {
            border-color: rgba(90, 216, 236, 0.45);
            box-shadow: 0 10px 28px -10px rgba(90, 216, 236, 0.2);
        }
        .lp-count-pill {
            display: inline-block;
            padding: 2px 10px;
            border-radius: 999px;
            font-size: 0.76rem;
            font-weight: 700;
            background: rgba(90, 216, 236, 0.16);
            color: #5AD8EC;
            border: 1px solid rgba(90, 216, 236, 0.4);
            margin-left: 8px;
        }
        .study-bg-layer { z-index: 0 !important; opacity: 0.1 !important; }
        button:focus-visible {
            outline: 2px solid #5AD8EC !important;
            outline-offset: 2px !important;
        }
        .lp-save-wrap button[kind="primary"],
        .lp-save-wrap button[data-testid="stBaseButton-primary"] {
            background: linear-gradient(135deg, #9B7BFF 0%, #5AD8EC 100%) !important;
            color: #0B1020 !important;
            font-weight: 800 !important;
            border: none !important;
            border-radius: 14px !important;
            height: 48px !important;
            transition: transform 0.18s ease, box-shadow 0.2s ease !important;
        }
        .lp-save-wrap button[kind="primary"] *,
        .lp-save-wrap button[data-testid="stBaseButton-primary"] * {
            color: #0B1020 !important;
            font-weight: 800 !important;
        }
        .lp-save-wrap button[kind="primary"]:hover:not(:disabled),
        .lp-save-wrap button[data-testid="stBaseButton-primary"]:hover:not(:disabled) {
            transform: translateY(-2px) !important;
            box-shadow: 0 10px 26px rgba(90, 216, 236, 0.38) !important;
        }
        .lp-save-wrap button:disabled {
            background: #262C4A !important;
            color: #AAB2D0 !important;
            opacity: 0.55 !important;
        }
        /* Scrollable multiselect dropdown on desktop & mobile */
        div[data-baseweb="popover"] ul[role="listbox"] {
            max-height: 260px !important;
            overflow-y: auto !important;
            -webkit-overflow-scrolling: touch !important;
        }
        @media (max-width: 768px) {
            div[data-testid="stHorizontalBlock"] {
                flex-direction: column !important;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            div[data-testid="stMultiSelect"] span[data-baseweb="tag"],
            .lp-save-wrap button { transition: none !important; }
        }
        </style>
        <div class="lp-glass-card">
            <div style="display:flex;align-items:center;gap:0.75rem;">
                <span style="font-size:1.65rem;line-height:1;">📚</span>
                <div>
                    <h4 style="margin:0;color:#F4F6FF;font-size:1.25rem;font-weight:700;">Learning Preferences</h4>
                    <p style="margin:2px 0 0 0;color:#AAB2D0;font-size:0.86rem;">Personalize how you learn</p>
                </div>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    # Side-by-side selectable tiles with icons for Learning Style & Difficulty Level
    c_style, c_diff = st.columns(2, gap="large")
    with c_style:
        st.markdown("**Preferred Learning Style**")
        style_tiles = [
            ("Visual", "🎨"),
            ("Reading", "📖"),
            ("Video", "🎬"),
            ("Hands-on", "🛠️"),
        ]
        for r_i in (0, 2):
            t_cols = st.columns(2)
            for col_i, (s_name, s_ico) in enumerate(style_tiles[r_i:r_i + 2]):
                is_active = st.session_state.lp_style == s_name
                with t_cols[col_i]:
                    if st.button(
                        f"{s_ico} {s_name}",
                        key=f"lp_style_{s_name}",
                        type="primary" if is_active else "secondary",
                        use_container_width=True,
                    ):
                        st.session_state.lp_style = s_name
                        st.rerun()

    with c_diff:
        st.markdown("**Difficulty Level**")
        diff_tiles = [
            ("Beginner", "🌱"),
            ("Intermediate", "🚀"),
            ("Advanced", "⚡"),
        ]
        d_cols = st.columns(3)
        for col_i, (d_name, d_ico) in enumerate(diff_tiles):
            is_active = st.session_state.lp_diff == d_name
            with d_cols[col_i]:
                if st.button(
                    f"{d_ico} {d_name}",
                    key=f"lp_diff_{d_name}",
                    type="primary" if is_active else "secondary",
                    use_container_width=True,
                ):
                    st.session_state.lp_diff = d_name
                    st.rerun()

    # Preferred Subjects / Technologies (All 61 grouped by category + custom interests + auth guard)
    SUBJECT_CATEGORIES = [
        ("Programming", "💻", [
            ("Python", "🐍"), ("Java", "☕"), ("C", "🔵"), ("C++", "➕"), ("C#", "♯"),
            ("JavaScript", "🟨"), ("TypeScript", "📘"), ("Go", "🐹"), ("Rust", "🦀"),
            ("Kotlin", "🟣"), ("Swift", "🧡"), ("PHP", "🐘"), ("R", "📊"),
        ]),
        ("Web and Mobile", "🌐", [
            ("HTML/CSS", "🎨"), ("React", "⚛️"), ("Angular", "🅰️"), ("Vue", "💚"),
            ("Node.js", "🟩"), ("Django", "🌿"), ("Flask", "🧪"), ("Android", "🤖"),
            ("iOS", "🍎"), ("Flutter", "🦋"),
        ]),
        ("Computer Science", "🧠", [
            ("DSA", "🧩"), ("Operating Systems", "⚙️"), ("DBMS", "🗄️"),
            ("Computer Networks", "🌐"), ("OOP", "🧱"), ("Software Engineering", "📐"),
            ("Compiler Design", "🔧"), ("Computer Architecture", "🖥️"),
            ("Digital Logic Design", "🔌"), ("Theory of Computation", "♾️"),
        ]),
        ("Data and AI", "🤖", [
            ("SQL", "🗃️"), ("Data Science", "🔬"), ("Data Analytics", "📈"),
            ("Machine Learning", "🤖"), ("Deep Learning", "🧠"), ("NLP", "💬"),
            ("Computer Vision", "👁️"), ("Generative AI", "✨"),
        ]),
        ("Cloud and Security", "☁️", [
            ("Cloud Computing", "☁️"), ("DevOps", "♾️"), ("Docker", "🐳"),
            ("Kubernetes", "☸️"), ("Linux", "🐧"), ("Git", "🔀"),
            ("Cybersecurity", "🛡️"), ("Ethical Hacking", "🕵️"),
        ]),
        ("Design and Others", "🎨", [
            ("UI/UX Design", "🎨"), ("System Design", "🏗️"), ("Blockchain", "⛓️"),
            ("IoT", "📡"), ("Robotics", "🦾"), ("Game Development", "🎮"), ("AR/VR", "🥽"),
        ]),
        ("Maths and Aptitude", "📐", [
            ("Discrete Mathematics", "🔢"), ("Linear Algebra", "📏"),
            ("Probability and Statistics", "🎲"), ("Aptitude", "💡"),
            ("Communication Skills", "🗣️"),
        ]),
    ]

    name_to_chip = {}
    chip_to_name = {}
    name_to_cat = {}
    name_to_icon = {}
    all_preset_chips = []
    cat_to_chips = {"All": []}
    for cat_name, cat_ico, items in SUBJECT_CATEGORIES:
        cat_to_chips[cat_name] = []
        for subj_name, subj_ico in items:
            chip = f"{subj_ico} {subj_name}"
            name_to_chip[subj_name.lower()] = chip
            chip_to_name[chip] = subj_name
            name_to_cat[subj_name.lower()] = cat_name
            name_to_icon[subj_name.lower()] = subj_ico
            all_preset_chips.append(chip)
            cat_to_chips["All"].append(chip)
            cat_to_chips[cat_name].append(chip)

    def _subject_slug(s_name: str) -> str:
        import re
        return re.sub(r"[^a-z0-9]+", "-", s_name.lower()).strip("-")

    def _normalize_subjects(raw_list: list[str]) -> list[str]:
        cleaned = []
        seen_lower = set()
        for item in raw_list:
            raw_s = str(item)
            if " · " in raw_s:
                raw_s = raw_s.split(" · ", 1)[1]
            plain = chip_to_name.get(raw_s, raw_s)
            # Strip leading emoji if passed from old chip format
            if " " in plain and ord(plain.split(" ", 1)[0][0]) > 127:
                candidate = plain.split(" ", 1)[1]
                if candidate.lower() in name_to_chip:
                    plain = candidate
            plain = " ".join(plain.strip().split())[:40]
            if not plain:
                continue
            key_l = plain.lower()
            if key_l in seen_lower:
                continue
            seen_lower.add(key_l)
            if key_l in name_to_chip:
                plain = chip_to_name[name_to_chip[key_l]]
            cleaned.append(plain)
        return cleaned

    saved_subj_names = _normalize_subjects(list(cfg.get("subjects", [])))
    saved_chips = [name_to_chip.get(s.lower(), s) for s in saved_subj_names]

    if not is_authed:
        with st.container(border=True):
            st.markdown('<div class="lp-locked-wrap">', unsafe_allow_html=True)
            st.markdown("🔒 **Preferred Subjects / Technologies** — *Log in to choose your subjects*")
            st.multiselect(
                "Preferred Subjects / Technologies",
                options=list(dict.fromkeys(all_preset_chips + saved_chips)),
                default=saved_chips,
                disabled=True,
                label_visibility="collapsed",
            )
            st.markdown("</div>", unsafe_allow_html=True)
        subjects = saved_subj_names
    else:
        if "lp_subj_cat" not in st.session_state:
            st.session_state.lp_subj_cat = "All"
        if "lp_subjects_ms" not in st.session_state:
            st.session_state.lp_subjects_ms = saved_chips
        else:
            # Clean any legacy "Cat · Icon Name" chips in session state
            st.session_state.lp_subjects_ms = [
                name_to_chip.get(s.lower(), s) for s in _normalize_subjects(st.session_state.lp_subjects_ms)
            ]

        with st.container(border=True):
            cur_count = len(_normalize_subjects(st.session_state.lp_subjects_ms))
            hdr_s, btn_all, btn_clr = st.columns([3.0, 0.85, 0.85])
            with hdr_s:
                st.markdown(
                    f'<div style="display:flex;align-items:center;flex-wrap:wrap;">'
                    f'<span style="font-weight:700;color:#F4F6FF;font-size:1rem;">Preferred Subjects / Technologies</span>'
                    f'<span class="lp-count-pill">{cur_count} selected</span>'
                    f'</div>'
                    f'<p style="margin:2px 0 6px 0;color:#AAB2D0;font-size:0.8rem;">Search or type a custom interest (max 40 chars) &amp; press Enter</p>',
                    unsafe_allow_html=True,
                )
            with btn_all:
                if st.button("Select all", key="lp_subj_select_all", use_container_width=True):
                    target_chips = cat_to_chips.get(st.session_state.lp_subj_cat, all_preset_chips)
                    st.session_state.lp_subjects_ms = list(dict.fromkeys(st.session_state.lp_subjects_ms + target_chips))
                    st.rerun()
            with btn_clr:
                if st.button("Clear all", key="lp_subj_clear_all", use_container_width=True):
                    st.session_state.lp_subjects_ms = []
                    st.rerun()

            cat_names = ["All"] + [c[0] for c in SUBJECT_CATEGORIES]
            for r_start in (0, 4):
                c_cols = st.columns(4)
                for idx_c, cname in enumerate(cat_names[r_start:r_start + 4]):
                    with c_cols[idx_c]:
                        if st.button(
                            cname,
                            key=f"lp_cat_chip_{cname}",
                            type="primary" if st.session_state.lp_subj_cat == cname else "secondary",
                            use_container_width=True,
                        ):
                            st.session_state.lp_subj_cat = cname
                            st.rerun()

            visible_options = list(
                dict.fromkeys(cat_to_chips.get(st.session_state.lp_subj_cat, all_preset_chips) + st.session_state.lp_subjects_ms)
            )
            subjects_raw = st.multiselect(
                "Preferred Subjects / Technologies",
                options=visible_options,
                key="lp_subjects_ms",
                accept_new_options=True,
                placeholder="Search 61 subjects or type custom & press Enter...",
                label_visibility="collapsed",
            )
            subjects = _normalize_subjects(subjects_raw)
            custom_only = [html_lib.escape(s) for s in subjects if s.lower() not in name_to_chip]
            if custom_only:
                st.caption(f"Custom interests ({len(custom_only)}): {', '.join(custom_only)}")

    # Card 2: Learning Pace (three clickable cards, each label shown once)
    if "lp_pace" not in st.session_state:
        st.session_state.lp_pace = saved_pace
    with st.container(border=True):
        st.markdown(
            '<div style="font-weight:700;color:#F4F6FF;font-size:1rem;margin-bottom:2px;">Learning Pace</div>'
            '<p style="color:#AAB2D0;font-size:0.8rem;margin:0 0 8px 0;">Choose how fast you want lessons and challenges paced</p>',
            unsafe_allow_html=True,
        )
        pace_cards = [
            ("Slow", "🐢", "Gentle pace with extra review time"),
            ("Normal", "⚖️", "Balanced daily progress & practice"),
            ("Fast", "⚡", "Intensive sprint with rapid drills"),
        ]
        p_cols = st.columns(3)
        for idx_p, (p_name, p_ico, p_desc) in enumerate(pace_cards):
            is_p = st.session_state.lp_pace == p_name
            with p_cols[idx_p]:
                if st.button(
                    f"{p_ico} {p_name}",
                    key=f"lp_pace_card_{p_name}",
                    type="primary" if is_p else "secondary",
                    use_container_width=True,
                ):
                    st.session_state.lp_pace = p_name
                    st.rerun()
                st.caption(p_desc)
    pace = st.session_state.lp_pace

    # Card 3: Content Format Preferences (grouped, Coming soon marked & disabled)
    if "lp_formats" not in st.session_state:
        st.session_state.lp_formats = list(cfg.get("content_formats", ["HD Video", "Interactive Quizzes", "Code Snippets"]))
    with st.container(border=True):
        st.markdown(
            '<div style="font-weight:700;color:#F4F6FF;font-size:1rem;margin-bottom:2px;">Content Format Preferences</div>'
            '<p style="color:#AAB2D0;font-size:0.8rem;margin:0 0 8px 0;">Pick the formats you enjoy most</p>',
            unsafe_allow_html=True,
        )
        format_groups = [
            ("Watch and Listen", [("HD Video", "🎥", False), ("Audio Summaries", "🎧", True)]),
            ("Read", [("Downloadable Notes", "📄", False), ("Illustrated Guides", "📚", True)]),
            ("Practise", [("Interactive Quizzes", "📝", False), ("Code Snippets", "💻", False), ("Coding Sandboxes", "🧪", True)]),
            ("Revise and Visualize", [("Flashcards", "🗂️", True), ("Mind Maps", "🗺️", True)]),
            ("Collaborate", [("Peer Study Rooms", "👥", True), ("Pair Coding", "🤝", True)]),
        ]
        for g_title, g_items in format_groups:
            st.caption(g_title)
            f_cols = st.columns(len(g_items))
            for idx_f, (f_name, f_ico, coming_soon) in enumerate(g_items):
                is_f = (not coming_soon) and (f_name in st.session_state.lp_formats)
                lbl_f = f"{f_ico} {f_name} (Coming soon)" if coming_soon else f"{f_ico} {f_name}"
                with f_cols[idx_f]:
                    if st.button(
                        lbl_f,
                        key=f"lp_fmt_{f_name}",
                        type="primary" if is_f else "secondary",
                        disabled=coming_soon,
                        use_container_width=True,
                    ):
                        if f_name in st.session_state.lp_formats:
                            st.session_state.lp_formats = [x for x in st.session_state.lp_formats if x != f_name]
                        else:
                            st.session_state.lp_formats = st.session_state.lp_formats + [f_name]
                        st.rerun()
    formats = list(st.session_state.lp_formats)

    # Check if there are unsaved changes
    has_changes = (
        st.session_state.lp_style != cfg.get("learning_style")
        or st.session_state.lp_diff != cfg.get("difficulty")
        or (is_authed and subjects != cfg.get("subjects"))
        or pace != saved_pace
        or formats != cfg.get("content_formats")
    )

    # MY SELECTED COURSES (3 per row desktop, 1 on mobile)
    if subjects:
        st.markdown("**My Selected Courses**")
        if st.session_state.get("lp_pending_course_nav"):
            p_slug, p_name = st.session_state.lp_pending_course_nav
            st.warning(f"You have unsaved changes. Save before opening **{p_name}**?")
            w1, w2, w3 = st.columns(3)
            with w1:
                if st.button("Save & Open Course", key="lp_save_nav", type="primary", use_container_width=True):
                    cfg["learning_style"] = st.session_state.lp_style
                    cfg["difficulty"] = st.session_state.lp_diff
                    if is_authed:
                        cfg["subjects"] = subjects
                        st.session_state.learn_skills = subjects[:4] or st.session_state.learn_skills
                    cfg["learning_pace"] = pace
                    cfg["content_formats"] = formats
                    _save_persisted_settings()
                    st.session_state.pop("lp_pending_course_nav", None)
                    st.query_params["page"] = "course"
                    st.query_params["id"] = p_slug
                    st.rerun()
            with w2:
                if st.button("Open Without Saving", key="lp_discard_nav", use_container_width=True):
                    st.session_state.pop("lp_pending_course_nav", None)
                    st.query_params["page"] = "course"
                    st.query_params["id"] = p_slug
                    st.rerun()
            with w3:
                if st.button("Stay Here", key="lp_stay_nav", use_container_width=True):
                    st.session_state.pop("lp_pending_course_nav", None)
                    st.rerun()

        for row_i in range(0, len(subjects), 3):
            row_subjs = subjects[row_i:row_i + 3]
            c_cols = st.columns(3, gap="medium")
            for col_idx, s_name in enumerate(row_subjs):
                s_slug = _subject_slug(s_name)
                s_ico = name_to_icon.get(s_name.lower(), "✨")
                s_cat = name_to_cat.get(s_name.lower(), "Custom Interest")
                cid = SUBJECT_COURSE_MAP.get(s_slug)
                c_obj = next((c for c in COURSES if c["id"] == cid), None)
                if c_obj:
                    done_l = sum(1 for ls in c_obj["lessons"] if ls["id"] in st.session_state.completed_lessons)
                    tot_l = len(c_obj["lessons"])
                    pct_l = int((done_l / max(1, tot_l)) * 100)
                    prog_txt = f"{done_l}/{tot_l} lessons ({pct_l}%)"
                    btn_lbl = "Continue →" if done_l > 0 else "Start →"
                else:
                    pct_l = 0
                    prog_txt = "Course coming soon"
                    btn_lbl = "Course coming soon"

                with c_cols[col_idx]:
                    st.markdown(
                        f'<div class="lp-course-card">'
                        f'<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">'
                        f'<span style="font-weight:700;font-size:0.98rem;">{s_ico} {html_lib.escape(s_name)}</span>'
                        f'<span style="font-size:0.72rem;opacity:0.78;">{html_lib.escape(s_cat)}</span>'
                        f'</div>'
                        f'<div style="height:6px;border-radius:999px;background:var(--edu-border);margin:8px 0 4px 0;overflow:hidden;">'
                        f'<div style="height:100%;width:{pct_l}%;background:var(--edu-accent);border-radius:999px;"></div>'
                        f'</div>'
                        f'<div style="font-size:0.76rem;opacity:0.85;">{prog_txt}</div>'
                        f'</div>',
                        unsafe_allow_html=True,
                    )
                    if st.button(
                        btn_lbl,
                        key=f"lp_open_course_{s_slug}_{row_i}_{col_idx}",
                        type="primary" if c_obj else "secondary",
                        disabled=(c_obj is None),
                        use_container_width=True,
                    ):
                        if has_changes:
                            st.session_state.lp_pending_course_nav = (s_slug, s_name)
                            st.rerun()
                        else:
                            st.query_params["page"] = "course"
                            st.query_params["id"] = s_slug
                            st.rerun()

    st.markdown('<div class="lp-save-wrap">', unsafe_allow_html=True)
    save_clicked = st.button(
        "Save Preferences",
        type="primary",
        use_container_width=True,
        disabled=not has_changes,
    )
    st.markdown("</div>", unsafe_allow_html=True)

    if save_clicked:
        # Server-side enforcement: reject any subject changes if unauthenticated
        if not st.session_state.get("authenticated", False) and subjects != cfg.get("subjects", []):
            st.error("Authentication required to modify Preferred Subjects / Technologies.")
        else:
            cfg["learning_style"] = st.session_state.lp_style
            cfg["difficulty"] = st.session_state.lp_diff
            if st.session_state.get("authenticated", False):
                cfg["subjects"] = subjects
                st.session_state.learn_skills = subjects[:4] or st.session_state.learn_skills
            cfg["learning_pace"] = pace
            cfg["content_formats"] = formats
            _save_persisted_settings()
            st.success("Learning Preferences saved and synced!")


# --- 11. Settings ---
elif section == "Settings":
    cfg = st.session_state.edu_settings
    SETTINGS_CATEGORIES = [
        ("Profile & Account", "👤"),
        ("Study Goals & Productivity", "🎯"),
        ("Notifications", "🔔"),
        ("Appearance & Customization", "🎨"),
        ("Privacy & Security", "🛡️"),
    ]
    if st.session_state.settings_category not in [c[0] for c in SETTINGS_CATEGORIES]:
        st.session_state.settings_category = "Profile & Account"

    hdr_left, hdr_right = st.columns([3.0, 1.2])
    with hdr_left:
        st.caption("Manage your profile, learning preferences, goals, notifications, and security.")
    with hdr_right:
        if not st.session_state.get("confirm_reset_open"):
            if st.button("↺ Reset to Defaults", use_container_width=True):
                st.session_state.confirm_reset_open = True
                st.rerun()
        else:
            rc1, rc2 = st.columns(2)
            with rc1:
                if st.button("Confirm", type="primary", use_container_width=True):
                    if SETTINGS_STORE_PATH.exists():
                        SETTINGS_STORE_PATH.unlink()
                    for key in ("edu_settings", "settings_loaded", "avatar_draft", "confirm_reset_open"):
                        st.session_state.pop(key, None)
                    st.session_state.user_name = "Alex Mercer"
                    st.session_state.user_email = "alex@eduverse.io"
                    st.session_state.user_role = "Learner"
                    st.session_state.daily_goal = 45
                    init_state()
                    st.toast("All settings reset to default values.")
                    st.rerun()
            with rc2:
                if st.button("Cancel", use_container_width=True):
                    st.session_state.confirm_reset_open = False
                    st.rerun()

    # Spacious 2-row Settings Categories bar at the top (no truncation)
    st.markdown(f"**{i18n.tr('Settings Categories', cur_lang)}**")
    row1_cols = st.columns(3, gap="medium")
    for col, (cat_name, cat_icon) in zip(row1_cols, SETTINGS_CATEGORIES[:3]):
        active_cat = st.session_state.settings_category == cat_name
        with col:
            if st.button(
                f"{cat_icon} {i18n.tr(cat_name, cur_lang)}",
                key=f"set_cat_{cat_name}",
                type="primary" if active_cat else "secondary",
                use_container_width=True,
            ):
                st.session_state.settings_category = cat_name
                st.rerun()

    row2_cols = st.columns(2, gap="medium")
    for col, (cat_name, cat_icon) in zip(row2_cols, SETTINGS_CATEGORIES[3:]):
        active_cat = st.session_state.settings_category == cat_name
        with col:
            if st.button(
                f"{cat_icon} {i18n.tr(cat_name, cur_lang)}",
                key=f"set_cat_{cat_name}",
                type="primary" if active_cat else "secondary",
                use_container_width=True,
            ):
                st.session_state.settings_category = cat_name
                st.rerun()

    st.divider()
    panel_col = st.container()
    with panel_col:
        active_cat = st.session_state.settings_category

        if active_cat == "Profile & Account":
            st.markdown("#### 👤 Profile & Account")
            if "avatar_draft" not in st.session_state:
                st.session_state.avatar_draft = dict(cfg.get("avatar_config") or av.DEFAULT_AVATAR)

            draft = st.session_state.avatar_draft
            unlocked_ids = set(st.session_state.unlocked_badges)
            user_lvl = ach.get_level_info(st.session_state.xp)["level"]

            def _auto_save_avatar(new_cfg: dict):
                st.session_state.avatar_draft = dict(new_cfg)
                cfg["avatar_config"] = dict(new_cfg)
                _save_persisted_settings()
                st.toast("✨ Avatar saved to your profile!")

            with st.container(border=True):
                av_hdr_l, av_hdr_r = st.columns([2.2, 1])
                with av_hdr_l:
                    st.markdown("##### ✨ Avatar Creator Studio")
                    st.caption("Every change updates the preview and saves automatically.")
                with av_hdr_r:
                    if st.button("🎲 Randomize Avatar", type="primary", use_container_width=True):
                        import random
                        def _pick_diff(opts, cur):
                            pool = [x for x in opts if x != cur] if len(opts) > 1 else opts
                            return random.choice(pool)
                        rand_cfg = {
                            **draft,
                            "body_style": _pick_diff(["Classic", "Athletic", "Chibi", "Cyber"], draft["body_style"]),
                            "eye_color": _pick_diff(["#93C5FD", "#38BDF8", "#34D399", "#A78BFA", "#F472B6", "#FBBF24"], draft.get("eye_color", "#93C5FD")),
                            "clothing": _pick_diff([k for k in ["T-Shirt", "Hoodie", "Jacket", "StudentUniform", "GamingJersey", "CodeNinjaHoodie"] if av.is_item_unlocked(k, unlocked_ids, user_lvl)[0]], draft["clothing"]),
                            "clothing_color": _pick_diff(["#7C3AED", "#2563EB", "#0EA5E9", "#EC4899", "#10B981", "#1E293B", "#EF4444", "#F97316", "#22C55E"], draft["clothing_color"]),
                            "accessory": _pick_diff([k for k in ["None", "Glasses", "Sunglasses", "Headphones", "Cap", "Backpack", "ScholarGlasses", "LightningHeadphones"] if av.is_item_unlocked(k, unlocked_ids, user_lvl)[0]], draft["accessory"]),
                            "special": _pick_diff([k for k in ["None", "SilverCrown", "GamingWings", "MagicalSparkles", "FireAura", "AchievementMedal", "GoldenCrown", "PlatinumCrown", "PlatinumFireAura"] if av.is_item_unlocked(k, unlocked_ids, user_lvl)[0]], draft["special"]),
                        }
                        _auto_save_avatar(rand_cfg)
                        st.rerun()

                st.markdown(
                    f'<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:1.25rem;border-radius:18px;background:linear-gradient(180deg, rgba(16,23,41,0.9), rgba(8,11,22,0.9));border:1px solid rgba(167,139,250,0.28);">'
                    f'{av.render_avatar_svg(draft, 190)}'
                    f'<p style="margin:0.65rem 0 0 0;font-size:0.9rem;color:#CBD5E1;">{draft["body_style"]} · {draft["clothing"]} · {draft["accessory"]}</p>'
                    f'</div>',
                    unsafe_allow_html=True,
                )

            with st.form("settings_profile_form"):
                name = st.text_input(i18n.tr("Display Name", cur_lang), value=st.session_state.user_name)
                email = st.text_input(i18n.tr("Email Address", cur_lang), value=st.session_state.user_email)
                canon_lang = i18n.normalize_lang(cfg.get("language", "English"))
                lang = st.selectbox(
                    i18n.tr("Preferred Language", cur_lang),
                    i18n.SUPPORTED_LANGUAGES,
                    index=i18n.SUPPORTED_LANGUAGES.index(canon_lang),
                )
                if st.form_submit_button(i18n.tr("Save Preferences", cur_lang), use_container_width=True):
                    if len(name.strip()) < 2 or "@" not in email:
                        st.error("Please enter a valid Display Name and Email Address.")
                    else:
                        with st.spinner("Saving profile..."):
                            st.session_state.user_name = name.strip()
                            st.session_state.user_email = email.strip()
                            cfg["language"] = lang
                            cfg["avatar_config"] = dict(st.session_state.avatar_draft)
                            _save_persisted_settings()
                        st.toast(f"🌐 Language set to {lang}")
                        st.rerun()

        elif active_cat == "Study Goals & Productivity":
            st.markdown(
                """
                <style>
                .sg-glass-card {
                    background: linear-gradient(145deg, rgba(16, 22, 41, 0.92), rgba(11, 15, 29, 0.86));
                    border-radius: 18px;
                    padding: 0.85rem 1.25rem 0.7rem 1.25rem;
                    border: 1.5px solid transparent;
                    background-image: linear-gradient(145deg, rgba(16, 22, 41, 0.94), rgba(11, 15, 29, 0.88)),
                                      linear-gradient(135deg, rgba(155, 123, 255, 0.55), rgba(90, 216, 236, 0.55));
                    background-origin: border-box;
                    background-clip: padding-box, border-box;
                    box-shadow: 0 14px 34px -14px rgba(0, 0, 0, 0.7);
                    margin-bottom: 0.35rem;
                }
                div[data-testid="stElementContainer"]:has(.sg-save-marker) + div[data-testid="stElementContainer"] button[kind="primary"],
                div[data-testid="stElementContainer"]:has(.sg-save-marker) + div[data-testid="stElementContainer"] button[data-testid="stBaseButton-primary"] {
                    background: linear-gradient(135deg, #9B7BFF 0%, #5AD8EC 100%) !important;
                    color: #0B1020 !important;
                    font-weight: 800 !important;
                    border: none !important;
                    border-radius: 14px !important;
                    height: 48px !important;
                }
                div[data-testid="stElementContainer"]:has(.sg-save-marker) + div[data-testid="stElementContainer"] button[kind="primary"] *,
                div[data-testid="stElementContainer"]:has(.sg-save-marker) + div[data-testid="stElementContainer"] button[data-testid="stBaseButton-primary"] * {
                    color: #0B1020 !important;
                    font-weight: 800 !important;
                }
                /* Clean, even multiselect input background + wrapping chips */
                div[data-testid="stMultiSelect"] div[data-baseweb="select"] > div {
                    background-color: var(--edu-input-bg) !important;
                    border: 1.5px solid var(--edu-border) !important;
                    border-radius: 14px !important;
                    padding: 6px 10px !important;
                }
                div[data-testid="stMultiSelect"] div[data-baseweb="select"] > div > div {
                    background: transparent !important;
                    border: none !important;
                }
                div[data-testid="stMultiSelect"] div[data-baseweb="select"] > div > div:first-child {
                    display: flex !important;
                    flex-wrap: wrap !important;
                    gap: 6px !important;
                    align-items: center !important;
                }
                div[data-testid="stMultiSelect"] input {
                    background: transparent !important;
                    min-height: 28px !important;
                    height: 28px !important;
                }
                /* My Selected Courses cards */
                .lp-course-card {
                    border: 1.5px solid var(--edu-border);
                    border-radius: 16px;
                    padding: 0.9rem 1rem;
                    background: var(--edu-card);
                    margin-bottom: 6px;
                    transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.2s ease;
                }
                .lp-course-card:hover {
                    transform: translateY(-2px);
                    border-color: var(--edu-accent);
                    box-shadow: 0 8px 24px -10px var(--edu-accent);
                }
                .lp-course-btn button {
                    transition: transform 0.16s ease !important;
                }
                .lp-course-btn button:hover:not(:disabled) {
                    transform: translateX(2px) !important;
                }
                /* Scrollable multiselect dropdown on desktop & mobile */
                div[data-baseweb="popover"] ul[role="listbox"] {
                    max-height: 260px !important;
                    overflow-y: auto !important;
                    -webkit-overflow-scrolling: touch !important;
                }
                @media (max-width: 768px) {
                    div[data-testid="stHorizontalBlock"] {
                        flex-direction: column !important;
                    }
                }
                </style>
                <div class="sg-glass-card">
                    <div style="display:flex;align-items:center;gap:0.75rem;">
                        <span style="font-size:1.65rem;line-height:1;">🎯</span>
                        <div>
                            <h4 style="margin:0;color:#F4F6FF;font-size:1.25rem;font-weight:700;">Study Goals &amp; Productivity</h4>
                            <p style="margin:2px 0 0 0;color:#AAB2D0;font-size:0.86rem;">Set your daily targets, focus timers, and study reminders</p>
                        </div>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

            # Convert existing saved minute/hour/HH:MM values to total seconds
            init_daily_sec = int(cfg.get("daily_goal_seconds", st.session_state.daily_goal * 60))
            init_weekly_sec = int(cfg.get("weekly_goal_seconds", cfg.get("weekly_goal_hours", 10) * 3600))
            init_pomo_sec = int(cfg.get("pomodoro_seconds", cfg.get("pomodoro_minutes", 25) * 60))
            init_brk_sec = int(cfg.get("break_seconds", cfg.get("break_minutes", 5) * 60))
            try:
                rh, rm = [int(x) for x in str(cfg.get("reminder_time", "19:00")).split(":")[:2]]
                init_rem_sec = int(cfg.get("reminder_seconds", rh * 3600 + rm * 60))
            except Exception:
                init_rem_sec = 19 * 3600

            g1, g2 = st.columns(2, gap="medium")
            with g1:
                daily_sec = clock_picker(
                    "Daily Learning Goal",
                    value_seconds=init_daily_sec,
                    min_seconds=15 * 60,
                    max_seconds=180 * 60,
                    mode="duration",
                    size="normal",
                    default_unit="minutes",
                    key="clk_daily_goal",
                )
            with g2:
                weekly_sec = clock_picker(
                    "Weekly Learning Goal",
                    value_seconds=init_weekly_sec,
                    min_seconds=1 * 3600,
                    max_seconds=40 * 3600,
                    mode="hours",
                    size="normal",
                    default_unit="hours",
                    key="clk_weekly_goal",
                )

            st.markdown('<div class="sg-save-marker"></div>', unsafe_allow_html=True)
            if st.button("Save Preferences", key="save_goals_top_btn", type="primary", use_container_width=True):
                st.session_state.daily_goal = max(15, min(180, round(daily_sec / 60)))
                cfg["daily_goal_seconds"] = int(daily_sec)
                cfg["weekly_goal_hours"] = max(1, min(40, round(weekly_sec / 3600)))
                cfg["weekly_goal_seconds"] = int(weekly_sec)
                _save_persisted_settings()
                st.toast("✅ Study Goals preferences saved!")
                st.success("Study Goals settings saved!")

        elif active_cat == "Notifications":
            notif_res = notification_center(cfg, key="edu_notif_center")
            if isinstance(notif_res, dict) and notif_res.get("saved_at"):
                if st.session_state.get("last_notif_saved_at") != notif_res["saved_at"]:
                    st.session_state.last_notif_saved_at = notif_res["saved_at"]
                    cfg.update({
                        "notif_daily": bool(notif_res.get("notif_daily", cfg["notif_daily"])),
                        "notif_assignments": bool(notif_res.get("notif_assignments", cfg["notif_assignments"])),
                        "notif_quizzes": bool(notif_res.get("notif_quizzes", cfg["notif_quizzes"])),
                        "notif_achievements": bool(notif_res.get("notif_achievements", cfg["notif_achievements"])),
                        "notif_weekly_report": bool(notif_res.get("notif_weekly_report", cfg["notif_weekly_report"])),
                        "notif_email": bool(notif_res.get("notif_email", cfg["notif_email"])),
                        "notif_push": bool(notif_res.get("notif_push", cfg["notif_push"])),
                    })
                    _save_persisted_settings()
                    st.toast("✅ Notification preferences saved!")
                    st.success("Notification preferences saved!")

        elif active_cat == "Appearance & Customization":
            if "appearance_draft" not in st.session_state:
                st.session_state.appearance_draft = {
                    "theme_mode": cfg.get("theme_mode", "Dark"),
                    "accent_color": cfg.get("accent_color", "#9B7BFF"),
                    "font_size": cfg.get("font_size", "Medium"),
                    "density": cfg.get("density", "Comfortable"),
                    "animations": bool(cfg.get("animations", True)),
                }
            adraft = st.session_state.appearance_draft

            st.markdown("#### 🎨 Appearance & Customization")
            st.caption("Every click updates the entire app immediately as a live preview.")

            # 1. THEME MODE (three preview cards)
            st.markdown("**Theme Mode**")
            theme_cards = [
                ("Dark", "🌙", "True Black", "#05070E", "#0C101E", "#F8FAFC"),
                ("Light", "☀️", "Crisp Light", "#F4F6FB", "#FFFFFF", "#0F172A"),
                ("System", "💻", "Device Auto", "linear-gradient(135deg,#05070E 50%,#F4F6FB 50%)", "#171D33", "#F8FAFC"),
            ]
            th_cols = st.columns(3, gap="medium")
            for idx_t, (t_name, t_ico, t_sub, t_bg, t_card, t_fg) in enumerate(theme_cards):
                is_t = adraft["theme_mode"] == t_name
                with th_cols[idx_t]:
                    bdr = f"2px solid {adraft['accent_color']}" if is_t else "1.5px solid var(--edu-border)"
                    st.markdown(
                        f'<div style="border:{bdr};border-radius:14px;padding:10px;background:{t_bg};margin-bottom:6px;">'
                        f'<div style="height:28px;border-radius:8px;background:{t_card};border:1px solid rgba(148,163,184,0.28);display:flex;align-items:center;padding:0 8px;gap:6px;">'
                        f'<span style="width:8px;height:8px;border-radius:999px;background:{adraft["accent_color"]};"></span>'
                        f'<span style="font-size:11px;font-weight:700;color:{t_fg};">{t_sub}</span>'
                        f'</div></div>',
                        unsafe_allow_html=True,
                    )
                    if st.button(f"{t_ico} {t_name}", key=f"ap_theme_{t_name}", type="primary" if is_t else "secondary", use_container_width=True):
                        adraft["theme_mode"] = t_name
                        st.rerun()

            # 2. ACCENT COLOUR (named swatches + custom picker)
            st.markdown("**Accent Colour**")
            swatches = [
                ("Purple", "#9B7BFF"),
                ("Blue", "#3B82F6"),
                ("Cyan", "#5AD8EC"),
                ("Green", "#22C55E"),
                ("Pink", "#EC4899"),
                ("Orange", "#F97316"),
                ("Red", "#EF4444"),
            ]
            sw_cols = st.columns(8)
            for idx_s, (s_name, s_hex) in enumerate(swatches):
                is_s = adraft["accent_color"].upper() == s_hex.upper()
                with sw_cols[idx_s]:
                    st.markdown(
                        f'<div style="height:18px;border-radius:999px;background:{s_hex};margin-bottom:4px;border:{"2px solid #FFFFFF" if is_s else "1px solid rgba(255,255,255,0.2)"};"></div>',
                        unsafe_allow_html=True,
                    )
                    if st.button(s_name, key=f"ap_acc_{s_name}", type="primary" if is_s else "secondary", use_container_width=True):
                        adraft["accent_color"] = s_hex
                        st.rerun()
            with sw_cols[7]:
                picked_hex = st.color_picker("Custom", value=adraft["accent_color"], key="ap_acc_custom")
                if picked_hex.upper() != adraft["accent_color"].upper():
                    adraft["accent_color"] = picked_hex
                    st.rerun()

            # 3. FONT SIZE ("Aa" buttons)
            st.markdown("**Font Size**")
            font_opts = [("Small", "13px"), ("Medium", "16px"), ("Large", "19px"), ("Extra Large", "22px")]
            fs_cols = st.columns(4, gap="small")
            for idx_f, (f_name, f_px_prev) in enumerate(font_opts):
                is_f = adraft["font_size"] == f_name
                with fs_cols[idx_f]:
                    st.markdown(
                        f'<div style="text-align:center;font-size:{f_px_prev};font-weight:800;line-height:1.2;margin-bottom:4px;">Aa</div>',
                        unsafe_allow_html=True,
                    )
                    if st.button(f_name, key=f"ap_fs_{f_name}", type="primary" if is_f else "secondary", use_container_width=True):
                        adraft["font_size"] = f_name
                        st.rerun()

            # 4. INTERFACE DENSITY (with small layout illustrations)
            st.markdown("**Interface Density**")
            dens_opts = [
                ("Compact", "2px", "6px"),
                ("Comfortable", "5px", "10px"),
                ("Spacious", "8px", "14px"),
            ]
            dn_cols = st.columns(3, gap="medium")
            for idx_d, (d_name, d_gap, d_bar) in enumerate(dens_opts):
                is_d = adraft["density"] == d_name
                with dn_cols[idx_d]:
                    st.markdown(
                        f'<div style="border:1px solid var(--edu-border);border-radius:10px;padding:8px;margin-bottom:4px;display:flex;flex-direction:column;gap:{d_gap};">'
                        f'<div style="height:{d_bar};border-radius:4px;background:{adraft["accent_color"]};opacity:0.85;"></div>'
                        f'<div style="height:{d_bar};border-radius:4px;background:var(--edu-muted);opacity:0.45;"></div>'
                        f'</div>',
                        unsafe_allow_html=True,
                    )
                    if st.button(d_name, key=f"ap_dens_{d_name}", type="primary" if is_d else "secondary", use_container_width=True):
                        adraft["density"] = d_name
                        st.rerun()

            # 5. ANIMATION EFFECTS
            anims_val = st.toggle(
                "Enable Animation Effects",
                value=adraft["animations"],
                key="ap_anim_toggle",
                help="Turns floating study icons and UI transitions on or off (respects reduced motion).",
            )
            if anims_val != adraft["animations"]:
                adraft["animations"] = anims_val
                st.rerun()

            # 6. SAMPLE LIVE PREVIEW CARD
            st.markdown(
                f"""
                <div style="border:1.5px solid {adraft['accent_color']};border-radius:16px;padding:1rem 1.25rem;background:var(--edu-card);margin:0.5rem 0 0.75rem 0;">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                        <div>
                            <span style="font-size:0.75rem;font-weight:700;color:{adraft['accent_color']};text-transform:uppercase;">Live Preview Card</span>
                            <div style="font-weight:700;font-size:1.05rem;color:var(--edu-text);">Eduverse Workspace Preview</div>
                            <div style="font-size:0.85rem;color:var(--edu-muted);">
                                {adraft['theme_mode']} · {adraft['accent_color']} · {adraft['font_size']} · {adraft['density']} · Animations {'On' if adraft['animations'] else 'Off'}
                            </div>
                        </div>
                        <span style="padding:6px 14px;border-radius:999px;background:var(--edu-accent-bg);border:1.5px solid {adraft['accent_color']};color:var(--text-color);font-weight:800;font-size:0.82rem;">Active Accent</span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

            # 7. ACTIONS: Save Preferences
            if st.button("Save Preferences", key="ap_save_btn", type="primary", use_container_width=True):
                cfg.update(dict(adraft))
                _save_persisted_settings()
                st.toast("✅ Appearance preferences saved!")
                st.success("Appearance preferences saved!")

        elif active_cat == "Privacy & Security":
            if not st.session_state.get("authenticated", False):
                st.error("Only logged-in users can access Privacy & Security.")
                st.stop()

            user_em = st.session_state.user_email.strip().lower()
            cur_sid = st.session_state.get("sec_session_id") or secrets.token_hex(12)
            st.session_state.sec_session_id = cur_sid
            ua_now = ""
            try:
                ua_now = st.context.headers.get("User-Agent", "")
            except Exception:
                pass
            sec.ensure_user_record(user_em)
            sec.register_session(user_em, cur_sid, ua_now)
            sec_state = sec.get_security_state(user_em)
            sessions = sec.list_sessions(user_em)
            logs = sec.list_login_activity(user_em)

            if "sec_active_tab" not in st.session_state:
                st.session_state.sec_active_tab = "Password"
            if "sec_pw_updated" not in st.session_state:
                st.session_state.sec_pw_updated = False
            if "sec_devices_reviewed" not in st.session_state:
                st.session_state.sec_devices_reviewed = False

            failed_cnt = sum(1 for r in logs if r["status"] == "Failed")
            dev_cnt = len(sessions)

            # Security Score Ring + Checklist
            score_items = [
                ("2FA enabled", sec_state["totp_enabled"], "Two-Factor Auth"),
                ("Strong password", st.session_state.sec_pw_updated, "Password"),
                ("Private profile", sec_state["visibility"] == "Private", "Profile Privacy"),
                ("Devices reviewed", st.session_state.sec_devices_reviewed or dev_cnt <= 1, "Devices"),
            ]
            done_cnt = sum(1 for _, ok, _ in score_items if ok)
            score_pct = int((done_cnt / len(score_items)) * 100)
            dash_off = 226.2 * (1 - score_pct / 100)

            st.markdown(
                f"""
                <style>
                .study-bg-layer {{ z-index: 0 !important; opacity: 0.08 !important; }}
                @keyframes secFadeIn {{
                    from {{ opacity: 0; transform: translateY(6px); }}
                    to {{ opacity: 1; transform: translateY(0); }}
                }}
                .sec-fade {{ animation: secFadeIn 0.25s ease; position: relative; z-index: 2; }}
                div[data-testid="stElementContainer"]:has(.sec-tab-marker) + div[data-testid="stHorizontalBlock"] button,
                div[data-testid="stElementContainer"]:has(.sec-tab-marker) + div[data-testid="stHorizontalBlock"] + div[data-testid="stElementContainer"] + div[data-testid="stHorizontalBlock"] button {{
                    border-radius: 16px !important;
                    min-height: 54px !important;
                    white-space: normal !important;
                    line-height: 1.25 !important;
                    transition: transform 0.18s ease, box-shadow 0.2s ease !important;
                }}
                div[data-testid="stElementContainer"]:has(.sec-tab-marker) + div[data-testid="stHorizontalBlock"] button:hover {{
                    transform: translateY(-2px) !important;
                }}
                @media (prefers-reduced-motion: reduce) {{
                    .sec-fade {{ animation: none !important; }}
                    div[data-testid="stElementContainer"]:has(.sec-tab-marker) + div[data-testid="stHorizontalBlock"] button {{ transition: none !important; }}
                }}
                </style>
                <div class="edu-card" style="display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;margin-bottom:0.75rem;position:relative;z-index:2;">
                    <svg width="88" height="88" viewBox="0 0 88 88" aria-label="Security score {score_pct}%">
                        <circle cx="44" cy="44" r="36" fill="none" stroke="var(--edu-border)" stroke-width="8"/>
                        <circle cx="44" cy="44" r="36" fill="none" stroke="var(--edu-accent)" stroke-width="8"
                                stroke-linecap="round" stroke-dasharray="226.2" stroke-dashoffset="{dash_off:.1f}"
                                transform="rotate(-90 44 44)"/>
                        <text x="44" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="var(--text-color)">{score_pct}%</text>
                    </svg>
                    <div style="flex:1;min-width:220px;">
                        <div style="font-size:1.1rem;font-weight:800;">🛡️ Security Score ({done_cnt}/{len(score_items)})</div>
                        <div style="font-size:0.85rem;opacity:0.85;">Click any unfinished item below to jump straight to that setting.</div>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

            sc_cols = st.columns(4)
            for idx_sc, (sc_lbl, sc_ok, sc_target) in enumerate(score_items):
                with sc_cols[idx_sc]:
                    if st.button(
                        f"{'✅' if sc_ok else '⭕'} {sc_lbl}",
                        key=f"sec_chk_{sc_lbl}",
                        type="primary" if sc_ok else "secondary",
                        use_container_width=True,
                    ):
                        st.session_state.sec_active_tab = sc_target
                        if sc_target == "Devices":
                            st.session_state.sec_devices_reviewed = True
                        st.rerun()

            # Interactive Pill Tab Bar with real status badges (remembers open tab)
            sec_tabs = [
                ("Password", "🔑", "Strong" if st.session_state.sec_pw_updated else "Review"),
                ("Two-Factor Auth", "🛡️", "2FA On" if sec_state["totp_enabled"] else "2FA Off"),
                ("Profile Privacy", "👁️", sec_state["visibility"]),
                ("Devices", "💻", f"{dev_cnt} device{'s' if dev_cnt != 1 else ''}"),
                ("Login Activity", "📜", f"⚠ {failed_cnt} failed" if failed_cnt else "All clear"),
                ("Data & Account", "📦", "JSON"),
            ]
            st.markdown('<div class="sec-tab-marker"></div>', unsafe_allow_html=True)
            for row_start in (0, 3):
                tab_cols = st.columns(3, gap="medium")
                for col_i, (tb_name, tb_ico, tb_badge) in enumerate(sec_tabs[row_start:row_start + 3]):
                    is_cur_tb = st.session_state.sec_active_tab == tb_name
                    with tab_cols[col_i]:
                        if st.button(
                            f"{tb_ico} {tb_name} · {tb_badge}",
                            key=f"sec_pill_{tb_name}",
                            type="primary" if is_cur_tb else "secondary",
                            use_container_width=True,
                        ):
                            st.session_state.sec_active_tab = tb_name
                            if tb_name == "Devices":
                                st.session_state.sec_devices_reviewed = True
                            st.rerun()

            cur_tb = st.session_state.sec_active_tab
            st.markdown('<div class="sec-fade">', unsafe_allow_html=True)

            # 1. PASSWORD TAB (live custom component + server verification)
            if cur_tb == "Password":
                if st.session_state.pop("sec_jump_password_msg", False):
                    st.warning("⚠️ Other devices were signed out. Please update your password below immediately.")
                ap_src = st.session_state.get("appearance_draft") or cfg
                pw_res = password_panel(
                    theme_mode=ap_src.get("theme_mode", "Dark"),
                    accent_color=ap_src.get("accent_color", "#9B7BFF"),
                    key="edu_pw_panel",
                )
                if isinstance(pw_res, dict) and pw_res.get("submit_ts"):
                    if st.session_state.get("last_pw_submit_ts") != pw_res["submit_ts"]:
                        st.session_state.last_pw_submit_ts = pw_res["submit_ts"]
                        with st.spinner("Verifying and updating password..."):
                            ok, msg = sec.change_password(
                                user_em,
                                pw_res.get("current_pw", ""),
                                pw_res.get("new_pw", ""),
                                pw_res.get("confirm_pw", ""),
                                cur_sid,
                                bool(st.session_state.get("authenticated", False)),
                            )
                        if ok:
                            st.session_state.sec_pw_updated = True
                            st.success(msg)
                        else:
                            st.error(msg)

            # 2. TWO-FACTOR AUTHENTICATION (3-step guide)
            elif cur_tb == "Two-Factor Auth":
                if not sec_state["totp_enabled"]:
                    s1, s2, s3 = st.columns(3)
                    s1.info("**Step 1 · Scan**\nGenerate & scan QR in your authenticator app")
                    s2.info("**Step 2 · Enter Code**\nVerify the 6-digit code")
                    s3.info("**Step 3 · Save Backups**\nStore your one-time recovery codes")

                    if st.button("Step 1: Generate 2FA QR Code", key="sec_start_2fa", type="primary"):
                        secret_b32, uri, qr_url = sec.generate_pending_totp(user_em)
                        st.session_state.pending_totp = (secret_b32, uri, qr_url)
                        st.rerun()

                    if st.session_state.get("pending_totp"):
                        secret_b32, uri, qr_url = st.session_state.pending_totp
                        c_qr, c_inf = st.columns([1, 1.5])
                        with c_qr:
                            st.image(qr_url, caption="Step 1: Scan QR", width=180)
                        with c_inf:
                            st.markdown("**Manual Setup Key:**")
                            st.code(secret_b32)
                            totp_code = st.text_input("Step 2: Enter 6-digit code", max_chars=6, key="sec_enable_2fa_code")
                            if st.button("Verify & Enable 2FA", key="sec_verify_2fa_btn", type="primary", use_container_width=True):
                                with st.spinner("Verifying authenticator code..."):
                                    ok, msg, backups = sec.enable_totp(
                                        user_em, secret_b32, totp_code,
                                        bool(st.session_state.get("authenticated", False)),
                                    )
                                if ok:
                                    st.session_state.pop("pending_totp", None)
                                    st.session_state.new_backup_codes = backups
                                    cfg["two_factor"] = True
                                    _save_persisted_settings()
                                    st.success(msg)
                                    st.rerun()
                                else:
                                    st.error(msg)
                else:
                    st.success("Two-Factor Authentication is **ENABLED**.")
                    if st.session_state.get("new_backup_codes"):
                        st.warning("Step 3: Save these one-time backup codes now:")
                        st.code("\n".join(st.session_state.new_backup_codes))
                    with st.form("sec_disable_2fa_form"):
                        st.markdown("**Turn Off 2FA** *(requires password and authenticator/backup code)*")
                        off_pw = st.text_input("Current Password", type="password", key="sec_off_pw")
                        off_code = st.text_input("6-digit Authenticator Code or Backup Code", key="sec_off_code")
                        if st.form_submit_button("Turn Off 2FA", use_container_width=True):
                            with st.spinner("Verifying credentials..."):
                                ok, msg = sec.disable_totp(
                                    user_em, off_pw, off_code,
                                    bool(st.session_state.get("authenticated", False)),
                                )
                            if ok:
                                cfg["two_factor"] = False
                                st.session_state.pop("new_backup_codes", None)
                                _save_persisted_settings()
                                st.success(msg)
                                st.rerun()
                            else:
                                st.error(msg)

            # 3. PROFILE PRIVACY (selectable cards + live preview of what others see)
            elif cur_tb == "Profile Privacy":
                cur_vis = sec_state["visibility"] if sec_state["visibility"] in ("Private", "Public") else "Private"
                vc1, vc2 = st.columns(2)
                with vc1:
                    if st.button(
                        "🔒 Private (Default)\nOnly you can see your profile & stats",
                        key="vis_btn_private",
                        type="primary" if cur_vis == "Private" else "secondary",
                        use_container_width=True,
                    ):
                        ok, msg = sec.set_profile_visibility(user_em, "Private", bool(st.session_state.get("authenticated", False)))
                        if ok:
                            cfg["profile_visibility"] = "Private"
                            _save_persisted_settings()
                            st.toast(msg)
                            st.rerun()
                with vc2:
                    if st.button(
                        "🌐 Public\nOther Eduverse learners can view your profile",
                        key="vis_btn_public",
                        type="primary" if cur_vis == "Public" else "secondary",
                        use_container_width=True,
                    ):
                        ok, msg = sec.set_profile_visibility(user_em, "Public", bool(st.session_state.get("authenticated", False)))
                        if ok:
                            cfg["profile_visibility"] = "Public"
                            _save_persisted_settings()
                            st.toast(msg)
                            st.rerun()

                st.markdown("**Preview: What other Eduverse learners see**")
                if cur_vis == "Private":
                    st.info(f"🔒 **{st.session_state.user_name}**'s profile is **Private**. Other learners cannot view your XP, streak, or achievements.")
                else:
                    st.success(f"🌐 **{st.session_state.user_name}** · {st.session_state.xp:,} XP · {st.session_state.streak}-day streak (Publicly visible)")

            # 4. DEVICES (filterable cards + confirmation)
            elif cur_tb == "Devices":
                dev_filter = st.selectbox("Filter devices", ["All", "Current Device", "Other Devices"], key="sec_dev_filter")
                other_cnt = sum(1 for s in sessions if s["session_id"] != cur_sid)
                if other_cnt > 0:
                    if st.session_state.get("confirm_signout_all_devs"):
                        c_y, c_n = st.columns(2)
                        with c_y:
                            if st.button("Confirm Sign Out All Others", key="do_so_all", type="primary", use_container_width=True):
                                cnt = sec.revoke_other_sessions(user_em, cur_sid, bool(st.session_state.get("authenticated", False)))
                                st.session_state.confirm_signout_all_devs = False
                                st.success(f"Signed out {cnt} other device(s).")
                                st.rerun()
                        with c_n:
                            if st.button("Cancel", key="cancel_so_all", use_container_width=True):
                                st.session_state.confirm_signout_all_devs = False
                                st.rerun()
                    else:
                        if st.button("Sign out all other devices", key="sec_signout_others", type="primary", use_container_width=True):
                            st.session_state.confirm_signout_all_devs = True
                            st.rerun()

                for s in sessions:
                    is_me = s["session_id"] == cur_sid
                    if dev_filter == "Current Device" and not is_me:
                        continue
                    if dev_filter == "Other Devices" and is_me:
                        continue
                    last_str = "Active now" if is_me else time.strftime("%Y-%m-%d %H:%M", time.localtime(s["last_active"]))
                    with st.container(border=True):
                        c_info, c_act = st.columns([3, 1.3])
                        with c_info:
                            badge = "🟢 This device" if is_me else "💻"
                            st.markdown(f"{badge} **{s['device']} · {s['browser']}**\n\n{s['location']} · `{last_str}`")
                        with c_act:
                            if not is_me:
                                if st.session_state.get(f"confirm_rev_{s['session_id']}"):
                                    if st.button("Confirm Revoke", key=f"do_rev_{s['session_id']}", type="primary", use_container_width=True):
                                        ok, msg = sec.revoke_session(user_em, s["session_id"], bool(st.session_state.get("authenticated", False)))
                                        st.session_state.pop(f"confirm_rev_{s['session_id']}", None)
                                        if ok:
                                            st.success(msg)
                                        st.rerun()
                                else:
                                    if st.button("Revoke", key=f"ask_rev_{s['session_id']}", use_container_width=True):
                                        st.session_state[f"confirm_rev_{s['session_id']}"] = True
                                        st.rerun()

            # 5. LOGIN ACTIVITY (filterable cards + "This wasn't me")
            elif cur_tb == "Login Activity":
                log_filter = st.selectbox("Filter activity", ["All", "Success", "Failed"], key="sec_log_filter")
                shown_logs = [r for r in logs if log_filter == "All" or r["status"] == log_filter]
                if not shown_logs:
                    st.info("No matching login activity recorded.")
                else:
                    if st.button("🚨 This wasn't me — Sign out other devices & change password", key="sec_wasnt_me", type="primary", use_container_width=True):
                        sec.revoke_other_sessions(user_em, cur_sid, bool(st.session_state.get("authenticated", False)))
                        st.session_state.sec_jump_password_msg = True
                        st.session_state.sec_active_tab = "Password"
                        st.rerun()
                    for row in shown_logs:
                        ts_str = time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(row["created_at"]))
                        ico = "✅" if row["status"] == "Success" else "❌"
                        with st.container(border=True):
                            st.markdown(f"{ico} **{row['status']}** — {row['device']} · {row['browser']} ({row['location']}) · `{ts_str}`")

            # 6. DATA AND ACCOUNT (Export progress + separate red Danger Zone)
            elif cur_tb == "Data & Account":
                safe_settings = {k: v for k, v in cfg.items() if k not in ("pw_hash", "totp_secret", "backup_hashes")}
                export_payload = {
                    "user": {
                        "name": st.session_state.user_name,
                        "email": st.session_state.user_email,
                        "xp": st.session_state.xp,
                        "streak": st.session_state.streak,
                        "visibility": sec_state["visibility"],
                    },
                    "settings": safe_settings,
                    "completed_lessons": st.session_state.completed_lessons,
                    "quiz_history": st.session_state.quiz_history,
                    "login_activity": sec.list_login_activity(user_em, limit=25),
                }
                st.markdown("**Export Your Data**")
                st.caption("Downloads only your account data as JSON (password hashes and secrets are excluded).")
                st.download_button(
                    "⬇️ Export My Data (JSON)",
                    json.dumps(export_payload, indent=2),
                    file_name="eduverse_my_data.json",
                    mime="application/json",
                    use_container_width=True,
                )

                st.divider()
                st.markdown(
                    '<div style="border:2px solid #EF4444;border-radius:14px;padding:1rem;background:rgba(239,68,68,0.12);margin-bottom:0.75rem;">'
                    '<strong style="color:#EF4444;">⚠️ Danger Zone — Delete Account</strong><br>'
                    '<span style="font-size:0.85rem;">This permanently removes your account, sessions, achievements, and saved data.</span>'
                    '</div>',
                    unsafe_allow_html=True,
                )
                confirm_del = st.checkbox("I understand deleting my account is permanent.", key="sec_del_chk")
                del_pw = st.text_input("Confirm Password", type="password", key="sec_del_pw")
                del_word = st.text_input("Type DELETE to confirm", key="sec_del_word")
                if st.button("Delete Account Permanently", key="sec_del_btn", type="secondary", use_container_width=True):
                    if not confirm_del:
                        st.error("Please check the confirmation box first.")
                    else:
                        with st.spinner("Deleting account and all data..."):
                            ok, msg = sec.delete_user_account(
                                user_em, del_pw, del_word,
                                bool(st.session_state.get("authenticated", False)),
                            )
                        if ok:
                            if SETTINGS_STORE_PATH.exists():
                                SETTINGS_STORE_PATH.unlink()
                            st.session_state.authenticated = False
                            st.warning(msg)
                            st.rerun()
                        else:
                            st.error(msg)
            st.markdown("</div>", unsafe_allow_html=True)

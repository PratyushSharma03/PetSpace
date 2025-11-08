"""
Dog image analysis via Groq Vision (OpenAI-compatible API).
Outputs EXACTLY five sections as bold headings followed by short paragraphs:

**Breed:** <2–4 sentences>
**Estimated Age & Weight:** <2–4 sentences>
**Potential Health Indicators:** <2–4 sentences>
**Mood/Temperament:** <2–4 sentences>
**Training Tip:** <2–4 sentences>
"""

import os
import io
import re
import base64
import traceback
from typing import Tuple, Dict, List

from dotenv import load_dotenv
from PIL import Image
import httpx

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY not set in .env")

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
# e.g., meta-llama/llama-4-scout-17b-16e-instruct
GROQ_VISION_MODEL = os.getenv("GROQ_VISION_MODEL", "meta-llama/llama-4-scout-17b-16e-instruct")

REQUIRED_HEADINGS = [
    "Breed",
    "Estimated Age & Weight",
    "Potential Health Indicators",
    "Mood/Temperament",
    "Training Tip",
]

def _log(tag: str, **kv):
    def _fmt(v):
        if isinstance(v, (bytes, bytearray)): return f"<bytes:{len(v)}>"
        s = str(v);  return s if len(s) <= 300 else s[:297] + "..."
    print(f"VDBG {tag} " + " ".join(f"{k}={_fmt(v)}" for k, v in kv.items()))

# ---------- image utils ----------
def _to_rgb_bytes_and_mime(uploaded: bytes) -> Tuple[bytes, str]:
    img = Image.open(io.BytesIO(uploaded))
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")
    out = io.BytesIO()
    img.save(out, format="PNG", optimize=True)
    return out.getvalue(), "image/png"

def _as_data_url(img_bytes: bytes, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(img_bytes).decode('utf-8')}"

# ---------- prompting ----------
SYSTEM_PROMPT = (
    "You are PetSpace, a friendly and precise dog-care assistant.\n"
    "Analyze the photo and the user's short prompt.\n\n"
    "Return EXACTLY FIVE SECTIONS in this order. Each section MUST be a short paragraph (2–4 crisp sentences), "
    "never bullets, tables, or extra notes. Use these bold headings on their own line with a colon, followed by the paragraph:\n"
    "**Breed:**\n"
    "**Estimated Age & Weight:**\n"
    "**Potential Health Indicators:**\n"
    "**Mood/Temperament:**\n"
    "**Training Tip:**\n"
    "Be clear, measured, and non-alarmist. If uncertain, provide likely options."
)

def _format_user_prompt(user_prompt: str) -> str:
    up = (user_prompt or "").strip() or "Analyze this dog photo."
    return f"{up}\n\nFollow the exact format above—five sections, each a 2–4 sentence paragraph. No bullets."

# ---------- post-formatting to paragraphs ----------
_heading_re = re.compile(r"\*\*(.+?)\s*:\*\*", re.IGNORECASE)

def _to_sentences(text: str) -> List[str]:
    text = text.strip()
    if not text:
        return []
    # If model returned bullets, strip them first
    lines = [re.sub(r"^[-*•]\s*", "", ln.strip()) for ln in text.splitlines() if ln.strip()]
    text = " ".join(lines)
    # Light sentence split
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])", text)
    out = [p.strip() for p in parts if p.strip()]
    if not out:
        out = [text]
    return out

def _coerce_paragraph(text: str, min_s: int = 2, max_s: int = 4) -> str:
    sents = _to_sentences(text)
    if len(sents) < min_s:
        # If too short, just keep what we have
        pass
    return " ".join(sents[:max_s])

def _parse_sections_to_paragraphs(raw: str) -> Dict[str, str]:
    sections: Dict[str, str] = {}
    matches = list(_heading_re.finditer(raw))
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(raw)
        name = m.group(1).strip().replace("*", "")
        body = raw[start:end].strip()
        # Try to map loosely to a required heading
        mapped = None
        for req in REQUIRED_HEADINGS:
            if req.lower() in name.lower() or name.lower() in req.lower():
                mapped = req; break
        if mapped:
            sections[mapped] = _coerce_paragraph(body)

    # ensure all sections exist
    for req in REQUIRED_HEADINGS:
        if req not in sections or not sections[req].strip():
            sections[req] = "Not enough visual information to determine confidently."
    return sections

def _render_paragraphs(sections: Dict[str, str]) -> str:
    # Two newlines between sections makes Markdown render like your screenshot
    return "\n\n".join([f"**{name}:** {sections[name]}" for name in REQUIRED_HEADINGS])

# ---------- Groq call ----------
def _groq_vision_analyze(data_url: str, user_prompt: str, temperature: float = 0.1, timeout_s: float = 60.0, max_tokens: int = 700) -> str:
    headers = {"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}
    payload = {
        "model": GROQ_VISION_MODEL,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user",
             "content": [
                 {"type": "text", "text": _format_user_prompt(user_prompt)},
                 {"type": "image_url", "image_url": {"url": data_url}},
             ],
            },
        ],
    }
    with httpx.Client(timeout=timeout_s) as client:
        resp = client.post(GROQ_API_URL, headers=headers, json=payload)
    if resp.status_code != 200:
        _log("groq_bad_status", status=resp.status_code, body=resp.text)
        resp.raise_for_status()
    j = resp.json()
    try:
        return j["choices"][0]["message"]["content"].strip()
    except Exception:
        _log("groq_parse_err", sample=j)
        return ""

# ---------- entrypoint ----------
def analyze_image_with_prompt(image_data: bytes, prompt: str) -> str:
    try:
        img_bytes, mime = _to_rgb_bytes_and_mime(image_data)
        data_url = _as_data_url(img_bytes, mime)
        _log("start", model=GROQ_VISION_MODEL, mime=mime)

        raw = _groq_vision_analyze(data_url=data_url, user_prompt=prompt)
        _log("raw_len", n=len(raw))

        sections = _parse_sections_to_paragraphs(raw or "")
        final_text = _render_paragraphs(sections)

        _log("done", ok=bool(final_text), size=len(final_text or ""))
        return final_text or "Sorry, I couldn't analyze that image."
    except Exception as e:
        _log("fatal", err="".join(traceback.format_exception_only(type(e), e)).strip())
        return "Sorry, I encountered an error trying to analyze the image."

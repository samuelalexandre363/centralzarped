#!/usr/bin/env python3
"""
Instagram Reels Video Processor

Pipeline:
1. Download reel from Instagram URL using yt-dlp
2. Detect the actual video content area using frame-difference motion detection
3. Crop the video to just the content area
4. Compose a new video with: background + logo + top text + cropped video + bottom text
"""

import sys
import os
import json
import subprocess
import tempfile
import uuid
import textwrap
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

# FFmpeg binary from imageio-ffmpeg
try:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
    FFMPEG = "ffmpeg"

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
FONTS_DIR = os.path.join(PROJECT_DIR, "public", "fonts")
TMP_DIR = os.path.join(PROJECT_DIR, "tmp")

FONT_REGULAR = os.path.join(FONTS_DIR, "LiberationSans-Regular.ttf")
FONT_BOLD = os.path.join(FONTS_DIR, "LiberationSans-Bold.ttf")

# Output canvas size (standard reel)
CANVAS_W = 1080
CANVAS_H = 1920


def download_reel(url: str, output_dir: str) -> str:
    """Download Instagram reel using yt-dlp. Returns path to downloaded video."""
    output_path = os.path.join(output_dir, "original.mp4")
    cmd = [
        sys.executable, "-m", "yt_dlp",
        "--no-warnings",
        "-f", "best[ext=mp4]/best",
        "-o", output_path,
        "--no-playlist",
        "--no-check-certificates",
        url,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if result.returncode != 0:
        raise RuntimeError(f"yt-dlp failed: {result.stderr}")
    if not os.path.exists(output_path):
        # yt-dlp sometimes adds extension
        for f in os.listdir(output_dir):
            if f.startswith("original") and f.endswith((".mp4", ".webm", ".mkv")):
                output_path = os.path.join(output_dir, f)
                break
    if not os.path.exists(output_path):
        raise RuntimeError(f"Downloaded file not found. yt-dlp output: {result.stdout}")
    return output_path


def get_video_info(video_path: str) -> dict:
    """Get video dimensions and duration using ffprobe."""
    cmd = [
        FFMPEG.replace("ffmpeg", "ffprobe") if "ffprobe" not in FFMPEG else FFMPEG,
    ]
    # Use ffmpeg -i to get info since ffprobe might not be available
    cmd = [FFMPEG, "-i", video_path, "-f", "null", "-"]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    # Parse from stderr (ffmpeg outputs info to stderr)
    stderr = result.stderr

    # Extract dimensions
    import re
    match = re.search(r"(\d{2,5})x(\d{2,5})", stderr)
    width, height = (1080, 1920)
    if match:
        width, height = int(match.group(1)), int(match.group(2))

    # Extract duration
    dur_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+)\.(\d+)", stderr)
    duration = 10.0
    if dur_match:
        h, m, s, ms = dur_match.groups()
        duration = int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 100

    return {"width": width, "height": height, "duration": duration}


def extract_frame(video_path: str, timestamp: float, output_path: str) -> str:
    """Extract a single frame from the video at the given timestamp."""
    cmd = [
        FFMPEG, "-y",
        "-ss", str(timestamp),
        "-i", video_path,
        "-vframes", "1",
        "-q:v", "2",
        output_path,
    ]
    subprocess.run(cmd, capture_output=True, timeout=30)
    return output_path


def detect_video_area(video_path: str, work_dir: str) -> tuple:
    """
    Detect the actual video content area within the reel using motion detection.

    Approach: Extract frames at different timestamps and compute frame differences.
    The actual video content will show motion (pixel changes), while background
    and text overlays remain static.

    Returns: (x, y, w, h) bounding box of the detected video area.
    """
    info = get_video_info(video_path)
    duration = info["duration"]
    vid_w, vid_h = info["width"], info["height"]

    # Extract frames at 20%, 40%, 60%, 80% of duration
    timestamps = [duration * p for p in [0.2, 0.35, 0.5, 0.65, 0.8]]
    frames = []
    for i, ts in enumerate(timestamps):
        frame_path = os.path.join(work_dir, f"frame_{i}.jpg")
        extract_frame(video_path, ts, frame_path)
        if os.path.exists(frame_path):
            frame = cv2.imread(frame_path, cv2.IMREAD_GRAYSCALE)
            if frame is not None:
                frames.append(frame)

    if len(frames) < 2:
        # Fallback: return center area
        margin_x = int(vid_w * 0.04)
        margin_y = int(vid_h * 0.25)
        return (margin_x, margin_y, vid_w - 2 * margin_x, int(vid_h * 0.5))

    # Compute cumulative motion mask from all frame pairs
    motion_mask = np.zeros_like(frames[0], dtype=np.float32)
    for i in range(len(frames) - 1):
        diff = cv2.absdiff(frames[i], frames[i + 1])
        motion_mask += diff.astype(np.float32)

    # Normalize
    motion_mask = (motion_mask / motion_mask.max() * 255).astype(np.uint8) if motion_mask.max() > 0 else motion_mask.astype(np.uint8)

    # Threshold to get binary mask
    _, binary = cv2.threshold(motion_mask, 15, 255, cv2.THRESH_BINARY)

    # Morphological operations to clean up
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 15))
    binary = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel, iterations=3)
    binary = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel, iterations=2)

    # Dilate to connect nearby regions
    dilate_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (30, 30))
    binary = cv2.dilate(binary, dilate_kernel, iterations=2)

    # Find contours
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    if not contours:
        # Fallback: use row/column analysis
        return _detect_by_variance(frames, vid_w, vid_h)

    # Find the largest contour by area
    largest = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(largest)

    # Validate: the detected area should be at least 10% of the frame
    min_area = vid_w * vid_h * 0.10
    if w * h < min_area:
        # Try merging all contours
        all_points = np.vstack(contours)
        x, y, w, h = cv2.boundingRect(all_points)

    # Still too small? Use variance-based detection
    if w * h < min_area:
        return _detect_by_variance(frames, vid_w, vid_h)

    # Add small padding
    pad = 4
    x = max(0, x - pad)
    y = max(0, y - pad)
    w = min(vid_w - x, w + 2 * pad)
    h = min(vid_h - y, h + 2 * pad)

    # Ensure even dimensions (required by many codecs)
    w = w - (w % 2)
    h = h - (h % 2)

    return (x, y, w, h)


def _detect_by_variance(frames: list, vid_w: int, vid_h: int) -> tuple:
    """Fallback detection using per-row and per-column variance analysis."""
    frame = frames[len(frames) // 2]

    # Calculate row-wise variance
    row_var = np.var(frame.astype(np.float32), axis=1)
    # Calculate column-wise variance
    col_var = np.var(frame.astype(np.float32), axis=0)

    # Find rows/cols with variance above threshold
    row_thresh = np.percentile(row_var, 30)
    col_thresh = np.percentile(col_var, 30)

    active_rows = np.where(row_var > row_thresh)[0]
    active_cols = np.where(col_var > col_thresh)[0]

    if len(active_rows) < 10 or len(active_cols) < 10:
        # Ultra fallback
        margin_x = int(vid_w * 0.04)
        margin_y = int(vid_h * 0.25)
        return (margin_x, margin_y, vid_w - 2 * margin_x, int(vid_h * 0.5))

    y = int(active_rows[0])
    h = int(active_rows[-1] - y)
    x = int(active_cols[0])
    w = int(active_cols[-1] - x)

    w = w - (w % 2)
    h = h - (h % 2)

    return (x, y, w, h)


def crop_video(video_path: str, crop_box: tuple, output_path: str) -> str:
    """Crop the video to the given bounding box."""
    x, y, w, h = crop_box
    cmd = [
        FFMPEG, "-y",
        "-i", video_path,
        "-vf", f"crop={w}:{h}:{x}:{y}",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-c:a", "aac",
        "-b:a", "128k",
        output_path,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg crop failed: {result.stderr}")
    return output_path


def wrap_text(text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list:
    """Word-wrap text to fit within max_width pixels."""
    words = text.split()
    lines = []
    current_line = ""

    for word in words:
        test_line = f"{current_line} {word}".strip() if current_line else word
        bbox = font.getbbox(test_line)
        line_width = bbox[2] - bbox[0]
        if line_width <= max_width:
            current_line = test_line
        else:
            if current_line:
                lines.append(current_line)
            current_line = word
    if current_line:
        lines.append(current_line)

    return lines


def create_background_frame(
    logo_path: str | None,
    top_text: str,
    bottom_text: str,
    video_area: tuple,
    bg_color: str = "#E8F4F8",
    text_color: str = "#1a1a1a",
    top_font_size: int = 42,
    bottom_font_size: int = 32,
) -> Image.Image:
    """
    Create a single background frame image with logo, texts, and a placeholder
    for where the video will go.

    Args:
        logo_path: Path to logo image file
        top_text: Text to display above the video
        bottom_text: Text to display below the video
        video_area: (x, y, w, h) where the cropped video will be placed
        bg_color: Background color hex
        text_color: Text color hex
    Returns:
        PIL Image of the background frame
    """
    img = Image.new("RGB", (CANVAS_W, CANVAS_H), bg_color)
    draw = ImageDraw.Draw(img)

    padding = 50
    content_width = CANVAS_W - 2 * padding

    try:
        font_bold = ImageFont.truetype(FONT_BOLD, top_font_size)
        font_regular = ImageFont.truetype(FONT_REGULAR, bottom_font_size)
    except (OSError, IOError):
        font_bold = ImageFont.load_default()
        font_regular = ImageFont.load_default()

    y_cursor = 60

    # Draw logo
    if logo_path and os.path.exists(logo_path):
        try:
            logo = Image.open(logo_path).convert("RGBA")
            # Scale logo to fit: max height 100px, max width content_width
            logo_max_h = 100
            logo_max_w = content_width
            ratio = min(logo_max_w / logo.width, logo_max_h / logo.height)
            new_w = int(logo.width * ratio)
            new_h = int(logo.height * ratio)
            logo = logo.resize((new_w, new_h), Image.LANCZOS)
            logo_x = (CANVAS_W - new_w) // 2
            img.paste(logo, (logo_x, y_cursor), logo if logo.mode == "RGBA" else None)
            y_cursor += new_h + 30
        except Exception:
            y_cursor += 30

    # Draw top text (bold, word-wrapped)
    if top_text.strip():
        lines = wrap_text(top_text, font_bold, content_width)
        for line in lines:
            bbox = font_bold.getbbox(line)
            line_w = bbox[2] - bbox[0]
            line_h = bbox[3] - bbox[1]
            x_pos = (CANVAS_W - line_w) // 2
            draw.text((x_pos, y_cursor), line, fill=text_color, font=font_bold)
            y_cursor += line_h + 12

    # The video area is placed after the text
    # video_area tuple is (vx, vy, vw, vh) — the position on the canvas
    vid_x, vid_y, vid_w, vid_h = video_area

    # Draw bottom text below the video area
    y_cursor = vid_y + vid_h + 30
    if bottom_text.strip():
        lines = wrap_text(bottom_text, font_regular, content_width)
        for line in lines:
            bbox = font_regular.getbbox(line)
            line_w = bbox[2] - bbox[0]
            line_h = bbox[3] - bbox[1]
            x_pos = (CANVAS_W - line_w) // 2
            draw.text((x_pos, y_cursor), line, fill=text_color, font=font_regular)
            y_cursor += line_h + 10

    return img


def calculate_layout(
    logo_path: str | None,
    top_text: str,
    bottom_text: str,
    cropped_w: int,
    cropped_h: int,
    top_font_size: int = 42,
    bottom_font_size: int = 32,
) -> tuple:
    """
    Calculate the optimal layout positioning for all elements.
    Returns (video_x, video_y, video_w, video_h) on the canvas.
    """
    padding = 50
    content_width = CANVAS_W - 2 * padding

    try:
        font_bold = ImageFont.truetype(FONT_BOLD, top_font_size)
        font_regular = ImageFont.truetype(FONT_REGULAR, bottom_font_size)
    except (OSError, IOError):
        font_bold = ImageFont.load_default()
        font_regular = ImageFont.load_default()

    y_cursor = 60

    # Logo height
    if logo_path and os.path.exists(logo_path):
        try:
            logo = Image.open(logo_path)
            logo_max_h = 100
            ratio = min(content_width / logo.width, logo_max_h / logo.height)
            y_cursor += int(logo.height * ratio) + 30
        except Exception:
            y_cursor += 30
    else:
        y_cursor += 20

    # Top text height
    if top_text.strip():
        lines = wrap_text(top_text, font_bold, content_width)
        for line in lines:
            bbox = font_bold.getbbox(line)
            line_h = bbox[3] - bbox[1]
            y_cursor += line_h + 12
        y_cursor += 20  # gap after text

    # Bottom text height
    bottom_height = 0
    if bottom_text.strip():
        lines = wrap_text(bottom_text, font_regular, content_width)
        for line in lines:
            bbox = font_regular.getbbox(line)
            line_h = bbox[3] - bbox[1]
            bottom_height += line_h + 10
        bottom_height += 30  # gap before text

    # Available space for video
    available_height = CANVAS_H - y_cursor - bottom_height - 60  # 60px bottom padding

    # Scale video to fit
    video_aspect = cropped_w / cropped_h
    video_w = content_width
    video_h = int(video_w / video_aspect)

    if video_h > available_height:
        video_h = available_height
        video_w = int(video_h * video_aspect)

    # Ensure even dimensions
    video_w = video_w - (video_w % 2)
    video_h = video_h - (video_h % 2)

    # Center horizontally
    video_x = (CANVAS_W - video_w) // 2
    video_y = y_cursor

    return (video_x, video_y, video_w, video_h)


def compose_final_video(
    cropped_video_path: str,
    logo_path: str | None,
    top_text: str,
    bottom_text: str,
    output_path: str,
    bg_color: str = "#E8F4F8",
    text_color: str = "#1a1a1a",
    top_font_size: int = 42,
    bottom_font_size: int = 32,
) -> str:
    """
    Compose the final video with background, logo, texts, and cropped video.
    """
    # Get cropped video dimensions
    info = get_video_info(cropped_video_path)
    cropped_w, cropped_h = info["width"], info["height"]

    # Calculate layout
    vid_x, vid_y, vid_w, vid_h = calculate_layout(
        logo_path, top_text, bottom_text, cropped_w, cropped_h,
        top_font_size, bottom_font_size,
    )

    # Create background frame
    bg_frame = create_background_frame(
        logo_path, top_text, bottom_text,
        (vid_x, vid_y, vid_w, vid_h),
        bg_color, text_color, top_font_size, bottom_font_size,
    )

    # Save background as image
    work_dir = os.path.dirname(output_path)
    bg_path = os.path.join(work_dir, "background.png")
    bg_frame.save(bg_path, "PNG")

    # Use FFmpeg to overlay the cropped video onto the background
    # The background is a static image that becomes the video background
    # The cropped video is scaled and positioned at (vid_x, vid_y)
    filter_complex = (
        f"[1:v]scale={vid_w}:{vid_h}:flags=lanczos[scaled];"
        f"[0:v][scaled]overlay={vid_x}:{vid_y}:shortest=1[outv]"
    )

    cmd = [
        FFMPEG, "-y",
        "-loop", "1",
        "-i", bg_path,           # Input 0: background image (looped)
        "-i", cropped_video_path,  # Input 1: cropped video
        "-filter_complex", filter_complex,
        "-map", "[outv]",
        "-map", "1:a?",           # Copy audio from cropped video if present
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "20",
        "-c:a", "aac",
        "-b:a", "128k",
        "-shortest",
        "-pix_fmt", "yuv420p",
        output_path,
    ]

    result = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg compose failed: {result.stderr}")

    return output_path


def process_reel(params: dict) -> dict:
    """
    Main processing pipeline.

    params:
        url: Instagram reel URL
        logo_path: Path to logo image (optional)
        top_text: Text above the video
        bottom_text: Text below the video
        bg_color: Background color hex (default: #E8F4F8)
        text_color: Text color hex (default: #1a1a1a)
        top_font_size: Font size for top text (default: 42)
        bottom_font_size: Font size for bottom text (default: 32)

    Returns dict with:
        output_path: Path to the final composed video
        crop_box: Detected video area (x, y, w, h)
    """
    url = params["url"]
    logo_path = params.get("logo_path")
    top_text = params.get("top_text", "")
    bottom_text = params.get("bottom_text", "")
    bg_color = params.get("bg_color", "#E8F4F8")
    text_color = params.get("text_color", "#1a1a1a")
    top_font_size = params.get("top_font_size", 42)
    bottom_font_size = params.get("bottom_font_size", 32)

    # Create unique work directory
    job_id = str(uuid.uuid4())[:8]
    work_dir = os.path.join(TMP_DIR, job_id)
    os.makedirs(work_dir, exist_ok=True)

    try:
        # Step 1: Download
        print(json.dumps({"step": "downloading", "progress": 10}), flush=True)
        video_path = download_reel(url, work_dir)

        # Step 2: Detect video area
        print(json.dumps({"step": "detecting", "progress": 30}), flush=True)
        crop_box = detect_video_area(video_path, work_dir)
        print(json.dumps({
            "step": "detected",
            "crop_box": list(crop_box),
            "progress": 50,
        }), flush=True)

        # Step 3: Crop video
        print(json.dumps({"step": "cropping", "progress": 60}), flush=True)
        cropped_path = os.path.join(work_dir, "cropped.mp4")
        crop_video(video_path, crop_box, cropped_path)

        # Step 4: Compose final video
        print(json.dumps({"step": "composing", "progress": 75}), flush=True)
        output_path = os.path.join(work_dir, "final.mp4")
        compose_final_video(
            cropped_path,
            logo_path,
            top_text,
            bottom_text,
            output_path,
            bg_color,
            text_color,
            top_font_size,
            bottom_font_size,
        )

        print(json.dumps({"step": "done", "progress": 100}), flush=True)

        return {
            "success": True,
            "output_path": output_path,
            "job_id": job_id,
            "crop_box": list(crop_box),
        }

    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "job_id": job_id,
        }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: process_reel.py <json_params>"}))
        sys.exit(1)

    params = json.loads(sys.argv[1])
    result = process_reel(params)
    # Final output line is the result JSON
    print("RESULT:" + json.dumps(result))

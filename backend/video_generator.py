"""
Video Generator for Chapter 1 Concepts
Generates educational videos with dialogue, images, and TTS for each concept
"""

import os
import json
import asyncio
import requests
from pathlib import Path
from io import BytesIO
from PIL import Image
from moviepy import ImageClip, AudioFileClip, concatenate_videoclips
import edge_tts
import imageio_ffmpeg
from dotenv import load_dotenv

load_dotenv()
os.environ["IMAGEIO_FFMPEG_EXE"] = imageio_ffmpeg.get_ffmpeg_exe()

# ── Ollama (local LLM) ────────────────────────────────────────
OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434")
OLLAMA_MODEL   = os.getenv("OLLAMA_MODEL",   "llama3")

# ── HuggingFace / FLUX (image generation) ────────────────────
HUGGINGFACE_API_KEY = os.getenv("HUGGINGFACE_API_KEY", "")
FLUX_API_URL        = "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell"

# Video output directory
OUTPUT_DIR = Path("videos")
OUTPUT_DIR.mkdir(exist_ok=True)

CONCEPTS = [
    "Biodiversity", "Nomenclature", "Identification", "Binomial Nomenclature",
    "Classification", "Taxon/Taxa", "Taxonomy", "Systematics", "Species",
    "Genus", "Family", "Order", "Class", "Phylum", "Division", "Kingdom",
    "Herbarium"
]

SECTIONS = [
    ("concept_title", "Title"),
    ("concept_definition", "Definition"),
    ("concept_diagram", "Visual Diagram"),
    ("concept_explanation", "Detailed Explanation"),
    ("concept_example", "Real-world Example"),
    ("concept_summary", "Summary")
]

SECTION_EMOJIS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣"]


def generate_dialogue_sections(concept):
    """Generate 6 dialogue sections for a concept using Ollama Llama model"""
    
    prompt = f"""Create 6 SHORT narration snippets for the biology concept '{concept}' from Chapter 1: The Living World. 
    
    Return a JSON object with these 6 keys. Keep each narration VERY SHORT (8-15 words max) - just key facts:
    {{
        "concept_title": "One sentence introducing the concept",
        "concept_definition": "One sentence defining it",
        "concept_diagram": "One sentence about visual structure",
        "concept_explanation": "One sentence explaining function",
        "concept_example": "One sentence with concrete example",
        "concept_summary": "One sentence key takeaway"
    }}
    
    Keep each narration under 15 words. Focus on facts, not descriptions.
    Return ONLY valid JSON, no markdown formatting."""
    
    try:
        # Call Ollama API
        response = requests.post(
            f"{OLLAMA_API_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False
            },
            timeout=60
        )
        
        if response.status_code == 200:
            result = response.json()
            text = result.get('response', '').strip()
            
            # Remove markdown code blocks if present
            if '```json' in text:
                # Extract JSON from markdown code block
                text = text.split('```json')[1].split('```')[0].strip()
            elif '```' in text:
                # Extract from generic code block
                parts = text.split('```')
                if len(parts) >= 2:
                    text = parts[1].strip()
            
            # Try to find JSON object in the text
            start_idx = text.find('{')
            end_idx = text.rfind('}')
            
            if start_idx != -1 and end_idx != -1:
                text = text[start_idx:end_idx + 1]
            
            dialogue = json.loads(text)
            print(f"✓ Generated dialogue from Ollama ({OLLAMA_MODEL})")
            return dialogue
        else:
            print(f"⚠ Warning: Ollama API returned {response.status_code}")
            raise Exception(f"Ollama API error: {response.status_code}")
            
    except Exception as e:
        print(f"⚠ Warning: Could not generate dialogue from Ollama: {str(e)[:100]}")
        print(f"  Using fallback dialogue content...")
        # Return fallback dialogues
        return {
            "concept_title": f"{concept} is an important biological concept.",
            "concept_definition": f"{concept} refers to a fundamental classification in biology.",
            "concept_diagram": f"A visual representation showing {concept}.",
            "concept_explanation": f"{concept} helps scientists organize and understand living organisms.",
            "concept_example": f"In nature, we see examples of {concept} all around us.",
            "concept_summary": f"{concept} is essential for understanding The Living World."
        }


def generate_image_prompts(concept, dialogues):
    """Generate 6 highly visual FLUX-optimized prompts using Ollama-generated dialogue context"""
    
    # Extract key context from Ollama-generated dialogue for each section
    prompts = {}
    
    for section_key in ["concept_title", "concept_definition", "concept_diagram", 
                        "concept_explanation", "concept_example", "concept_summary"]:
        
        dialogue_text = dialogues.get(section_key, "")
        
        # Use Ollama's dialogue content to create contextual FLUX prompts
        if section_key == "concept_title":
            prompts[section_key] = f"Beautiful vibrant nature photograph showcasing {concept}, {dialogue_text}, professional National Geographic style, stunning wildlife photography, high resolution 8K"
        
        elif section_key == "concept_definition":
            prompts[section_key] = f"Detailed macro close-up photograph illustrating {dialogue_text}, sharp focus on {concept}, nature documentary style, vivid natural colors, photorealistic, professional lighting"
        
        elif section_key == "concept_diagram":
            prompts[section_key] = f"Scientific educational diagram showing {dialogue_text}, clear visual representation of {concept}, colorful biology textbook illustration, labeled parts, professional scientific visualization"
        
        elif section_key == "concept_explanation":
            prompts[section_key] = f"Side-by-side visual comparison demonstrating {dialogue_text}, {concept} in different contexts, educational photography montage, clear visual examples, minimal text"
        
        elif section_key == "concept_example":
            prompts[section_key] = f"Stunning real-world wildlife photograph capturing {dialogue_text}, {concept} in natural habitat, BBC nature documentary style, dramatic natural lighting, ultra high quality"
        
        elif section_key == "concept_summary":
            prompts[section_key] = f"Artistic photo collage showing diverse examples of {concept}, {dialogue_text}, vibrant educational imagery, multiple visual perspectives, minimal text overlay"
    
    print(f"✓ Generated FLUX image prompts from Ollama dialogue context")
    return prompts


def generate_image_with_flux(prompt, filename):
    """
    Generate image using Black Forest Labs FLUX.1-schnell via HuggingFace API
    Receives prompts generated from Ollama dialogue content for contextual accuracy
    """
    
    # If no API key, use placeholder
    if not HUGGINGFACE_API_KEY:
        print(f"⚠ No HuggingFace API key - using placeholder image")
        return create_placeholder_image(filename, prompt)
    
    headers = {
        "Authorization": f"Bearer {HUGGINGFACE_API_KEY}"
    }
    
    payload = {
        "inputs": prompt
    }
    
    try:
        response = requests.post(FLUX_API_URL, headers=headers, json=payload, timeout=60)
        
        if response.status_code == 200:
            image = Image.open(BytesIO(response.content))
            image_path = OUTPUT_DIR / filename
            image.save(image_path)
            print(f"✓ Generated image: {filename}")
            return str(image_path)
        elif response.status_code == 503:
            print(f"⚠ Model loading (503) - using placeholder image")
            return create_placeholder_image(filename, prompt)
        else:
            print(f"⚠ API error {response.status_code} - using placeholder image")
            return create_placeholder_image(filename, prompt)
    except Exception as e:
        print(f"⚠ Error: {str(e)[:100]} - using placeholder image")
        return create_placeholder_image(filename, prompt)


def create_placeholder_image(filename, text):
    """Create a visual-focused placeholder image with minimal text"""
    from PIL import Image, ImageDraw, ImageFont
    import random
    
    # Create nature-inspired gradient background
    img = Image.new('RGB', (1280, 720), color=(34, 139, 34))
    draw = ImageDraw.Draw(img)
    
    # Create organic gradient (green to blue for nature theme)
    for y in range(720):
        ratio = y / 720
        r = int(34 + (20 - 34) * ratio)
        g = int(139 + (100 - 139) * ratio)
        b = int(34 + (150 - 34) * ratio)
        draw.rectangle([(0, y), (1280, y+1)], fill=(r, g, b))
    
    # Add visual elements (circles representing biological concepts)
    for _ in range(8):
        x = random.randint(100, 1180)
        y = random.randint(100, 620)
        radius = random.randint(30, 80)
        alpha = random.randint(20, 60)
        color = (255, 255, 255, alpha)
        draw.ellipse([x-radius, y-radius, x+radius, y+radius], fill=(255, 255, 255, 100))
    
    # Try to use better fonts for minimal text
    try:
        title_font = ImageFont.truetype("arial.ttf", 72)
    except:
        try:
            title_font = ImageFont.truetype("calibri.ttf", 72)
        except:
            title_font = ImageFont.load_default()
    
    # Draw only the concept name (extract from text if possible)
    title = "Biology Concept"
    if len(text) > 0:
        # Extract first few words as title
        words = text.split()[:3]
        title = ' '.join(words)
    
    bbox = draw.textbbox((0, 0), title, font=title_font)
    title_width = bbox[2] - bbox[0]
    title_height = bbox[3] - bbox[1]
    
    # Draw text with shadow for depth
    shadow_offset = 4
    draw.text(((1280 - title_width) // 2 + shadow_offset, (720 - title_height) // 2 + shadow_offset), 
              title, fill=(0, 50, 0), font=title_font)
    draw.text(((1280 - title_width) // 2, (720 - title_height) // 2), 
              title, fill=(255, 255, 255), font=title_font)
    
    # Add simple visual indicator at bottom
    draw.rectangle([(440, 650), (840, 660)], fill=(255, 255, 255, 200))
    
    image_path = OUTPUT_DIR / filename
    img.save(image_path)
    return str(image_path)


def generate_tts_audio(text, filename, voice_index=0):
    """Generate TTS audio using edge_tts"""
    try:
        # Ensure text is not empty
        if not text or len(text.strip()) == 0:
            print(f"⚠ Warning: Empty text for {filename}, using fallback")
            text = "Content not available"
        
        # Select voice based on index
        # edge_tts has many high-quality voices
        voices = [
            "en-US-AriaNeural",      # Female, friendly
            "en-US-GuyNeural",       # Male, professional
            "en-US-JennyNeural",     # Female, clear
            "en-GB-SoniaNeural",     # Female, British
            "en-US-ChristopherNeural",  # Male, warm
            "en-US-EricNeural"       # Male, news anchor
        ]
        
        voice = voices[voice_index % len(voices)]
        audio_path = OUTPUT_DIR / filename
        
        # Run async function synchronously
        async def generate():
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(str(audio_path))
                
        asyncio.run(generate())

        import time
        time.sleep(0.5)        
        # Verify file was created
        if not os.path.exists(audio_path):
            print(f"⚠ Error: Audio file not created: {filename}")
            return None
        
        print(f"✓ Generated audio: {filename} ({os.path.getsize(audio_path)} bytes)")
        return str(audio_path)
    except Exception as e:
        print(f"⚠ Error generating TTS for {filename}: {str(e)}")
        import traceback
        traceback.print_exc()
        return None


def create_video(concept, dialogues, image_prompts):
    """Create final video combining images and narration"""

    concept_safe = concept.replace("/", "_").replace(" ", "_")
    video_clips = []
    audio_clips = []

    print(f"\n🎬 Creating video for {concept}...")

    for idx, (section_key, section_label) in enumerate(SECTIONS):

        print(f"  Section {idx+1}: {section_label}")

        dialogue_text = dialogues.get(section_key, "")

        image_filename = f"{concept_safe}_section_{idx+1}.png"
        audio_filename = f"{concept_safe}_section_{idx+1}.mp3"

        image_prompt = image_prompts.get(section_key, "")

        image_path = generate_image_with_flux(image_prompt, image_filename)
        audio_path = generate_tts_audio(dialogue_text, audio_filename, voice_index=idx)

        if not image_path or not os.path.exists(image_path):
            print("⚠ Image missing, skipping section")
            continue

        if not audio_path or not os.path.exists(audio_path):
            print("⚠ Audio missing, skipping section")
            continue

        try:
            # Load audio
            audio_clip = AudioFileClip(audio_path)
            audio_clips.append(audio_clip)

            duration = audio_clip.duration

            print(f"  Audio duration: {duration:.2f}s")
            print("Audio fps:", audio_clip.fps)
            
            # Create video clip

            image_clip = ImageClip(image_path).with_duration(duration)

            image_clip = image_clip.with_audio(audio_clip)

            video_clips.append(image_clip)

            print(f"  ✓ Section {idx+1} added")
            clip_output = OUTPUT_DIR / f"{concept_safe}_section_{idx+1}.mp4"

            print(f"💾 Saving individual clip: {clip_output}")

            image_clip.write_videofile(
                str(clip_output),
                fps=24
            )

        except Exception as e:
            print(f"❌ Error creating clip: {e}")

    if not video_clips:
        print("❌ No clips created.")
        return None

    print("\n📦 Concatenating clips...")

    final_video = concatenate_videoclips(video_clips)

    output_path = OUTPUT_DIR / f"{concept_safe}_video.mp4"

    print(f"💾 Writing video: {output_path}")

    final_video.write_videofile(
        str(output_path),
        fps=24
    )

    # Cleanup
    final_video.close()

    for clip in video_clips:
        clip.close()

    for audio in audio_clips:
        audio.close()

    print(f"✅ Video created successfully: {output_path}")

    return str(output_path)
def generate_concept_video(concept, api_key=None):
    """Main function to generate complete video for a concept"""
    # API key is optional now since we're using Ollama locally
    # Keep parameter for backward compatibility with Flask API
    
    print(f"\n{'='*60}")
    print(f"Generating Video: {concept}")
    print(f"{'='*60}")
    
    try:
        # Step 1: Generate dialogues using Ollama
        print("\n📝 Generating dialogue sections from Ollama...")
        dialogues = generate_dialogue_sections(concept)
        print(f"✓ Generated 6 dialogue sections from Ollama ({OLLAMA_MODEL})")
        
        # Step 2: Generate FLUX image prompts linked to Ollama dialogue content
        # This links Ollama's generated text → Black Forest Labs FLUX for contextual images
        print("\n🎨 Generating FLUX image prompts from Ollama dialogue...")
        image_prompts = generate_image_prompts(concept, dialogues)
        print(f"✓ Generated 6 FLUX-optimized prompts using Ollama dialogue context")
        
        # Step 3: Create video
        print("\n🎥 Creating video with images, audio, and text...")
        video_path = create_video(concept, dialogues, image_prompts)
        
        if video_path:
            print(f"\n✅ SUCCESS! Video saved to: {video_path}")
            return video_path
        else:
            print(f"\n❌ Failed to create video")
            return None
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return None


if __name__ == "__main__":
    # Example usage
    print("Using Ollama Llama model for dialogue generation")
    print(f"Ollama API URL: {OLLAMA_API_URL}")
    print(f"Ollama Model: {OLLAMA_MODEL}")
    concept = "Classification"
    generate_concept_video(concept)

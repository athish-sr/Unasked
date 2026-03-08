# Unasked — AI-Powered Educational Platform

> An adaptive, multi-modal learning platform for NCERT Biology Chapter 1: *The Living World*. Combines local AI (Ollama/LLaMA 3), gesture control, AI-generated videos, gamified skill trees, and real-time analytics — all in a dark glassmorphism UI.

![Platform](https://img.shields.io/badge/Platform-Web-blue) ![AI](https://img.shields.io/badge/AI-LLaMA%203%20%7C%20Ollama-green) ![Frontend](https://img.shields.io/badge/Frontend-React%2018-61dafb) ![Backend](https://img.shields.io/badge/Backend-Flask%203-red) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Prerequisites](#prerequisites)
6. [Installation](#installation)
7. [Running the Application](#running-the-application)
8. [Environment Variables](#environment-variables)
9. [Learning Modes](#learning-modes)
10. [API Reference](#api-reference)
11. [Frontend Components](#frontend-components)
12. [Backend Modules](#backend-modules)
13. [Mini-Games](#mini-games)
14. [Data Files](#data-files)
15. [Architecture](#architecture)
16. [Contributing](#contributing)

---

## Overview

Unasked is a full-stack educational web app that teaches biology through six distinct learning modes. All AI inference runs locally via Ollama — no cloud LLM costs. Image generation uses HuggingFace's FLUX.1-schnell API, TTS uses Microsoft Edge TTS (free), and UI translation uses Google Translate (free widget).

---

## Features

| Module | Description |
|--------|-------------|
| 🧠 **Unflow Learning** | AI-generated adaptive stories + MCQ per concept using LLaMA 3. Flashcards, fill-in-the-blanks, matching, crossword. |
| 🎬 **Dyslexia Mode** | Triggers a full AI video pipeline per concept: Ollama dialogue → FLUX images → Edge TTS narration → MP4 video. |
| 🤲 **Gesture Mode** | MediaPipe Hands reads 6 gestures from webcam to navigate concepts and trigger voice explanations. |
| 🎮 **Gamified Path** | 6-level prerequisite skill tree. Each concept unlocks only when prerequisites are met. Earn coins, skip activities. |
| 📊 **Analytics** | Recharts dashboard (bar, line, pie) + Ollama AI chatbot for personalized feedback on your learning data. |
| ⚙️ **Settings** | 10-language UI translation via Google Translate widget. |

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2 | UI framework |
| React Router DOM | 6.20 | Client-side routing |
| Axios | 1.6 | HTTP client |
| Recharts | 3.7 | Analytics charts |
| @mediapipe/hands | 0.4 | Hand gesture detection |
| @tensorflow/tfjs | 4.22 | ML inference in browser |
| @tensorflow-models/pose-detection | 2.1 | Body pose models |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Flask | 3.0 | REST API server |
| Flask-CORS | 4.0 | Cross-origin support |
| Pillow | 10.1 | Image creation |
| MoviePy | 1.0 | Video composition |
| edge-tts | 6.1 | Microsoft Edge TTS |
| imageio-ffmpeg | 0.4 | FFmpeg bindings |
| python-dotenv | 1.0 | `.env` file loader |
| requests | 2.31 | HTTP calls to Ollama, FLUX |

### External Services

| Service | Usage | Cost |
|---------|-------|------|
| Ollama + LLaMA 3 | Local LLM inference | Free (runs locally) |
| FLUX.1-schnell (HuggingFace) | AI image generation | Free tier available |
| Google Translate | DOM-level UI translation | Free widget |
| Microsoft Edge TTS | Voice narration | Free via `edge-tts` library |

---

## Project Structure

```
att/
├── .env.example                          # Environment variable template
├── .gitignore
├── README.md
├── prerequistic_map.json                 # Skill tree dependency graph
├── unit1_content.json                    # Chapter 1 text content
├── unit1_key_terms_definitions.json      # 17+ concept term→definition pairs
│
├── backend/
│   ├── .env                              # Your actual secrets (gitignored)
│   ├── app_react.py                      # Flask REST API — 24 endpoints
│   ├── requirements.txt                  # Python dependencies
│   ├── video_generator.py                # AI video pipeline
│   └── videos/                           # Generated video output
│       └── .gitkeep
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html                    # Google Translate widget + Inter font
    └── src/
        ├── App.js                        # Root component + routing
        ├── App.css                       # Glassmorphism design system
        ├── index.js
        ├── index.css                     # Global reset + CSS variables
        ├── components/
        │   ├── Analytics.js / .css
        │   ├── ContentPage.js / .css
        │   ├── DyslexiaMode.js / .css    # "Unflow Learning" mode
        │   ├── GamifiedLearning.js / .css
        │   ├── LearningModal.js / .css
        │   ├── Settings.js / .css
        │   ├── UnflowLearning.js / .css  # "Dyslexia Mode" / video generation
        │   ├── VerticalNav.js / .css
        │   ├── VisualAudioMode.js / .css
        │   └── games/
        │       ├── CatchBall.js
        │       ├── CoinDisplay.js
        │       ├── FlappyBird.js
        │       ├── GameSelector.js / .css
        │       ├── MemoryMatch.js
        │       ├── MiniGames.css
        │       ├── Pong.js
        │       ├── SkipActivityButton.js
        │       ├── SnakeGame.js
        │       └── WhackMole.js
        ├── context/
        │   └── LanguageContext.js        # Google Translate cookie switcher
        └── services/
            └── api.js                    # Axios instance + named API calls
```

---

## Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| Node.js | 18+ | `node --version` to verify |
| Python | 3.10+ | `python --version` to verify |
| Ollama | Latest | [ollama.com/download](https://ollama.com/download) |
| FFmpeg | Any | Handled automatically by `imageio-ffmpeg` |

---

## Installation

### 1. Clone the repository
```bash
git clone <repo-url>
cd att
```

### 2. Pull the LLaMA 3 model
```bash
ollama pull llama3
```

### 3. Set up the Python backend
```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

### 4. Create your `.env` file
```bash
# Inside the backend/ directory
copy ..\.env.example .env
# Open .env and fill in your HUGGINGFACE_API_KEY
```

### 5. Set up the React frontend
```bash
cd ../frontend
npm install
```

---

## Running the Application

You need **three terminals** running simultaneously.

### Terminal 1 — Ollama (local LLM)
```bash
ollama serve
```
Runs on `http://localhost:11434`

### Terminal 2 — Flask backend
```bash
cd backend
python app_react.py
```
Runs on `http://localhost:5001`

### Terminal 3 — React frontend
```bash
cd frontend
npm start
```
Runs on `http://localhost:3001` and opens in your browser automatically.

---

## Environment Variables

File: `backend/.env` (copy from `.env.example` and fill in your values)

```env
# Ollama (local LLM)
OLLAMA_API_URL=http://localhost:11434
OLLAMA_MODEL=llama3

# HuggingFace / FLUX image generation
HUGGINGFACE_API_KEY=your_huggingface_api_key_here

# Flask backend
FLASK_PORT=5001

# React frontend
PORT=3001
```

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OLLAMA_API_URL` | No | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | No | `llama3` | LLM model name |
| `HUGGINGFACE_API_KEY` | Yes (for videos) | `""` | HuggingFace key for FLUX image generation. Without it, placeholder images are used. |
| `FLASK_PORT` | No | `5001` | Flask server port |
| `PORT` | No | `3000` | React dev server port |

---

## Learning Modes

### 🧠 Unflow Learning (`DyslexiaMode.js`)

An AI-driven storytelling approach for learners who prefer narrative over definitions.

- **17 concepts** from Chapter 1: Biodiversity → Herbarium
- Progress persisted to `localStorage`
- LLaMA 3 generates a multi-part story per concept with embedded MCQs after each part
- Five activity types per concept:

| Activity | Description |
|----------|-------------|
| **Story** | Narrative + comprehension MCQ after each part |
| **Flashcards** | Flip cards — term on front, definition on back |
| **Fill in the Blanks** | AI-generated sentence with one gap to complete |
| **Match the Following** | Click to match term ↔ definition pairs |
| **Crossword Puzzle** | Auto-generated grid with across/down clues |

- Audio via browser `SpeechSynthesisUtterance` (Web Speech API, no install needed)
- All UI text translatable when a non-English language is active

---

### 🎬 Dyslexia Mode / Video Generation (`UnflowLearning.js`)

Generates full educational videos per concept using a multi-step AI pipeline.

- **18 concepts** (includes Herbarium)
- Pipeline steps shown as live status indicators:
  1. ✅ Dialogue — LLaMA 3 generates 6 short narrations (8–15 words each)
  2. ✅ Images — FLUX.1-schnell generates 6 contextual images (1 per section)
  3. ✅ Audio — Microsoft Edge TTS voices narrate each section
  4. ✅ Video — MoviePy assembles sections into a final MP4
- Calls `POST /api/generate-video` → plays returned `.mp4` inline in the browser
- Falls back to animated placeholder images if HuggingFace API is unavailable or key is missing

**Video sections per concept:**

| # | Section | Image Style |
|---|---------|-------------|
| 1 | Title | National Geographic nature photograph |
| 2 | Definition | Macro close-up |
| 3 | Visual Diagram | Scientific educational diagram |
| 4 | Detailed Explanation | Side-by-side visual comparison |
| 5 | Real-world Example | BBC wildlife photograph |
| 6 | Summary | Artistic photo collage |

---

### 🤲 Gesture Mode (`VisualAudioMode.js`)

Hands-free learning using your webcam and MediaPipe Hands.

- Uses `@mediapipe/hands` — 21 hand landmark detection, runs entirely in the browser
- **17 concepts**, cycles forward with a gesture
- Recognised gestures and actions:

| Gesture | Action |
|---------|--------|
| ☝️ One finger up | Simple introduction via Ollama |
| 👍 Thumbs up | Detailed explanation via Ollama |
| ✌️ Two fingers (V sign) | Real-world examples via Ollama |
| 🤟 Three fingers | Advance to the next concept |
| 🖐️ Open palm | Repeat the last audio |
| ✊ Fist | Stop current audio |

- Explanations fetched from `POST /api/ollama/generate` then read aloud via `speechSynthesis`

---

### 🎮 Gamified Path (`GamifiedLearning.js`)

A 6-level prerequisite skill tree that enforces conceptual ordering.

| Level | Concepts |
|-------|---------|
| 1 | Biodiversity |
| 2 | Nomenclature, Identification, Binomial Nomenclature |
| 3 | Classification, Taxon/Taxa, Taxonomy, Systematics |
| 4 | Species, Genus, Family, Order |
| 5 | Class, Phylum, Division, Kingdom |
| 6 | Herbarium |

- Locked concepts show their prerequisite requirements when clicked
- Completing all activities for a concept → a random mini-game appears via `GameSelector`
- Winning a game awards coins (30–50 per game)
- Coins can be spent to skip activities via `SkipActivityButton`
- Progress tracked in `localStorage` via `conceptActivityProgress`

---

### 📊 Analytics (`Analytics.js`)

Progress dashboard with AI-powered personalized feedback.

- **Bar chart** — Mistakes per concept
- **Line chart** — Scores over time
- **Pie chart** — Completion rates by concept
- **AI Chatbot** — Chat with Ollama about your learning patterns via `POST /api/analytics/ai-feedback`. Maintains message history. Auto-scrolls.
- All chart data fetched from `GET /api/analytics/get`

---

### ⚙️ Settings (`Settings.js`)

UI language switching with 10 languages:

🇬🇧 English · 🇪🇸 Spanish · 🇫🇷 French · 🇩🇪 German · 🇮🇳 Hindi · 🇸🇦 Arabic · 🇨🇳 Chinese · 🇯🇵 Japanese · 🇵🇹 Portuguese · 🇷🇺 Russian

Calls `setLanguage(code)` → writes `googtrans=/en/{code}` cookie → page reloads → Google Translate processes the entire DOM automatically.

---

## API Reference

Base URL: `http://localhost:5001/api`

### Core

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server status + generated video count |
| `GET` | `/concepts` | Returns the 17-concept list |
| `GET` | `/content` | Returns `unit1_content.json` + `unit1_key_terms_definitions.json` merged |

### Video Generation

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/generate-video` | `{ "concept": "Biodiversity" }` | Runs full pipeline. Returns `{ "video_path": "..." }` |
| `GET` | `/video/<filename>` | — | Streams `.mp4` file from `backend/videos/` |

### AI / LLM Proxy

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/ollama/generate` | `{ "prompt": "...", "model": "llama3" }` | Proxies to Ollama `/api/generate` (120s timeout) |
| `POST` | `/gemini/generate` | `{ "prompt": "..." }` | Proxies to Gemini 2.5 Flash API |

### Translation

UI translation is handled entirely via the Google Translate widget injected in `public/index.html`. Language selection sets a `googtrans` cookie and triggers a page reload — no backend translation API calls are made.

### Progress

| Method | Endpoint | Params / Body | Description |
|--------|----------|---------------|-------------|
| `POST` | `/progress/save` | `{ "userId": "...", "progress": {...} }` | Saves progress dict in-memory |
| `GET` | `/progress/load` | `?userId=...` | Returns saved progress for the user |

### Coins

| Method | Endpoint | Body / Params | Description |
|--------|----------|---------------|-------------|
| `GET` | `/coins/balance` | `?userId=...` | Returns current coin balance |
| `POST` | `/coins/add` | `{ "userId", "gameType": "snake", "score": 10 }` | Awards coins by game type |
| `POST` | `/coins/spend` | `{ "userId", "activityType": "quiz", "conceptId": "..." }` | Deducts coins for activity skip |
| `POST` | `/coins/can-skip` | `{ "userId", "activityType": "quiz" }` | Returns `{ "canSkip": bool, "cost": 100, "balance": 200 }` |
| `GET` | `/coins/skip-costs` | — | Returns full skip cost table |
| `GET` | `/coins/game-rewards` | — | Returns full game reward table |

**Skip Costs:** `flipcards: 50` · `fillblanks: 50` · `matching: 75` · `crossword: 75` · `dyslexia_story: 100` · `visual_audio: 75` · `quiz: 100`

**Game Rewards:** `catch_ball: 30` · `snake: 40` · `flappy_bird: 50` · `pong: 45` · `whack_mole: 35` · `memory_match: 40`

### Analytics

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/analytics/track` | `{ "userId", "conceptId", "activityType", "score", "mistakes", "timeSpent" }` | Records one activity attempt |
| `POST` | `/analytics/complete-concept` | `{ "userId", "conceptId" }` | Marks concept as fully completed |
| `GET` | `/analytics/get` | `?userId=...` | Returns full analytics with computed metrics per concept |
| `POST` | `/analytics/ai-feedback` | `{ "userId", "message", "history": [...] }` | Ollama generates personalized feedback from analytics data |

### Error Logging

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/errors/log` | `{ "userId", "error": {...} }` | Appends error entry in-memory |
| `GET` | `/errors/get` | `?userId=...` | Returns error log for the user |

> **Note:** All in-memory stores (progress, coins, analytics, errors, translation cache) reset on server restart. There is no database. `userId` is managed client-side.

---

## Frontend Components

### `App.js`
Root component. Wraps everything in `<LanguageProvider>` + `<Router>`. `currentMode` state controls which learning component renders. Route `/` redirects to `/learn`.

### `VerticalNav.js`
Fixed left sidebar with 6 mode buttons, each fully translatable. Active mode highlighted with gradient border. Header shows `🧪 Unasked`.

### `LearningModal.js`
Modal overlay opened from `GamifiedLearning` per concept. Generates all four activity types via Ollama then presents them in sequence. Each activity has:
- **Skip button** — deducts coins, calls `POST /api/coins/spend`
- **Analytics tracking** — posts attempt data on completion via `POST /api/analytics/track`

### `LanguageContext.js`
Provides `{ language, setLanguage }` globally. Setting a language writes `googtrans=/en/{code}` to the document cookie and reloads the page so Google Translate processes all visible DOM text. `translate()` / `translateBatch()` are pass-through no-ops for non-English when Google Translate is active.

### `services/api.js`
Axios instance with `baseURL: http://localhost:5001/api`. All API calls are exported as named async functions consumed across components. Ollama endpoints: 120-second timeout. All others: 60-second timeout.

---

## Backend Modules

### `app_react.py`

Flask application with REST endpoints. Key design notes:
- **CORS** enabled globally — allows React dev server (port 3001) to call Flask (port 5001)
- **Max file size** set to 500 MB for video streaming
- **All state is in-memory** (Python dicts keyed by `userId`) — no database. Resets on restart.

### `video_generator.py`

End-to-end video generation pipeline:

```
generate_concept_video(concept)
  ├── generate_dialogue_sections(concept)
  │     LLaMA 3 generates 6 short narrations (8–15 words) as JSON
  │     Falls back to hardcoded text on Ollama failure
  │
  ├── generate_image_prompts(concept, dialogues)
  │     Builds 6 contextual FLUX prompts from the Ollama-generated dialogue
  │
  └── create_video(concept, dialogues, image_prompts)
        For each of 6 sections:
          ├── generate_image_with_flux()     → PNG via HuggingFace FLUX API
          │     Falls back to create_placeholder_image() on error / missing key
          ├── generate_tts_audio()           → MP3 via edge_tts (asyncio)
          └── ImageClip + AudioFileClip      → section .mp4 via MoviePy
        concatenate_videoclips()             → final {concept}_video.mp4
```

**TTS Voice Rotation** (one per section):

| Section | Voice |
|---------|-------|
| 1 — Title | `en-US-AriaNeural` (Female, friendly) |
| 2 — Definition | `en-US-GuyNeural` (Male, professional) |
| 3 — Diagram | `en-US-JennyNeural` (Female, clear) |
| 4 — Explanation | `en-GB-SoniaNeural` (Female, British) |
| 5 — Example | `en-US-ChristopherNeural` (Male, warm) |
| 6 — Summary | `en-US-EricNeural` (Male, news anchor) |

---

## Mini-Games

All games are rendered as React canvas components. `GameSelector.js` randomly picks one after each concept is completed.

| Game | Controls | Win Condition | Coins Awarded |
|------|----------|---------------|---------------|
| **CatchBall** | Move basket with mouse | 10 catches in 30s | 30 |
| **Snake** | Arrow keys, 15×15 grid | Reach length 10 | 40 |
| **FlappyBird** | Space / click to flap | Pass 5 pipes | 50 |
| **Pong** | Mouse controls paddle | Score 5 points vs AI | 45 |
| **WhackMole** | Click moles on 3×3 grid | 15 hits in 30s | 35 |
| **MemoryMatch** | Click to flip emoji pairs | Match all 8 pairs in 25 moves / 60s | 40 |

On win, `GameSelector` calls `POST /api/coins/add` then fires `onComplete({ won, coins, game })` to the parent.

---

## Data Files

### `unit1_content.json`
Chapter 1 text content served by `GET /api/content` and displayed in `ContentPage.js`:
- `chapter_intro` — Opening paragraph
- `section_1_1` — What is Living? (7 characteristics)
- `section_1_2` — Biodiversity and Classification
- `summary` — Chapter summary

### `unit1_key_terms_definitions.json`
Array of `{ "term": "...", "definition": "..." }` objects for all 17+ concepts. Used by `LearningModal.js` to populate flashcards, matching exercises, and crossword clues.

### `prerequistic_map.json`
Dependency graph for the skill tree. Each concept key maps to an array of prerequisite concept names. Consumed by `GamifiedLearning.js` to lock/unlock nodes.

---

## Architecture

```
Browser (React :3001)
        │
        │  REST via Axios (proxy → :5001)
        ▼
Flask API (:5001)
        ├── POST /ollama/*    ──►  Ollama + LLaMA 3 (:11434)   [local, free]
        ├── POST /gemini/*    ──►  Gemini 2.5 Flash             [Google API]
        └── POST /generate-video
                └── video_generator.py
                        ├── Ollama (:11434)               [dialogue]
                        ├── FLUX.1-schnell (HuggingFace)  [images]
                        └── edge_tts                       [audio]
                                └── MoviePy → MP4 → backend/videos/

In-browser (no server):
        ├── @mediapipe/hands      [gesture detection — local WASM]
        ├── @tensorflow/tfjs      [ML inference — WebGL]
        ├── Web Speech API        [TTS in Unflow Learning — browser-native]
        └── Google Translate      [UI translation — DOM widget]
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push and open a Pull Request

---

## License

MIT License — free to use, modify, and distribute.


**Terminal 3 — React Frontend**
```bash
cd frontend
npm start
# Running on http://localhost:3001
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## Environment Variables

See `.env.example` for all options.

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_API_URL` | `http://localhost:11434` | Ollama server URL |
| `FLASK_PORT` | `5001` | Flask server port |
| `REACT_APP_API_URL` | `http://localhost:5001` | Backend URL for React |

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/content` | Fetch chapter content |
| GET | `/api/terms` | Fetch key terms |
| GET | `/api/concepts` | Fetch concept list |
| POST | `/api/ollama/generate` | Generate AI activities |
| POST | `/api/generate-video` | Generate concept video |
| GET | `/api/video/<concept>` | Serve generated video |
| POST | `/api/analytics/chat` | AI analytics chatbot |
| POST | `/api/analytics/complete` | Record concept completion |

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## License

MIT License — see [LICENSE](LICENSE) for details.

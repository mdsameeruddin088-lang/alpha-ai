# ALPHA AI

A Jarvis-style voice assistant for a low-end Chromebook. Say "Hey Alpha" and it listens, understands, plans, and acts.

## The problem
Voice assistants are either locked into big-tech ecosystems or too heavy for modest hardware. ALPHA runs on a Chromebook with about 2.7 GB of RAM, keeping wake word and voice local, and using a cloud model only for thinking.

## What it does
- **Wake word "Hey Alpha"** with offline speech recognition (Vosk)
- **Cloud brain (Groq)** for chat and Whisper transcription, with a local Ollama fallback when offline
- **Multi-step planner:** one sentence like "open YouTube and play a song, then write an email" becomes a plan of steps (open, search, play, write, say)
- **Speaks back** using offline text-to-speech with an Ultron-style voice effect
- **Jarvis-style HUD:** a premium black interface with a rose-red AI orb and website shortcut tabs
- **Animated cinematic intro** with sound
- **Browser bridge and extension** so ALPHA can control the browser

## Architecture
Microphone, then wake word (Vosk), then speech to text (Groq Whisper, Vosk fallback), then planner and brain (Groq, Ollama fallback), then actions (apps, browser, writing, speech) and the HUD.

| File | Role |
|---|---|
| `alpha.py` | Main loop: wake word, listening, running plans |
| `voicefx.py` | Ultron-style voice effect on speech |
| `brain.py` | Cloud chat and transcription |
| `planner.py` | Turns a sentence into steps |
| `browser_bridge.py`, `alpha-extension/` | Browser control |
| `hud.html`, `hud.py` | Interface and live status |
| `intro*.html`, `sound*.js` | Opening animation and sounds |

## Models (the "brain")
ALPHA uses a hybrid design. No model weights are stored in this repo.

| Job | Online (default) | Offline fallback |
|---|---|---|
| Thinking and planning | `openai/gpt-oss-120b` via Groq API | `qwen2.5:0.5b` via Ollama (change with `ALPHA_MODEL`) |
| Speech to text | `whisper-large-v3-turbo` via Groq API | Vosk English model (local `model` folder) |

If the internet or the cloud API fails, ALPHA falls back to the local models, so it keeps working offline.

To set up the offline fallback, install [Ollama](https://ollama.com) and run `ollama pull qwen2.5:0.5b`.

## Setup
1. Create a Python environment and run `pip install -r requirements.txt`
2. Copy `.env.example` to `.env` and add your free Groq API key
3. Download a Vosk English model into a `model` folder
4. Run `python alpha.py`, then say "Hey Alpha"

## Privacy and safety
Wake word and voice stay on the device. API keys live in `.env`, which is never committed.

## Built with
Python, Vosk, Groq, Ollama, espeak-ng, HTML/CSS/JS, on a Chromebook.

## Demo
Run `python alpha.py` and open the HUD to see the interface.

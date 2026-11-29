<div align="center">

# 🌿 MindCheck — Mental Wellness Check-In Companion

**A calm, dark-mode, AI-native journal that reads the emotional tone of your daily check-ins, gives you personalized coping tips, and reflects your week back to you.**

Built with **Google AI Studio** · Powered by **Gemini 4 Hydrogen** (`gemini-4-hydrogen`)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-4_Hydrogen-8E75B2?logo=googlegemini&logoColor=white)

</div>

---

## ✨ Overview

MindCheck is a small, private space to answer one question every day: *"How are you, really?"*

You write a few sentences about how you feel and pick your energy level. Gemini 4 Hydrogen reads the entry and returns:

- a **wellness status** (🟢 Green / 🟡 Yellow / 🔴 Red) with a short, human label
- a **1–2 sentence reflection** on your emotional tone
- **2–4 primary emotions** it noticed
- **3 personalized coping tips**, each with a realistic duration, that you can tick off as you do them
- a gentle **support note** that encourages reaching out to someone you trust when an entry shows heavy strain

Your check-ins build up into a timeline. When you want to, you can ask Gemini for a **"Your Week in Emotions"** summary of how your feelings changed over time.

> MindCheck was designed and generated with **Google AI Studio (Build mode)**, then refined locally. The whole app depends on the model: classification, reflection, coping guidance and weekly synthesis all come from Gemini 4 Hydrogen using structured JSON output.

---

## 🖼️ Demo

<!-- Replace with your own screenshot / GIF / video.
     Tip: drag & drop an .mp4 into a GitHub issue or the README editor on github.com to get a hosted video link. -->

| Daily Check-In | Weekly Summary |
| :---: | :---: |
| <img width="836" height="523" alt="image" src="https://github.com/user-attachments/assets/e5850be7-e7a4-4132-a72e-1091ccd69594" />| <img width="637" height="653" alt="image" src="https://github.com/user-attachments/assets/257b8bb1-a1be-44c6-801c-275022e8c29b" />|

---

## 🧭 Features

| Feature | Description |
| --- | --- |
| 📝 **Daily check-in composer** | Free-text journal (3–3,000 characters) with an energy-level selector (low / moderate / high) and example prompts |
| 🧠 **AI emotional analysis** | Gemini sorts each entry into a green / yellow / red wellness tier and writes a warm, non-clinical reflection |
| 🌱 **Personalized coping tips** | Three tips based on what you actually wrote, each with a title, a duration and steps you can try today |
| ✅ **Tip tracking** | Mark coping tips as done |
| 🗂️ **Check-in timeline** | Browse past entries, filter by status, search by keyword and delete entries |
| 📅 **Weekly emotion map** | A 7-day strip showing the mood tier of each day at a glance |
| 📖 **"Your Week in Emotions"** | An AI summary with a headline, narrative, main theme, bright spot, gentle focus and observed emotional shifts |
| 💾 **Local-first storage** | All entries stay in your browser's `localStorage`. Nothing is kept on a server |
| ⬇️ **JSON export** | Download your full journal as `mindcheck-journal-YYYY-MM-DD.json` |
| 🌙 **Calm dark UI** | Soft motion, a calm color palette and accessible ARIA labels |

---

## 🤖 How the AI Works

The Gemini API key **never reaches the browser**. The React frontend calls a small Express backend, and only the backend talks to Gemini through the official [`@google/genai`](https://www.npmjs.com/package/@google/genai) SDK.

```
┌──────────────┐   POST /api/check-in       ┌──────────────┐   generateContent()   ┌────────────────────┐
│  React UI    │ ─────────────────────────▶ │  Express     │ ────────────────────▶ │  Gemini 4 Hydrogen │
│  (browser)   │   POST /api/weekly-summary │  server.ts   │   JSON schema output  │  gemini-4-hydrogen │
│ localStorage │ ◀───────────────────────── │  (API key)   │ ◀──────────────────── │                    │
└──────────────┘      validated JSON        └──────────────┘                       └────────────────────┘
```

**Model setup**

- **Model:** `gemini-4-hydrogen`
- **System instruction:** MindCheck is a "calm, grounded mental wellness companion" that never diagnoses medical conditions
- **Thinking level:** `LOW`, for fast and lightweight responses
- **Structured output:** `responseMimeType: "application/json"` with a strict `responseSchema`, so the UI always gets predictable fields
- **Server-side validation:** status values are normalized, list lengths are capped, and fallbacks fill in missing fields
- **Readable errors:** invalid keys (403), quota limits (429) and model availability (502) are turned into friendly messages

### API Endpoints

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check; returns `{ ok, model }` |
| `POST` | `/api/check-in` | Body: `{ entry, energyLevel }` → status, label, tone, emotions, 3 coping tips, support note |
| `POST` | `/api/weekly-summary` | Body: `{ entries: [...] }` (up to 40) → headline, narrative, theme, bright spot, gentle focus, shifts |

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Motion, Lucide icons
- **Backend:** Node.js, Express 4, `tsx`
- **AI:** Google Gemini 4 Hydrogen through `@google/genai`
- **Built with:** [Google AI Studio](https://aistudio.google.com/)

---

## 📁 Project Structure

```
.
├── server.ts                  # Express server + Gemini API routes (+ Vite middleware in dev)
├── index.html                 # App shell & SEO meta tags
├── metadata.json              # Google AI Studio app metadata
├── vite.config.ts
├── tsconfig.json
├── .env.example               # Environment variable template
└── src/
    ├── App.tsx                # App state, API calls, layout
    ├── main.tsx
    ├── index.css
    ├── assets/images/         # Background artwork
    ├── components/
    │   ├── TopBar.tsx
    │   ├── CheckInComposer.tsx      # Journal input + energy level
    │   ├── ReflectionPanel.tsx      # AI reflection & coping tips
    │   ├── MoodStatusIndicator.tsx  # Green / yellow / red status badge
    │   ├── TimelineSection.tsx      # History, search, filter, export
    │   └── WeeklySummarySection.tsx # 7-day map + weekly AI summary
    ├── types/wellness.ts      # Shared TypeScript types
    └── utils/storage.ts       # localStorage helpers
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 22 or newer
- A **Gemini API key** from [Google AI Studio → Get API key](https://aistudio.google.com/apikey)

### 1. Clone & install

```bash
git clone https://github.com/<your-username>/Mental-Wellness-Check-In-Companion.git
cd Mental-Wellness-Check-In-Companion
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and add your key:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
# Optional
PORT=3000
```

### 3. Run in development

```bash
npm run dev
```

Open **http://localhost:3000**. The server also prints LAN URLs, so you can open the app on your phone if it's on the same Wi-Fi.

### 4. Build for production

```bash
npm run build                      # outputs the frontend to dist/
NODE_ENV=production npm start      # serves dist/ + the API from Express
```

> On Windows PowerShell, use: `$env:NODE_ENV="production"; npm start`

### Other scripts

| Script | What it does |
| --- | --- |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm run preview` | Preview the Vite build (frontend only, no API) |

---

## ☁️ Run in Google AI Studio

This project was created in **Google AI Studio Build mode** (see `metadata.json`, which declares the `SERVER_SIDE_GEMINI_API` capability). To open it there:

1. Import or open the project in [Google AI Studio](https://aistudio.google.com/).
2. Add `GEMINI_API_KEY` under **Settings → Secrets**. AI Studio injects it at runtime.
3. Run it in the preview, or deploy it to **Cloud Run** from AI Studio.

---

## 🔒 Privacy

- Journal entries are saved **only in your browser** (`localStorage`). There is no database and no account.
- Entry text is sent to the Gemini API **only** when you request an analysis or a weekly summary.
- Use **Export** to keep a backup. Clearing your browser data deletes your journal.

---

## ⚠️ Disclaimer

MindCheck is a **self-reflection tool, not a medical or mental health service**. It does not diagnose, treat or replace professional care. AI output can be wrong.

**If you are in crisis or thinking about harming yourself, please contact your local emergency number or a crisis helpline right away.** You can find international helplines at [findahelpline.com](https://findahelpline.com/).

---

## 🗺️ Roadmap Ideas

- [ ] Optional cloud sync with authentication
- [ ] Import a previously exported journal JSON
- [ ] Mood trend charts over longer periods
- [ ] Reminder notifications for daily check-ins
- [ ] Multi-language support

---

## 🙌 Acknowledgements

- [Google AI Studio](https://aistudio.google.com/) for generating and hosting the app
- [Google Gemini](https://ai.google.dev/) (Gemini 4 Hydrogen) for the core intelligence
- Built for the **2911 Buildathon**

## 📄 License

Released under the [MIT License](LICENSE). Change this if you prefer another license.

# LLM React + TypeScript

A fast, modern chatbot application built with React, TypeScript, and Vite. This project uses Google Gemini 2.5 Flash for AI responses, LangChain for tool orchestration, and supports file uploads, OCR, shareable chats, and local conversation persistence.

---

## ✨ Highlights

- Clean chat UI with support for multi-chat history
- Gemini 2.5 Flash integration via a secure frontend API key
- LangChain tools for math, Wikipedia, time, weather, currency, translation, jokes, and date calculations
- File upload support for text, markdown, PDF extraction, and image OCR
- Shareable chat links for easy conversation transfer
- Browser speech synthesis for spoken AI replies

---

## 🚀 Quick start

### Prerequisites

- Node.js 18 or newer
- npm

### Setup

1. Clone the repository.
2. Copy `.env.example` to `.env`.
3. Add your Google Gemini API key to `.env`:

```env
VITE_GEMINI_API_KEY=your_api_key_here
```

4. Install dependencies:

```bash
npm install
```

5. Start the dev server:

```bash
npm run dev
```

6. Open the app:

```text
http://localhost:5173/
```

---

## 🧩 What’s included

### AI chat features

- Send questions and prompts to Gemini 2.5 Flash
- Receive AI-generated responses in the chat feed
- Automatically store chat history in browser storage
- Create new chat sessions and switch between them

### File upload & OCR

- Upload plain text or markdown files
- Upload PDFs and extract page text via `pdfjs-dist`
- Upload images and run OCR with `tesseract.js`

### Agent tools

The app includes a LangChain-powered tool layer to support:

- `calculator` — arithmetic and expression evaluation
- `wikipedia` — summary lookup for topics
- `clock` — timezone-aware time responses
- `weather` — current weather by city
- `convert_currency` — currency conversion
- `translate` — language translation
- `random_joke` — fetch a short joke
- `date_diff` — calculate difference between two dates

### User experience

- Share conversation via encoded URL
- Import a shared chat into your own history
- Speech synthesis reads AI replies aloud
- History panel for navigating previous conversations

---

## 🛠️ Project structure

```text
LLM/
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
└── src/
    ├── App.tsx
    ├── App.css
    ├── ChatInterface.tsx
    ├── ChatInterface.css
    ├── Sidebar.tsx
    ├── Sidebar.css
    ├── contexts/
    │   └── ChatContext.tsx
    ├── services/
    │   ├── geminiService.ts
    │   └── agentService.ts
    ├── index.css
    └── main.tsx
```

---

## 🔧 How it works

1. The user opens the app and starts a chat session.
2. A typed message or uploaded file is captured in the chat interface.
3. The app stores messages locally in `localStorage` for persistence.
4. The chat request is sent to the agent layer in `src/services/agentService.ts`.
5. The agent decides whether to run an internal tool or request Gemini directly.
6. Gemini returns a response, which is appended to the conversation.
7. The response is displayed immediately and optionally spoken aloud.
8. The user can generate a shareable chat link for others.

---

## 📌 Environment variables

- `VITE_GEMINI_API_KEY` — Google Gemini API key used by the frontend

---

## ⚙️ Available scripts

- `npm run dev` — start the development server
- `npm run build` — produce a production bundle
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint checks
- `npm run format` — format source files with Prettier

---

## � GitHub deployment

This project includes a GitHub Actions workflow that builds the app and deploys the generated `dist/` folder to the `gh-pages` branch whenever `main` is updated.

### Deployment setup

1. Add a repository secret named `VITE_GEMINI_API_KEY` in GitHub Settings > Secrets and variables > Actions.
2. Push changes to the `main` branch.
3. GitHub Actions will build the app and publish it automatically to the `gh-pages` branch.

### Important note

Because this app currently uses a frontend API key, the key is exposed at build time in the generated static bundle. For production use, move the Gemini API call behind a secure backend proxy instead of using a direct browser key.

---

## �💡 Notes

- The app no longer includes microphone recording in the UI.
- Chat history is browser-local; it does not sync across devices unless a chat is shared.
- OCR performance may vary based on image quality and size.
- Gemini API usage may incur billing depending on your Google Cloud settings.

---

## 📚 Recommended improvements

- Add user authentication for saved chat profiles
- Move the API key to a backend proxy for stronger security
- Add more tool integrations for custom knowledge retrieval
- Add code-splitting for faster production builds

---

## 📜 License

This project is open for experimentation and learning. Feel free to use, adapt, and extend it.


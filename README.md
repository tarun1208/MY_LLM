# LLM React + TypeScript

Vite + React + TypeScript chatbot powered by Google's Gemini 2.5 Flash API.

## Setup

### 1. Get Google API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click "Create API Key" (new project)
3. Copy the API key

### 2. Configure Environment

Create a `.env` file in the root directory (or rename `.env.example`):

```env
VITE_GEMINI_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your actual Google API key.

### 3. Install & Run

```powershell
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

## Features

- Chat interface powered by Gemini 2.5 Flash
- Real-time streaming responses
- Conversation history maintained
- Dark theme matching ChatGPT UI
- Responsive design

## Build for Production

```powershell
npm run build
npm run preview
```

## Development

- **Linting**: `npm run lint`
- **Format**: `npm run format`

## Project Structure

```
src/
  ├── ChatInterface.tsx      # Main chat component
  ├── ChatInterface.css      # Chat styles
  ├── Sidebar.tsx            # Navigation sidebar
  ├── Sidebar.css            # Sidebar styles
  ├── App.tsx                # Root component
  ├── App.css                # App layout
  ├── main.tsx               # Entry point
  ├── index.css              # Global styles
  └── services/
      └── geminiService.ts   # Gemini API integration
```

## Tech Stack

- React 18
- TypeScript 5
- Vite 5
- Google Generative AI SDK
- ESLint + Prettier


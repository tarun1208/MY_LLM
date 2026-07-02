# 🚀 MY LLM – AI Chatbot with Gemini, LangChain & OCR

<div align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-purple?style=for-the-badge&logo=vite)
![Gemini](https://img.shields.io/badge/Google-Gemini_2.5_Flash-success?style=for-the-badge&logo=google)
![LangChain](https://img.shields.io/badge/LangChain-AI-green?style=for-the-badge)
![OCR](https://img.shields.io/badge/OCR-Tesseract-orange?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-lightgrey?style=for-the-badge)

### Intelligent AI Chatbot powered by Google Gemini, LangChain & React

*A modern AI chatbot application that combines Google Gemini 2.5 Flash, LangChain tools, OCR, PDF text extraction, speech synthesis, and persistent multi-chat history into a fast, responsive, and user-friendly interface.*

</div>

---

# 📖 Project Overview

**MY LLM** is a modern AI-powered chatbot built using **React**, **TypeScript**, and **Vite**. The application integrates **Google Gemini 2.5 Flash** to provide intelligent conversational responses while leveraging **LangChain** for tool orchestration.

Beyond traditional chatting, the application supports **OCR**, **PDF text extraction**, **file uploads**, **multi-session chat history**, **shareable conversations**, and **speech synthesis**, making it a feature-rich AI assistant suitable for productivity, learning, and experimentation.

The project demonstrates modern frontend development, AI integration, and intelligent workflow orchestration using industry-standard technologies.

---

# ✨ Features

## 🤖 AI Chat

- Google Gemini 2.5 Flash Integration
- Context-aware Conversations
- Multiple Chat Sessions
- Real-time AI Responses
- Automatic Chat History
- Local Storage Persistence

---

## 📂 File Processing

- Upload Text Files
- Upload Markdown Files
- PDF Text Extraction
- Image OCR
- Automatic File Reading
- AI Analysis of Uploaded Files

---

## 🧠 LangChain Agent Tools

The chatbot intelligently invokes built-in tools including:

- ➕ Calculator
- 🌍 Wikipedia Search
- 🕒 Current Time
- 🌤 Weather Lookup
- 💱 Currency Conversion
- 🌐 Language Translation
- 😂 Random Jokes
- 📅 Date Difference Calculator

---

## 🔊 Smart User Experience

- Speech Synthesis
- Multi-Chat History
- Share Conversations
- Import Shared Chats
- Responsive Design
- Fast Loading Interface

---

# 🎯 Learning Objectives

This project demonstrates practical implementation of

- React Development
- TypeScript
- Vite
- Google Gemini API
- LangChain
- Prompt Engineering
- OCR
- PDF Processing
- Browser Storage
- AI Tool Calling
- Speech Synthesis
- Modern Frontend Architecture

---

# 🛠 Technology Stack

| Technology | Purpose |
|------------|----------|
| React 18 | User Interface |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Google Gemini 2.5 Flash | AI Model |
| LangChain | AI Tool Orchestration |
| PDF.js | PDF Text Extraction |
| Tesseract.js | OCR |
| Browser Speech API | Text-to-Speech |
| LocalStorage | Chat Persistence |

---

# 📂 Project Structure

```text
MY_LLM/

│
├── public/
│
├── src/
│   ├── components/
│   ├── contexts/
│   ├── services/
│   │      ├── geminiService.ts
│   │      └── agentService.ts
│   ├── App.tsx
│   ├── ChatInterface.tsx
│   ├── Sidebar.tsx
│   └── main.tsx
│
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
└── README.md
```

---

# 🏗 Application Architecture

```
                    User

                     │

                     ▼

             React Frontend

                     │

                     ▼

            Chat Interface

                     │

                     ▼

           LangChain Agent

          ↙      ↓      ↘

 Calculator  Weather  Wikipedia

          ↘      ↓      ↙

           Google Gemini

                     │

                     ▼

          AI Generated Response

                     │

                     ▼

             Browser Storage
```

---

# 🔄 Workflow

```
User enters prompt

        │

        ▼

React Chat Interface

        │

        ▼

Agent Decision Layer

        │

 ┌──────┼─────────────┐

 ▼      ▼             ▼

Tool   Gemini      File OCR

 │        │            │

 └────────┼────────────┘

          ▼

AI Response Generated

          ▼

Conversation Saved

          ▼

Speech Output (Optional)
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/tarun1208/MY_LLM.git
```

---

## Navigate

```bash
cd MY_LLM
```

---

## Install Dependencies

```bash
npm install
```

---

## Configure Environment

Create a `.env` file

```env
VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

---

## Run Development Server

```bash
npm run dev
```

---

Open

```
http://localhost:5173
```

---

# ⚙ Environment Variables

| Variable | Description |
|-----------|-------------|
| VITE_GEMINI_API_KEY | Google Gemini API Key |

---

# 📜 Available Scripts

| Command | Description |
|----------|-------------|
| npm run dev | Start Development Server |
| npm run build | Build Production Version |
| npm run preview | Preview Production Build |
| npm run lint | Run ESLint |
| npm run format | Format Source Code |

---

# 📌 Key Features Demonstrated

- Google Gemini Integration
- LangChain Agent
- AI Tool Calling
- OCR Processing
- PDF Extraction
- Local Chat Storage
- Multi Chat Sessions
- Speech Synthesis
- Shareable Conversations
- Modern React Architecture
- TypeScript
- Component-Based Design

---

# 🔐 Security Notes

- Gemini API key is stored using Vite environment variables.
- Chat history remains in browser local storage.
- Uploaded files are processed locally before AI analysis.
- Production deployments should use a backend proxy to protect API credentials.

---

# 🚀 Deployment

The project supports deployment using:

- GitHub Pages
- Vercel
- Netlify

For GitHub Pages:

1. Add `VITE_GEMINI_API_KEY` as a GitHub Actions Secret.
2. Push changes to the `main` branch.
3. GitHub Actions builds and deploys automatically.

---


# 📈 Future Enhancements

- User Authentication
- Cloud Chat Sync
- Voice Input
- Streaming AI Responses
- Custom AI Personas
- RAG (Retrieval-Augmented Generation)
- Vector Database Integration
- Dark/Light Theme
- Plugin System
- Conversation Export

---

# 🎯 Skills Demonstrated

✔ React.js

✔ TypeScript

✔ Vite

✔ Google Gemini API

✔ LangChain

✔ Prompt Engineering

✔ OCR

✔ PDF Processing

✔ AI Integration

✔ Frontend Development

✔ Component Architecture

✔ Local Storage

✔ Browser APIs

✔ REST API Integration

---

# 📚 Learning Outcomes

After completing this project, you will understand how to

- Build AI-powered web applications using React and TypeScript
- Integrate Google Gemini into frontend applications
- Orchestrate intelligent tool usage with LangChain
- Process PDFs and images using OCR
- Manage persistent chat history with browser storage
- Implement speech synthesis for AI responses
- Create scalable, modular frontend architectures
- Deploy AI applications using modern frontend workflows

---


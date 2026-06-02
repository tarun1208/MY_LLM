import React from 'react';
import './Sidebar.css';
import { useChat } from './contexts/ChatContext';
import { resetConversation } from './services/geminiService';

export default function Sidebar() {
  const { createChat, toggleHistory, selectChat } = useChat();

  return (
    <div className="sidebar">
      <div className="sidebar-top">
        <button className="sidebar-icon logo-button" title="ChatGPT">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.14 2c-5.48 0-10.11 3.92-10.11 8.75 0 2.33.82 4.47 2.28 6.11-1.05 1.91-3.2 4.65-5.16 6.14 1.45-.56 4.22-1.96 6.49-4.21.75.2 1.55.31 2.4.31 5.47 0 10.1-3.92 10.1-8.75S17.61 2 12.14 2zm0 15c-3.68 0-6.67-2.64-6.67-5.9S8.46 5.2 12.14 5.2c3.68 0 6.66 2.64 6.66 5.9s-2.98 5.9-6.66 5.9z" />
          </svg>
        </button>

        <button className="sidebar-icon" title="New chat" onClick={() => {
          const id = createChat();
          selectChat(id);
          resetConversation();
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        <button className="sidebar-icon" title="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </button>

        <button className="sidebar-icon" title="Messages" onClick={() => toggleHistory()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>

      <div className="sidebar-bottom">
        <button className="sidebar-icon user-avatar" title="User">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M12 14c-6 0-8 3-8 3v3h16v-3s-2-3-8-3z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

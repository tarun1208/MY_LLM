import React from 'react';
import Sidebar from './Sidebar';
import ChatInterface from './ChatInterface';
import './App.css';
import { ChatProvider } from './contexts/ChatContext';

export default function App() {
  return (
    <ChatProvider>
      <div className="app-container">
        <Sidebar />
        <ChatInterface />
      </div>
    </ChatProvider>
  );
}

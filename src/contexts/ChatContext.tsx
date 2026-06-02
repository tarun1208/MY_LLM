import React, { createContext, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp?: string;
  attachments?: any[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}

interface ChatContextValue {
  chats: Chat[];
  selectedChatId: string | null;
  showHistory: boolean;
  createChat: (title?: string) => string;
  selectChat: (id: string) => void;
  addMessageToChat: (chatId: string, msg: Message) => void;
  updateChatTitle: (chatId: string, title: string) => void;
  toggleHistory: () => void;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

const STORAGE_KEY = 'llm_chats_v1';

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Chat[];
        setChats(parsed);
        if (parsed.length > 0) setSelectedChatId(parsed[0].id);
      } else {
        const id = uuidv4();
        const initial: Chat = { id, title: 'New chat', messages: [], createdAt: new Date().toISOString() };
        setChats([initial]);
        setSelectedChatId(id);
      }
    } catch (err) {
      console.warn('Failed to load chats from storage', err);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (err) {
      console.warn('Failed to save chats', err);
    }
  }, [chats]);

  function createChat(title?: string) {
    const id = uuidv4();
    const chat: Chat = { id, title: title ?? 'New chat', messages: [], createdAt: new Date().toISOString() };
    setChats(prev => [chat, ...prev]);
    setSelectedChatId(id);
    setShowHistory(false);
    return id;
  }

  function selectChat(id: string) {
    setSelectedChatId(id);
    setShowHistory(false);
  }

  function addMessageToChat(chatId: string, msg: Message) {
    setChats(prev => {
      const found = prev.find(c => c.id === chatId);
      if (!found) return prev;
      const wasEmpty = found.messages.length === 0;
      const updated = prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, msg] } : c);
      // If this is the first user message, auto-name the chat using its content
      if (wasEmpty && msg.role === 'user') {
        const title = msg.content.trim().split('\n')[0].slice(0, 40) || 'Chat';
        return updated.map(c => c.id === chatId ? { ...c, title } : c);
      }
      return updated;
    });
  }

  function updateChatTitle(chatId: string, title: string) {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, title } : c));
  }

  function toggleHistory() {
    setShowHistory(s => !s);
  }

  return (
    <ChatContext.Provider value={{ chats, selectedChatId, showHistory, createChat, selectChat, addMessageToChat, updateChatTitle, toggleHistory }}>
      {children}
    </ChatContext.Provider>
  );
};

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}

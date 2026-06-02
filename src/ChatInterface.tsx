import React, { useEffect, useRef, useState } from 'react';
import { sendMessageToAgent } from './services/agentService';
import { resetConversation } from './services/geminiService';
import './ChatInterface.css';
import { useChat } from './contexts/ChatContext';
import * as pdfjsLib from 'pdfjs-dist/webpack';
import Tesseract from 'tesseract.js';

export default function ChatInterface() {
  const { chats, selectedChatId, selectChat, addMessageToChat, showHistory, createChat } = useChat();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  

  const selectedChat = chats.find(c => c.id === selectedChatId) ?? null;
  const [sharedChat, setSharedChat] = useState<any | null>(null);

  useEffect(() => {
    // parse shared payload from URL (query or hash)
    try {
      const params = new URLSearchParams(window.location.search);
      let payload = params.get('shared');
      if (!payload && window.location.hash.includes('shared=')) {
        const parts = window.location.hash.split('shared=');
        payload = parts[1];
      }
      if (payload) {
        const decoded = JSON.parse(decodeURIComponent(atob(payload)));
        setSharedChat(decoded);
      }
    } catch (err) {
      console.warn('Failed to parse shared chat', err);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages]);

  useEffect(() => {
    // microphone/speech recognition removed
  }, []);

  async function handleSendMessage() {
    if (!input.trim() || !selectedChat) return;
    const userMessage = { id: `user-${Date.now()}`, role: 'user' as const, content: input, timestamp: new Date().toISOString() };
    addMessageToChat(selectedChat.id, userMessage);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const result = await sendMessageToAgent(selectedChat.messages.concat(userMessage));
      const aiMessage = { id: `model-${Date.now()}`, role: 'model' as const, content: result, timestamp: new Date().toISOString() };
      addMessageToChat(selectedChat.id, aiMessage);
      // speak the model reply aloud
      speakText(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get response');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  function handleNewChat() {
    const id = createChat('New chat');
    selectChat(id);
    resetConversation();
  }

  function generateShareLinkForChat(chat: any) {
    try {
      const json = JSON.stringify(chat);
      const encoded = btoa(encodeURIComponent(json));
      const url = `${window.location.origin}${window.location.pathname}?shared=${encoded}`;
      navigator.clipboard.writeText(url);
      alert('Share link copied to clipboard');
    } catch (err) {
      alert('Failed to generate share link');
    }
  }

  // speech input removed

  function speakText(text: string) {
    try {
      const win: any = window as any;
      if (!win.speechSynthesis) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 1;
      utter.pitch = 1;
      const voices = win.speechSynthesis.getVoices() || [];
      const preferred = voices.find((v: any) => /female|woman|zira/i.test(v.name)) || voices[0];
      if (preferred) utter.voice = preferred;
      win.speechSynthesis.cancel();
      win.speechSynthesis.speak(utter);
    } catch (err) {
      console.warn('TTS failed', err);
    }
  }

  async function processFile(file: File) {
    if (!selectedChat) return;
    const name = file.name;
    try {
      if (file.type.startsWith('text/') || name.endsWith('.md')) {
        const txt = await file.text();
        const msg = { id: `user-file-${Date.now()}`, role: 'user' as const, content: `Uploaded file ${name}:\n\n${txt}`, timestamp: new Date().toISOString() };
        addMessageToChat(selectedChat.id, msg);
      } else if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((it: any) => it.str).join(' ');
          fullText += `\n\n${pageText}`;
        }
        const msg = { id: `user-file-${Date.now()}`, role: 'user' as const, content: `Uploaded PDF ${name}:\n\n${fullText}`, timestamp: new Date().toISOString() };
        addMessageToChat(selectedChat.id, msg);
      } else if (file.type.startsWith('image/')) {
        const worker = Tesseract.createWorker();
        await worker.load();
        await worker.loadLanguage('eng');
        await worker.initialize('eng');
        const { data } = await worker.recognize(file);
        await worker.terminate();
        const text = data.text || '[no text recognized]';
        const msg = { id: `user-file-${Date.now()}`, role: 'user' as const, content: `Uploaded image ${name}:\n\n${text}`, timestamp: new Date().toISOString() };
        addMessageToChat(selectedChat.id, msg);
      } else {
        const txt = await file.text().catch(() => 'Unable to read file as text');
        const msg = { id: `user-file-${Date.now()}`, role: 'user' as const, content: `Uploaded ${name}:\n\n${txt}`, timestamp: new Date().toISOString() };
        addMessageToChat(selectedChat.id, msg);
      }
    } catch (err) {
      const msg = { id: `user-file-error-${Date.now()}`, role: 'user' as const, content: `Failed to read ${name}.`, timestamp: new Date().toISOString() };
      addMessageToChat(selectedChat.id, msg);
    }
  }

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="chat-container chat-active">
      <div className="chat-header">
        <h2>{selectedChat?.title ?? 'Chat'}</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {selectedChat && (
            <button className="icon-button" onClick={() => generateShareLinkForChat(selectedChat)} title="Share chat">🔗</button>
          )}
          <button className="new-chat-button" onClick={handleNewChat} title="New chat">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
      </div>

      {sharedChat && (
        <div className="shared-chat-banner">
          <h3>Shared chat (read-only)</h3>
          <div className="shared-chat-messages">
            {sharedChat.messages && sharedChat.messages.map((msg: any, idx: number) => (
              <div key={idx} className={`message message-${msg.role}`}>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8 }}>
            <button className="action-button" onClick={() => {
              const firstUser = (sharedChat.messages || []).find((m: any) => m.role === 'user');
              const title = firstUser ? (firstUser.content.trim().split('\n')[0].slice(0, 40)) : (sharedChat.title || 'Imported chat');
              const id = createChat(title);
              setTimeout(() => {
                const chatId = id;
                (sharedChat.messages || []).forEach((m: any) => addMessageToChat(chatId, { id: `imp-${Date.now()}-${Math.random()}`, role: m.role, content: m.content, timestamp: m.timestamp }));
                selectChat(chatId);
              }, 200);
            }}>Import into my chats</button>
            <button className="action-button" onClick={() => { setSharedChat(null); window.history.replaceState({}, '', window.location.pathname); }} style={{ marginLeft: 8 }}>Close</button>
          </div>
        </div>
      )}

      {showHistory ? (
        <div className="chat-history">
          <h3>Previous Chats</h3>
          <ul>
            {chats.map(c => (
              <li key={c.id} onClick={() => selectChat(c.id)} className={c.id === selectedChatId ? 'active' : ''}>
                <strong>{c.title}</strong>
                <div className="meta">{new Date(c.createdAt).toLocaleString()} · {c.messages.length} messages</div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <div className="messages-container">
            {selectedChat?.messages.length === 0 ? (
              <div className="empty-placeholder">
                <p>Start the conversation by typing below or use the attachments button.</p>
              </div>
            ) : (
              selectedChat?.messages.map(msg => (
                <div key={msg.id} className={`message message-${msg.role}`}>
                  <div className="message-content">{msg.content}</div>
                </div>
              ))
            )}

            {loading && (
              <div className="message message-model">
                <div className="message-content loading">
                  <span className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="message message-error">
                <div className="message-content">Error: {error}</div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-section">
            <div className="chat-input-wrapper">
              <input
                type="text"
                placeholder="Ask anything"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="chat-input"
                disabled={loading}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="icon-button" onClick={() => fileInputRef.current?.click()} title="Attach file">📎</button>
                <input ref={fileInputRef} type="file" style={{ display: 'none' }} onChange={e => { if (e.target.files && e.target.files[0]) processFile(e.target.files[0]); e.currentTarget.value = ''; }} />
                {/* microphone feature removed */}
                <button className="icon-button send-button" onClick={handleSendMessage} disabled={loading}>Send</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

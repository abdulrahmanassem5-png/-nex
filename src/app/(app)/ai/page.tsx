"use client";

import { useChat } from '@ai-sdk/react';
import { Bot, User, Send, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function ChatPage() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const isLoading = status === 'streaming' || status === 'submitted';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ role: 'user', content: input } as any);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] w-full glass-panel stagger-1" style={{ flex: 1 }}>
      <div className="flex items-center gap-3 p-4 border-b border-b">
        <Sparkles className="text-blue-500" />
        <h2 className="font-bold text-xl">المساعد الذكي</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted gap-4">
            <Bot size={48} className="opacity-50" />
            <p>أهلاً بك! أنا المساعد الذكي الخاص بنظام مخزني.</p>
            <p className="text-sm">كيف يمكنني مساعدتك اليوم؟</p>
          </div>
        ) : (
          messages.map(m => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface-2)] text-[var(--text)]'}`}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`px-4 py-2 rounded-2xl max-w-[80%] whitespace-pre-wrap ${m.role === 'user' ? 'bg-[var(--primary)] text-white rounded-tr-none' : 'bg-[var(--surface-2)] text-[var(--text)] rounded-tl-none'}`}>
                {/* Fallback to render content if parts array exists */}
                {Array.isArray((m as any).parts) 
                  ? (m as any).parts.map((p: any) => p.text).join('')
                  : typeof (m as any).content === 'string' ? (m as any).content : JSON.stringify((m as any).content)}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-[var(--surface-2)] text-[var(--text)]">
              <Bot size={16} />
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[var(--surface-2)] text-[var(--text)] rounded-tl-none flex items-center gap-2">
              <span className="animate-pulse">...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-b bg-[var(--surface)]" style={{ borderRadius: '0 0 1rem 1rem' }}>
        <form onSubmit={handleSubmit} className="flex gap-2 relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اسأل المساعد الذكي أي سؤال..."
            className="input-field w-full"
            disabled={isLoading}
            style={{ borderRadius: '999px', paddingInlineStart: '1.5rem', paddingInlineEnd: '3.5rem' }}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="absolute top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[var(--primary)] text-white rounded-full hover:opacity-90"
            style={{ border: 'none', cursor: 'pointer', insetInlineEnd: '0.5rem' }}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}

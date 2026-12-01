'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, Volume2, Globe, Trash2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  time?: string;
}

export default function AiAssistantPage() {
  const [user, setUser] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) {
          setUser(d.user);
          // Initial greeting message
          setMessages([
            {
              role: 'assistant',
              content: `Hello ${d.user.name}! I am your personal SYLLAVUE AI English Tutor. You can ask me any question about grammar, words, pronunciations, or translation in your preferred language (${d.user.knownLanguage?.toUpperCase()}). What would you like to practice today?`,
              time: 'Just now',
            },
          ]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    const newHistory: ChatMessage[] = [...messages, { role: 'user', content: userMsg, time: 'Just now' }];
    setMessages(newHistory);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: newHistory,
          mode: user?.selectedMode || 'newbie',
          knownLanguage: user?.knownLanguage || 'tamil',
        }),
      });
      const data = await res.json();
      setMessages([...newHistory, { role: 'assistant', content: data.reply, time: 'Just now' }]);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto flex flex-col h-[calc(100vh-80px)]">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-blue to-brand-purple text-white flex items-center justify-center shadow-md">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-black text-navy-900 tracking-tight font-display">
                  AI English Learning Assistant
                </h1>
                <span className="text-xs text-slate-500">
                  Mode: <strong className="text-brand-blue capitalize">{user?.selectedMode || 'Newbie'}</strong> • Support:{' '}
                  <strong className="text-brand-purple capitalize">{user?.knownLanguage || 'Tamil'}</strong>
                </span>
              </div>
            </div>

            <button
              onClick={() => setMessages(messages.slice(0, 1))}
              className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto py-6 space-y-4 pr-1">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-3 max-w-2xl ${
                  m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold shadow-xs ${
                    m.role === 'user' ? 'bg-navy-900 text-white' : 'bg-brand-purple text-white'
                  }`}
                >
                  {m.role === 'user' ? 'You' : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-navy-900 text-white rounded-tr-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.content}</div>
                  {m.role === 'assistant' && (
                    <button
                      onClick={() => speakText(m.content)}
                      className="mt-2 text-slate-400 hover:text-brand-blue flex items-center gap-1 text-[11px] font-semibold"
                      title="Read Aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 italic">
                <Bot className="w-4 h-4 animate-spin text-brand-purple" />
                AI is typing guidance...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Question Prompts */}
          <div className="flex items-center gap-2 overflow-x-auto py-2 text-xs">
            {[
              'Explain simple past tense with examples',
              'How to introduce myself in a job interview?',
              'Translate: "I want to speak fluent English"',
              'Common mistakes between "hear" and "listen"',
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInput(p);
                }}
                className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-brand-blue hover:border-brand-blue text-[11px] font-semibold whitespace-nowrap transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="relative pt-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about English, grammar, words, or doubts in your language..."
              className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 pr-14 shadow-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-3 top-4.5 p-2 rounded-xl bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Mic,
  Sparkles,
  Bot,
  Play,
  RotateCcw,
  CheckCircle2,
  Users,
  Store,
  Briefcase,
  Compass,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { SpeechRecorder } from '@/components/audio/SpeechRecorder';

interface TurnMessage {
  sender: 'ai' | 'user';
  text: string;
}

export default function AiVoiceConversationPage() {
  const [user, setUser] = useState<any>(null);
  const [selectedScenario, setSelectedScenario] = useState('Shopping at a Store');
  const [dialogue, setDialogue] = useState<TurnMessage[]>([]);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [latestFeedback, setLatestFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const scenarios = [
    { title: 'Shopping at a Store', icon: Store, role: 'Shop Assistant' },
    { title: 'Campus Placement Interview', icon: Briefcase, role: 'HR Interviewer' },
    { title: 'Asking for Directions', icon: Compass, role: 'Local Passerby' },
    { title: 'Corporate Meeting Check-in', icon: Users, role: 'Project Manager' },
  ];

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) {
          setUser(d.user);
          // Initial greeting based on scenario
          setDialogue([
            {
              sender: 'ai',
              text: 'Hello! Welcome to our store. How may I assist you today?',
            },
          ]);
        }
      })
      .catch(() => {});
  }, []);

  const handleScenarioChange = (newScenario: string) => {
    setSelectedScenario(newScenario);
    setLatestFeedback(null);
    let greeting = 'Hello! Welcome. How can I assist you?';
    if (newScenario.includes('Interview')) {
      greeting = 'Welcome to the interview! To begin, could you please tell me a little about yourself?';
    } else if (newScenario.includes('Directions')) {
      greeting = 'Excuse me, are you looking for Central Station or the Library?';
    } else if (newScenario.includes('Meeting')) {
      greeting = 'Good morning everyone. Let us start today’s sync on the sprint deliverables.';
    }
    setDialogue([{ sender: 'ai', text: greeting }]);
    speak(greeting);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  const handleSendTurn = async () => {
    if (!spokenTranscript.trim() || loading) return;

    const userText = spokenTranscript.trim();
    setSpokenTranscript('');
    const newDialogue: TurnMessage[] = [...dialogue, { sender: 'user', text: userText }];
    setDialogue(newDialogue);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: selectedScenario,
          userSpeech: userText,
          history: newDialogue,
          mode: user?.selectedMode || 'newbie',
        }),
      });

      const data = await res.json();
      if (data?.replyText) {
        setDialogue([...newDialogue, { sender: 'ai', text: data.replyText }]);
        setLatestFeedback(data.feedback);
        speak(data.replyText);
      }
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <Volume2 className="w-6 h-6 text-brand-purple" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                AI Voice Conversation Practice
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Interactive voice dialogue. Speak into your microphone and practice natural conversation with AI.
            </p>
          </div>

          {/* Scenario Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {scenarios.map((sc, i) => {
              const Icon = sc.icon;
              const isSelected = selectedScenario === sc.title;
              return (
                <button
                  key={i}
                  onClick={() => handleScenarioChange(sc.title)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{sc.title}</span>
                </button>
              );
            })}
          </div>

          {/* Conversation Transcript Display */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 max-h-[360px] overflow-y-auto">
            {dialogue.map((turn, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-xl ${
                  turn.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                    turn.sender === 'user' ? 'bg-brand-blue text-white' : 'bg-brand-purple text-white'
                  }`}
                >
                  {turn.sender === 'user' ? 'You' : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    turn.sender === 'user'
                      ? 'bg-blue-50 border border-blue-100 text-navy-900'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {turn.text}
                  {turn.sender === 'ai' && (
                    <button
                      onClick={() => speak(turn.text)}
                      className="mt-1 text-slate-400 hover:text-brand-purple flex items-center gap-1 text-[10px]"
                    >
                      <Volume2 className="w-3 h-3" /> Replay Voice
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Feedback Tip */}
          {latestFeedback && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Tutor Tip:</strong> {latestFeedback}
              </span>
            </div>
          )}

          {/* Microphone Speech Input */}
          <div className="space-y-3">
            <SpeechRecorder
              onTranscriptReady={(t) => setSpokenTranscript(t)}
              placeholder="Tap to Speak your reply to the AI, or type it here..."
            />

            <div className="flex justify-end">
              <button
                onClick={handleSendTurn}
                disabled={loading || !spokenTranscript.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold text-xs shadow-md hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                <Bot className="w-4 h-4" />
                <span>{loading ? 'AI Speaking...' : 'Send Spoken Turn to AI'}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

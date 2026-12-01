'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, Mic, PenTool, CheckCircle2, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { SpeechRecorder } from '@/components/audio/SpeechRecorder';

export default function DailyChallengesPage() {
  const [user, setUser] = useState<any>(null);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [writingAnswer, setWritingAnswer] = useState('');
  const [speakingDone, setSpeakingDone] = useState(false);
  const [writingDone, setWritingDone] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const handleCompleteSpeaking = () => {
    if (!spokenTranscript.trim()) {
      alert('Please speak before completing the challenge.');
      return;
    }
    setSpeakingDone(true);
  };

  const handleCompleteWriting = () => {
    if (!writingAnswer.trim()) {
      alert('Please write your response before completing.');
      return;
    }
    setWritingDone(true);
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
              <Trophy className="w-6 h-6 text-brand-purple" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Daily Speaking & Writing Challenges
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Complete daily micro-challenges to sustain your learning streak and earn XP rewards.
            </p>
          </div>

          {/* Speaking Challenge */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Mic className="w-5 h-5 text-brand-blue" />
                <h3 className="text-base font-bold text-navy-900">Today's Speaking Challenge</h3>
              </div>
              <span className="text-xs font-bold text-emerald-600">+35 XP</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              Prompt: "Introduce yourself, mention your city, and explain one habit that makes you productive."
            </p>

            <SpeechRecorder onTranscriptReady={(t) => setSpokenTranscript(t)} />

            <div className="flex justify-end pt-2">
              <button
                onClick={handleCompleteSpeaking}
                disabled={speakingDone}
                className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  speakingDone
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-navy-900 text-white hover:bg-navy-800'
                }`}
              >
                {speakingDone ? '✓ Challenge Completed!' : 'Submit Speaking Challenge'}
              </button>
            </div>
          </div>

          {/* Writing Challenge */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <PenTool className="w-5 h-5 text-brand-purple" />
                <h3 className="text-base font-bold text-navy-900">Today's Writing Challenge</h3>
              </div>
              <span className="text-xs font-bold text-emerald-600">+35 XP</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              Prompt: "Write 3 distinct sentences describing your favorite book, movie, or mentor and why they inspire you."
            </p>

            <textarea
              rows={4}
              value={writingAnswer}
              onChange={(e) => setWritingAnswer(e.target.value)}
              placeholder="Write your response here..."
              className="w-full p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-purple/30 text-sm"
            />

            <div className="flex justify-end pt-2">
              <button
                onClick={handleCompleteWriting}
                disabled={writingDone}
                className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  writingDone
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-navy-900 text-white hover:bg-navy-800'
                }`}
              >
                {writingDone ? '✓ Challenge Completed!' : 'Submit Writing Challenge'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

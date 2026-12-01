'use client';

import React, { useState, useEffect } from 'react';
import { Headphones, Volume2, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

export default function ListeningPracticePage() {
  const [user, setUser] = useState<any>(null);
  const [activeAudioIdx, setActiveAudioIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const listeningDrills = [
    {
      title: 'Audio 1: Meeting at the Airport',
      transcript:
        'Good evening passengers. Flight SV-402 to London is now boarding at Gate Number 14. Please have your boarding pass and identification ready.',
      speedRate: 0.85,
      questions: [
        {
          q: 'Where is Flight SV-402 heading to?',
          options: ['Paris', 'London', 'New York', 'Dubai'],
          correct: 1,
        },
        {
          q: 'Which Gate should passengers proceed to?',
          options: ['Gate 4', 'Gate 14', 'Gate 40', 'Gate 2'],
          correct: 1,
        },
      ],
    },
    {
      title: 'Audio 2: Ordering at a Cafe',
      transcript:
        'Hi there! I would like an iced latte with oat milk, and one blueberry muffin please. Could you warm up the muffin?',
      speedRate: 0.9,
      questions: [
        {
          q: 'What kind of milk was ordered?',
          options: ['Whole milk', 'Almond milk', 'Oat milk', 'Soy milk'],
          correct: 2,
        },
        {
          q: 'What request was made regarding the muffin?',
          options: ['Pack it in a box', 'Warm it up', 'Add extra sugar', 'Cancel it'],
          correct: 1,
        },
      ],
    },
  ];

  const currentDrill = listeningDrills[activeAudioIdx];

  const playDrillAudio = () => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(currentDrill.transcript);
      u.lang = 'en-US';
      u.rate = currentDrill.speedRate;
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Headphones className="w-6 h-6 text-brand-purple" />
                <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                  Listening Comprehension Lab
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Train your ears to understand native English pacing, global accents, and context.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {listeningDrills.map((d, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveAudioIdx(i);
                    setSelectedAnswers({});
                    setSubmitted(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeAudioIdx === i ? 'bg-navy-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  Track {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Player Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-navy-900">{currentDrill.title}</span>
              <span className="text-xs text-slate-400">Pacing: {currentDrill.speedRate}x</span>
            </div>

            {/* Play Button & Audio Visualizer */}
            <div className="p-8 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 text-white flex flex-col items-center justify-center space-y-4">
              <button
                onClick={playDrillAudio}
                className="w-16 h-16 rounded-full bg-brand-blue hover:bg-brand-blue-light text-white flex items-center justify-center shadow-lg hover:scale-105 transition-all"
                title="Play Audio"
              >
                <Play className="w-8 h-8 fill-white ml-1" />
              </button>
              <span className="text-xs font-semibold text-slate-300">
                Click Play to listen to the dialogue carefully
              </span>
            </div>

            {/* Comprehension Questions */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Listening Comprehension Questions:
              </h3>
              {currentDrill.questions.map((q, qIdx) => (
                <div key={qIdx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-sm font-bold text-navy-900">
                    {qIdx + 1}. {q.q}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = selectedAnswers[qIdx] === oIdx;
                      const isCorrect = oIdx === q.correct;

                      return (
                        <button
                          key={oIdx}
                          onClick={() => setSelectedAnswers({ ...selectedAnswers, [qIdx]: oIdx })}
                          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                            isSelected
                              ? submitted
                                ? isCorrect
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                  : 'bg-red-50 border-red-300 text-red-800'
                                : 'bg-navy-900 text-white border-navy-900'
                              : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSubmitted(true)}
                className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm transition-colors"
              >
                Submit Answers
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

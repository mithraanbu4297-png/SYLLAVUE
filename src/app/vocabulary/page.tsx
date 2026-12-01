'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Volume2, CheckCircle2, RotateCcw, Award } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { VOCABULARY_LIST, VocabularyItem } from '@/data/vocabularyData';

export default function VocabularyPage() {
  const [user, setUser] = useState<any>(null);
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const word: VocabularyItem = VOCABULARY_LIST[activeWordIdx] || VOCABULARY_LIST[0];

  const playPronunciation = (w: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(w);
      u.lang = 'en-US';
      u.rate = 0.85;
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
                <Sparkles className="w-6 h-6 text-amber-500" />
                <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                  Daily Vocabulary Challenge
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Expand your lexicon daily with native translations and contextual quizzes.
              </p>
            </div>

            {/* Word selector tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {VOCABULARY_LIST.map((v, i) => (
                <button
                  key={v.id}
                  onClick={() => {
                    setActiveWordIdx(i);
                    setSelectedQuizIdx(null);
                    setQuizSubmitted(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeWordIdx === i ? 'bg-navy-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
                  }`}
                >
                  {v.word}
                </button>
              ))}
            </div>
          </div>

          {/* Main Vocabulary Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                {word.mode} Track
              </span>
              <button
                onClick={() => playPronunciation(word.word)}
                className="flex items-center gap-1.5 text-xs font-bold text-brand-purple hover:underline"
              >
                <Volume2 className="w-4 h-4" /> Listen Pronunciation
              </button>
            </div>

            <div>
              <div className="flex items-baseline gap-3">
                <h2 className="text-4xl font-black text-navy-900 font-display">{word.word}</h2>
                <span className="text-sm font-mono text-slate-400">{word.phonetic}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold italic">
                  {word.partOfSpeech}
                </span>
              </div>
              <p className="text-sm text-slate-700 mt-3 leading-relaxed">{word.definition}</p>
            </div>

            {/* Native Language Meaning */}
            {user?.knownLanguage && word.nativeTranslations[user.knownLanguage] && (
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple block">
                  Meaning in {user.knownLanguage.toUpperCase()}:
                </span>
                <div className="text-base font-bold text-navy-900">
                  {word.nativeTranslations[user.knownLanguage]}
                </div>
              </div>
            )}

            {/* Example in Context */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 italic leading-relaxed">
              "{word.exampleSentence}"
            </div>

            {/* Synonyms & Antonyms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Synonyms:</span>
                <div className="flex flex-wrap gap-1.5">
                  {word.synonyms.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Antonyms:</span>
                <div className="flex flex-wrap gap-1.5">
                  {word.antonyms.map((a, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Daily Vocabulary Quiz */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" /> Retention Quiz:
              </span>
              <div className="text-sm font-semibold text-slate-800">{word.quiz.question}</div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {word.quiz.options.map((opt, oIdx) => {
                  const isChosen = selectedQuizIdx === oIdx;
                  const isCorrect = oIdx === word.quiz.correctIndex;

                  return (
                    <button
                      key={oIdx}
                      onClick={() => {
                        setSelectedQuizIdx(oIdx);
                        setQuizSubmitted(true);
                      }}
                      className={`p-3.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                        isChosen
                          ? isCorrect
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : 'bg-red-50 border-red-300 text-red-800'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizSubmitted && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Word learned! +25 XP added to your profile.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

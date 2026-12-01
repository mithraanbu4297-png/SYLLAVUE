'use client';

import React, { useState, useEffect } from 'react';
import { BookMarked, Clock, CheckCircle2, Volume2, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

export default function ReadingPracticePage() {
  const [user, setUser] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const passage = {
    title: 'The Art of Confident Conversation',
    text: `Confidence in spoken English does not originate from memorizing an enormous dictionary of complex words. Rather, it blossoms when a speaker focuses wholeheartedly on connection and clarity. When communicating, prioritize listening before formulating your response. Notice the rhythm of the conversation, maintain friendly eye contact, and do not fear small grammatical pauses. Even native speakers pause to collect their thoughts. True fluency is the courage to express your ideas openly without apologizing for your accent.`,
    questions: [
      {
        question: 'According to the passage, where does confident conversation truly originate?',
        options: [
          'From memorizing thousands of rare words',
          'From connection and clarity',
          'From speaking as loudly as possible',
          'From rushing without pauses',
        ],
        correct: 1,
      },
      {
        question: 'What should a speaker prioritize during a conversation?',
        options: [
          'Checking their smartphone',
          'Listening before formulating a response',
          'Interrupting the other person',
          'Writing notes secretly',
        ],
        correct: 1,
      },
      {
        question: 'What is true fluency described as in the concluding sentence?',
        options: [
          'Having zero regional accent',
          'The courage to express ideas openly without apologizing',
          'Winning an argument',
          'Never speaking in public',
        ],
        correct: 1,
      },
    ],
  };

  const handleCheck = () => {
    let correctCount = 0;
    passage.questions.forEach((q, idx) => {
      if (answers[idx] === q.correct) correctCount += 1;
    });
    setScore(Math.round((correctCount / passage.questions.length) * 100));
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
              <BookMarked className="w-6 h-6 text-brand-blue" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Reading Comprehension Hub
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Read editorial paragraphs, absorb sentence rhythm, and test your retention.
            </p>
          </div>

          {/* Reading Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-navy-900">{passage.title}</span>
              <span className="text-xs text-slate-400">Word Count: 105 words</span>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-800 leading-relaxed font-serif">
              {passage.text}
            </div>

            {/* Questions */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Comprehension Checks:</h3>
              {passage.questions.map((q, idx) => (
                <div key={idx} className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="text-sm font-bold text-navy-900">
                    {idx + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        onClick={() => setAnswers({ ...answers, [idx]: oIdx })}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                          answers[idx] === oIdx
                            ? 'bg-navy-900 text-white border-navy-900'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {score !== null && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center">
                Score: {score}% • Great reading comprehension!
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleCheck}
                className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-sm transition-colors"
              >
                Check Comprehension
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

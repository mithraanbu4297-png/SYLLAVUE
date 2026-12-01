'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileCheck,
  Award,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Volume2,
  Mic,
  PenTool,
  Check,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { getExamById, ExamDefinition } from '@/data/examsData';
import confetti from 'canvas-confetti';

export default function ExamSessionPage({ params }: { params: { examId: string } }) {
  const router = useRouter();
  const exam: ExamDefinition | null = getExamById(params.examId);

  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!exam) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <h2 className="text-2xl font-bold text-navy-900">Examination Not Found</h2>
          <Link href="/assessments" className="text-sm font-bold text-brand-blue hover:underline">
            ← Return to Assessments
          </Link>
        </div>
      </div>
    );
  }

  const currentQ = exam.questions[currentQIdx];

  const handleSelectAnswer = (qId: string, val: any) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const playQuestionAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  const handleSubmitExam = async () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < exam.questions.length) {
      const confirmSubmit = confirm(
        `You have answered ${answeredCount} of ${exam.questions.length} questions. Do you want to submit anyway?`
      );
      if (!confirmSubmit) return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/assessments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: exam.examId,
          answers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed.');
      }

      setResult(data);
      if (data.passed) {
        confetti({ particleCount: 120, spread: 80 });
      }
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-4xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1">
        {result ? (
          /* ================= RESULT SCREEN ================= */
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-8 text-center animate-fadeIn">
            <div className="space-y-3">
              <div
                className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-lg ${
                  result.passed
                    ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-white'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                <Award className="w-10 h-10" />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Examination Result
              </span>

              <h1 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
                {result.passed ? '🎉 Congratulations! You Passed!' : 'Exam Not Passed (Retake Recommended)'}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                {result.passed
                  ? `You achieved ${result.score}% (Passing: ${result.passingScore ?? exam.passingScore}%). Your performance across all 4 skills has officially unlocked your certificate!`
                  : `You scored ${result.score}%. The required passing mark is ${result.passingScore ?? exam.passingScore}%. You can review the course materials and retake the exam.`}
              </p>
            </div>

            {/* Score & Skill Breakdown */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 max-w-xl mx-auto space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Overall Score</span>
                <span className="text-3xl font-black text-navy-900 font-display">{result.score}%</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {Object.entries(result.skillBreakdown || {}).map(([skill, val]: [string, any]) => (
                  <div key={skill} className="p-3 rounded-2xl bg-white border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400">{skill}</span>
                    <div className="text-base font-black text-navy-900">{val}%</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Issued Certificate Banner */}
            {result.issuedCertificate && (
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 max-w-xl mx-auto flex items-center justify-between">
                <div className="text-left space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Official Certificate Issued</span>
                  <div className="text-sm font-bold text-navy-900">{result.issuedCertificate.certificateId}</div>
                </div>
                <Link
                  href="/certificates"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-950 font-bold text-xs shadow-sm transition-colors"
                >
                  View Certificate
                </Link>
              </div>
            )}

            {/* Critical Business Rule Unlock Notification */}
            {result.unlockedNextModes && result.unlockedNextModes.length > 0 && (
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 max-w-xl mx-auto text-xs text-blue-900 font-semibold">
                🚀 <strong>New Tracks Unlocked:</strong> You can now enroll in{' '}
                {result.unlockedNextModes.map((m: string) => m.toUpperCase()).join(' and ')} mode!
              </div>
            )}

            <div className="flex items-center justify-center gap-4 pt-4">
              <Link
                href="/dashboard"
                className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/select-mode"
                className="px-6 py-3 rounded-xl border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-50"
              >
                Switch / Unlock Next Track
              </Link>
            </div>
          </div>
        ) : (
          /* ================= LIVE EXAM QUESTION SCREEN ================= */
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
                  Question {currentQIdx + 1} of {exam.questions.length}
                </span>
                <h3 className="text-sm font-bold text-navy-900">{exam.title}</h3>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{exam.durationMinutes} mins</span>
              </div>
            </div>

            {/* Question Section Pill */}
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-blue text-[10px] font-black uppercase tracking-wider border border-blue-200">
                {currentQ.section} Section
              </span>
              <span className="text-xs text-slate-400">Points: {currentQ.points}</span>
            </div>

            {/* Reading Passage if applicable */}
            {currentQ.readingPassage && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed font-serif">
                <span className="font-sans font-bold text-slate-400 uppercase text-[10px] block mb-1">
                  Reading Passage:
                </span>
                {currentQ.readingPassage}
              </div>
            )}

            {/* Main Prompt */}
            <div className="text-base sm:text-lg font-bold text-navy-900 leading-snug">
              {currentQ.prompt}
            </div>

            {/* Question Interactive Input by Type */}
            {currentQ.type === 'mcq' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {currentQ.options?.map((opt, oIdx) => {
                  const isSelected = answers[currentQ.id] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleSelectAnswer(currentQ.id, oIdx)}
                      className={`p-4 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all ${
                        isSelected
                          ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'writing' && (
              <div className="space-y-2 pt-2">
                <textarea
                  rows={5}
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                  placeholder="Type your mandatory written assessment here in English..."
                  className="w-full p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-sm leading-relaxed"
                />
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <PenTool className="w-3.5 h-3.5" />
                  Mandatory Writing Section. Evaluated on spelling, grammar, and sentence structure.
                </div>
              </div>
            )}

            {currentQ.type === 'speaking_prompt' && (
              <div className="space-y-2 pt-2">
                <textarea
                  rows={4}
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                  placeholder="Type your spoken speech transcription or response here..."
                  className="w-full p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-purple/30 text-sm leading-relaxed"
                />
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5" />
                  Speaking Section. Type or transcribe what you would speak in this scenario.
                </div>
              </div>
            )}

            {/* Bottom Nav: Question Jump & Submit */}
            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setCurrentQIdx((prev) => Math.max(0, prev - 1))}
                disabled={currentQIdx === 0}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                ← Previous
              </button>

              {currentQIdx < exam.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQIdx((prev) => prev + 1)}
                  className="px-6 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800 transition-colors flex items-center gap-1.5"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  disabled={submitting}
                  className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                >
                  {submitting ? 'Evaluating with AI...' : 'Finish & Submit Exam'}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

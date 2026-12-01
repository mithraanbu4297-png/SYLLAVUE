'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Volume2,
  Sparkles,
  Check,
  X,
  RotateCcw,
  Bot,
  Award,
  Play,
  BookOpen,
  Mic,
  PenTool,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { getLessonContent, LessonContent } from '@/data/lessonsData';
import { COURSES_CATALOG } from '@/data/coursesData';
import confetti from 'canvas-confetti';

export default function LessonPlayerPage({
  params,
}: {
  params: { courseId: string; lessonId: string };
}) {
  const router = useRouter();
  const { courseId, lessonId } = params;
  const course = COURSES_CATALOG.find((c) => c.courseId === courseId);
  const lessonData: LessonContent = getLessonContent(courseId, lessonId);

  // Stages: 0=LEARN, 1=UNDERSTAND, 2=PRACTICE, 3=APPLY, 4=AI FEEDBACK, 5=COURSE TEST
  const [currentStage, setCurrentStage] = useState<number>(0);
  const [user, setUser] = useState<any>(null);
  const [showNativeTranslation, setShowNativeTranslation] = useState<boolean>(true);

  // Stage 2 Understand quick check state
  const [understandChoice, setUnderstandChoice] = useState<number | null>(null);

  // Stage 3 Practice state
  const [practiceMcqChoice, setPracticeMcqChoice] = useState<number | null>(null);
  const [practiceFillChoice, setPracticeFillChoice] = useState<string | null>(null);
  const [jumbledAnswer, setJumbledAnswer] = useState<string[]>([]);

  // Stage 4 Apply state
  const [applyResponse, setApplyResponse] = useState<string>('');

  // Stage 5 AI Feedback state
  const [analyzingAi, setAnalyzingAi] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<any>(null);

  // Stage 6 Test state
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({});
  const [testSubmitted, setTestSubmitted] = useState<boolean>(false);
  const [testScore, setTestScore] = useState<number>(0);
  // Admin-configured pass mark; falls back to the lesson's authored value.
  const [testPassThreshold, setTestPassThreshold] = useState<number>(
    lessonData.testStage.passingScorePercentage
  );

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});

    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.coursePassThreshold === 'number') setTestPassThreshold(d.coursePassThreshold);
      })
      .catch(() => {});
  }, []);

  const stagesMeta = [
    { label: 'Learn', icon: BookOpen },
    { label: 'Understand', icon: CheckCircle2 },
    { label: 'Practice', icon: Sparkles },
    { label: 'Apply', icon: PenTool },
    { label: 'AI Feedback', icon: Bot },
    { label: 'Course Test', icon: Award },
  ];

  const handleSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  const handleStageComplete = async (stageKey: string, scoreVal?: number) => {
    try {
      const res = await fetch('/api/courses/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          mode: lessonData.mode,
          stage: stageKey,
          score: scoreVal,
        }),
      });
      return await res.json().catch(() => null);
    } catch (e) {
      console.warn('Progress update error:', e);
      return null;
    }
  };

  const submitApplyTask = async () => {
    if (!applyResponse.trim()) {
      alert('Please write or transcribe your response before asking AI for feedback.');
      return;
    }
    setAnalyzingAi(true);
    setCurrentStage(4); // Move to AI Feedback stage

    try {
      const res = await fetch('/api/ai/writing-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: applyResponse,
          promptTitle: lessonData.applyStage.prompt,
          mode: lessonData.mode,
        }),
      });
      const data = await res.json();
      setAiResult(data.evaluation);
      handleStageComplete('apply');
      handleStageComplete('aiFeedback');
    } catch (e) {
      console.warn('AI feedback error:', e);
    } finally {
      setAnalyzingAi(false);
    }
  };

  const submitCourseTest = async () => {
    let earned = 0;
    const questions = lessonData.testStage.questions;
    questions.forEach((q) => {
      if (testAnswers[q.id] === q.correctIndex) earned += 1;
    });

    const calculated = Math.round((earned / questions.length) * 100);
    setTestScore(calculated);
    setTestSubmitted(true);

    if (calculated >= testPassThreshold) {
      confetti({ particleCount: 80, spread: 60 });
      await handleStageComplete('test', calculated);
    } else {
      // Still persist the attempt so the server records the low score.
      await handleStageComplete('test', calculated);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      {/* Top Breadcrumb & 6-Stage Progress Indicator */}
      <div className="bg-white border-b border-slate-200 sticky top-20 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={`/courses/${courseId}`}
              className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {course?.title || 'Course'}
              </div>
              <h2 className="text-sm font-black text-navy-900 tracking-tight">{lessonData.title}</h2>
            </div>
          </div>

          {/* 6 Stage Buttons / Steps */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {stagesMeta.map((s, idx) => {
              const Icon = s.icon;
              const isCurrent = currentStage === idx;
              const isPassed = currentStage > idx;

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentStage(idx)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isCurrent
                      ? 'bg-navy-900 text-white shadow-sm'
                      : isPassed
                      ? 'bg-blue-50 text-brand-blue border border-blue-200'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{idx + 1}. {s.label}</span>
                  {isPassed && <Check className="w-3 h-3 text-brand-blue ml-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Stage Interactive Area */}
      <main className="max-w-4xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1">
        {/* ================= STAGE 1: LEARN ================= */}
        {currentStage === 0 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> Stage 1: Learn the Concepts
              </span>
              <button
                onClick={() => setShowNativeTranslation(!showNativeTranslation)}
                className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                {showNativeTranslation ? '🌐 Hide Mother Tongue Support' : '🌐 Show Mother Tongue Support'}
              </button>
            </div>

            {/* Explanation */}
            <div className="space-y-3">
              <h3 className="text-xl font-black text-navy-900 font-display">Lesson Foundation</h3>
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {lessonData.learnStage.textExplanation}
              </p>
            </div>

            {/* Key Examples */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Core Examples & Audio:</h4>
              <div className="space-y-3">
                {lessonData.learnStage.examples.map((ex, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-base font-bold text-navy-900">{ex.english}</div>
                      <p className="text-xs text-slate-600">{ex.explanation}</p>
                      {showNativeTranslation && ex.nativeTranslation && user?.knownLanguage && ex.nativeTranslation[user.knownLanguage] && (
                        <div className="text-xs font-semibold text-brand-purple pt-1">
                          ↳ {ex.nativeTranslation[user.knownLanguage]}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleSpeech(ex.english)}
                      className="p-2 rounded-xl bg-white text-brand-blue border border-blue-200 hover:bg-blue-50 transition-colors shrink-0"
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Vocabulary Table */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Essential Vocabulary:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {lessonData.learnStage.vocabulary.map((v, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy-900 text-sm">{v.word}</span>
                      <button onClick={() => handleSpeech(v.word)} className="text-slate-400 hover:text-brand-blue">
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">{v.phonetic}</div>
                    <div className="text-xs text-slate-600 leading-tight">{v.meaning}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => {
                  handleStageComplete('learn');
                  setCurrentStage(1);
                }}
                className="px-6 py-3 rounded-xl bg-navy-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-navy-800 transition-colors shadow-sm"
              >
                <span>Proceed to Stage 2: Understand</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 2: UNDERSTAND ================= */}
        {currentStage === 1 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-purple flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Stage 2: Understand the Context
              </span>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-black text-navy-900 font-display">Core Concept</h3>
              <p className="text-sm text-slate-700 leading-relaxed bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
                {lessonData.understandStage.coreConcept}
              </p>
            </div>

            {/* Real Life Scenarios */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Real-Life Dialogue:</h4>
              {lessonData.understandStage.realLifeScenarios.map((sc, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">{sc.context}</span>
                  <div className="text-sm font-semibold text-navy-900 italic">"{sc.dialogue}"</div>
                  <p className="text-xs text-slate-600">{sc.explanation}</p>
                </div>
              ))}
            </div>

            {/* Quick Understanding Check */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Check:</h4>
              {lessonData.understandStage.quickChecks.map((qc, i) => (
                <div key={i} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="text-sm font-bold text-navy-900">{qc.question}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {qc.options.map((opt, oIdx) => {
                      const isChosen = understandChoice === oIdx;
                      const isCorrect = oIdx === qc.correctIndex;

                      return (
                        <button
                          key={oIdx}
                          onClick={() => setUnderstandChoice(oIdx)}
                          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                            isChosen
                              ? isCorrect
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                : 'bg-red-50 border-red-300 text-red-800'
                              : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {understandChoice !== null && (
                    <div className="text-xs text-slate-600 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      💡 <strong>Explanation:</strong> {qc.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setCurrentStage(0)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                ← Back
              </button>
              <button
                onClick={() => {
                  handleStageComplete('understand');
                  setCurrentStage(2);
                }}
                className="px-6 py-3 rounded-xl bg-navy-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-navy-800 transition-colors shadow-sm"
              >
                <span>Proceed to Stage 3: Practice</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 3: PRACTICE ================= */}
        {currentStage === 2 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Stage 3: Interactive Practice
              </span>
            </div>

            {/* Drill 1: MCQ */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Exercise 1: Multiple Choice</h4>
              {lessonData.practiceStage.mcqs.map((mcq, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-sm font-bold text-navy-900">{mcq.question}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {mcq.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        onClick={() => setPracticeMcqChoice(oIdx)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                          practiceMcqChoice === oIdx
                            ? oIdx === mcq.correctIndex
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : 'bg-red-50 border-red-300 text-red-800'
                            : 'border-slate-200 bg-white hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {mcq.hint && (
                    <div className="text-[11px] text-slate-400">💡 Hint: {mcq.hint}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Drill 2: Fill in the Blank */}
            {lessonData.practiceStage.fillInBlanks.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Exercise 2: Fill in the Blank</h4>
                {lessonData.practiceStage.fillInBlanks.map((fib, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="text-sm font-bold text-navy-900">
                      {fib.sentenceWithBlank.replace('___', `[ ${practiceFillChoice || '____'} ]`)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {fib.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          onClick={() => setPracticeFillChoice(opt)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                            practiceFillChoice === opt
                              ? opt.toLowerCase() === fib.answer.toLowerCase()
                                ? 'bg-emerald-500 text-white border-emerald-600'
                                : 'bg-red-500 text-white border-red-600'
                              : 'bg-white border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setCurrentStage(1)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                ← Back
              </button>
              <button
                onClick={() => {
                  handleStageComplete('practice');
                  setCurrentStage(3);
                }}
                className="px-6 py-3 rounded-xl bg-navy-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-navy-800 transition-colors shadow-sm"
              >
                <span>Proceed to Stage 4: Apply</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 4: APPLY ================= */}
        {currentStage === 3 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                <PenTool className="w-4 h-4" /> Stage 4: Real-Life Application
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-navy-900 font-display">
                {lessonData.applyStage.taskType === 'speaking' ? 'Spoken Expression Task' : 'Writing & Syntax Task'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">{lessonData.applyStage.instructions}</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Prompt:</span>
              <div className="text-sm font-bold text-navy-900">{lessonData.applyStage.prompt}</div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Your Answer / Response:
              </label>
              <textarea
                rows={4}
                value={applyResponse}
                onChange={(e) => setApplyResponse(e.target.value)}
                placeholder="Type your response here. In the next stage, AI will analyze your grammar, vocabulary, and structure..."
                className="w-full p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-sm leading-relaxed"
              />
            </div>

            {/* Hints & Sample */}
            <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-brand-blue uppercase text-[10px] block">Helpful Hints:</span>
              <ul className="list-disc list-inside space-y-0.5">
                {lessonData.applyStage.hints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setCurrentStage(2)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                ← Back
              </button>
              <button
                onClick={submitApplyTask}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-bold text-xs flex items-center gap-2 hover:opacity-95 shadow-md"
              >
                <Bot className="w-4 h-4" />
                <span>Submit & Get AI Feedback</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 5: AI FEEDBACK ================= */}
        {currentStage === 4 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-purple flex items-center gap-1.5">
                <Bot className="w-4 h-4" /> Stage 5: Intelligent AI Analysis
              </span>
            </div>

            {analyzingAi ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-10 h-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="text-sm font-bold text-navy-900">AI Tutor is reviewing your response...</div>
                <div className="text-xs text-slate-400">Checking spelling, grammar, syntax, and tone</div>
              </div>
            ) : aiResult ? (
              <div className="space-y-6">
                {/* Score banner */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">
                      AI Quality Score:
                    </span>
                    <div className="text-3xl font-black text-navy-900 font-display">{aiResult.score} / 100</div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    {aiResult.score >= 80 ? 'Proficient Expression' : 'Developing Fluency'}
                  </span>
                </div>

                {/* Improved Revision */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Polished & Improved Version:
                  </span>
                  <div className="text-sm font-bold text-emerald-800 bg-white p-3.5 rounded-xl border border-slate-200 leading-relaxed">
                    "{aiResult.improvedVersion}"
                  </div>
                </div>

                {/* Overall Feedback */}
                <div className="text-xs text-slate-600 bg-blue-50/50 p-4 rounded-2xl border border-blue-100 leading-relaxed">
                  💡 <strong>Tutor's Advice:</strong> {aiResult.overallFeedback}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                Submit an answer in Stage 4 to receive AI review.
              </div>
            )}

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setCurrentStage(3)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                ← Back to Apply
              </button>
              <button
                onClick={() => setCurrentStage(5)}
                className="px-6 py-3 rounded-xl bg-navy-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-navy-800 transition-colors shadow-sm"
              >
                <span>Proceed to Stage 6: Course Test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 6: COURSE TEST ================= */}
        {currentStage === 5 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                <Award className="w-4 h-4" /> Stage 6: Final Course Assessment
              </span>
              <span className="text-xs text-slate-400">
                Passing Score: {testPassThreshold}%
              </span>
            </div>

            {testSubmitted ? (
              <div className="space-y-6 text-center py-4">
                <div
                  className={`p-6 rounded-3xl border-2 max-w-md mx-auto space-y-3 ${
                    testScore >= testPassThreshold
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  <div className="text-4xl font-black font-display">{testScore}%</div>
                  <h3 className="text-lg font-bold">
                    {testScore >= testPassThreshold
                      ? '🎉 Course Module Passed!'
                      : 'Needs Revision. You can retake.'}
                  </h3>
                  <p className="text-xs leading-relaxed">
                    {testScore >= testPassThreshold
                      ? 'Congratulations! You have completed all 6 stages of this course and earned +50 XP.'
                      : `A minimum of ${testPassThreshold}% is required to complete this module. Review the lesson and retake.`}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-4 pt-2">
                  <button
                    onClick={() => {
                      setTestSubmitted(false);
                      setTestAnswers({});
                    }}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
                  >
                    Retake Test
                  </button>
                  <Link
                    href={`/courses/${courseId}`}
                    className="px-6 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs hover:bg-navy-800"
                  >
                    Back to Course Syllabus
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4">
                  {lessonData.testStage.questions.map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-navy-900">
                          {idx + 1}. {q.question}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {q.skill}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => setTestAnswers({ ...testAnswers, [q.id]: oIdx })}
                            className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                              testAnswers[q.id] === oIdx
                                ? 'bg-navy-900 text-white border-navy-900'
                                : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setCurrentStage(4)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                  >
                    ← Back to AI Feedback
                  </button>
                  <button
                    onClick={submitCourseTest}
                    className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Submit Course Test
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

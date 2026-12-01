'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  BookOpen,
  ArrowRight,
  Flame,
  Award,
  Trophy,
  CheckCircle2,
  Clock,
  Mic,
  PenTool,
  RotateCcw,
  Volume2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { getWordOfTheDay } from '@/data/vocabularyData';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/user/stats')
      .then((res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((d) => {
        if (d) setData(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-semibold text-slate-500">Loading your SYLLAVUE learning dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  const user = data?.user || {
    name: 'Learner',
    selectedMode: 'newbie',
    knownLanguage: 'tamil',
    xp: 150,
    currentStreak: 3,
    badges: ['welcome_learner', 'first_sentence'],
  };

  const progress = data?.progress || {
    totalCourses: 15,
    completedCoursesCount: 2,
    pendingCoursesCount: 13,
    completionPercentage: 13,
  };

  const weakSkills = data?.weakSkills || ['Pronunciation Intonation', 'Complex Sentence Formation'];
  const wordOfDay = getWordOfTheDay(user.selectedMode);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        {/* Learner Dashboard Sidebar */}
        <div className="hidden md:block">
          <LearnerSidebar
            userMode={user.selectedMode}
            knownLanguage={user.knownLanguage}
            xp={user.xp}
            streak={user.currentStreak}
          />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
          {/* Welcome Banner */}
          <div className="relative rounded-3xl bg-gradient-to-r from-navy-900 via-brand-blue to-brand-purple text-white p-6 sm:p-8 shadow-xl overflow-hidden">
            <div className="relative z-10 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-yellow-300">
                  {user.selectedMode} Track
                </span>
                <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-navy-950/40 text-xs font-bold text-amber-300">
                  <Flame className="w-4 h-4 fill-amber-400" /> {user.currentStreak} Day Learning Streak
                </span>
                <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-navy-950/40 text-xs font-bold text-purple-200">
                  <Trophy className="w-4 h-4 text-purple-300" /> {user.xp} XP Earned
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight font-display">
                Welcome back, {user.name}! 👋
              </h1>

              <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
                You are enrolled in the <strong>{user.selectedMode?.toUpperCase()}</strong> track with support in{' '}
                <strong className="capitalize">{user.knownLanguage}</strong>. Let's make continuous progress on your 4
                communication pillars today!
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/courses"
                  className="px-6 py-2.5 rounded-xl bg-white text-navy-900 hover:bg-slate-100 font-bold text-xs shadow-md transition-all inline-flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-brand-blue" />
                  <span>Continue Learning Courses</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/practice/writing-notebook"
                  className="px-5 py-2.5 rounded-xl bg-navy-800/80 hover:bg-navy-800 text-white font-bold text-xs border border-white/20 transition-all inline-flex items-center gap-2"
                >
                  <PenTool className="w-4 h-4 text-brand-purple-light" />
                  <span>Open Writing Notebook</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Progress Overview Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Overall Track Progress</span>
              <div className="text-3xl font-black text-brand-blue font-display">{progress.completionPercentage}%</div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-gradient-to-r from-brand-blue to-brand-purple rounded-full"
                  style={{ width: `${progress.completionPercentage}%` }}
                />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Completed Courses</span>
              <div className="text-3xl font-black text-emerald-600 font-display">
                {progress.completedCoursesCount} <span className="text-sm text-slate-400 font-normal">/ {progress.totalCourses}</span>
              </div>
              <div className="text-[11px] text-emerald-600 font-medium">Passed 6-stage requirements</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Pending Courses</span>
              <div className="text-3xl font-black text-slate-800 font-display">{progress.pendingCoursesCount}</div>
              <div className="text-[11px] text-slate-400 font-medium">Sequential progression</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Certificates Earned</span>
              <div className="text-3xl font-black text-amber-500 font-display">{data?.certificatesCount || 0}</div>
              <Link href="/certificates" className="text-[11px] text-brand-blue hover:underline font-semibold block">
                View & Verify Certificates →
              </Link>
            </div>
          </div>

          {/* Word of the Day & Daily Challenges Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Word of the Day */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-900">Vocabulary of the Day</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {wordOfDay.mode}
                </span>
              </div>

              <div>
                <div className="flex items-baseline gap-3">
                  <h3 className="text-3xl font-black text-brand-blue font-display">{wordOfDay.word}</h3>
                  <span className="text-xs text-slate-400 font-mono">{wordOfDay.phonetic}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold italic">
                    {wordOfDay.partOfSpeech}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{wordOfDay.definition}</p>
              </div>

              {/* Mother tongue translation */}
              {wordOfDay.nativeTranslations[user.knownLanguage] && (
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-slate-700">
                  <span className="font-bold text-brand-blue uppercase text-[10px] block mb-0.5">
                    Meaning in {user.knownLanguage.toUpperCase()}:
                  </span>
                  <span className="text-sm font-semibold">{wordOfDay.nativeTranslations[user.knownLanguage]}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs italic text-slate-600">
                "{wordOfDay.exampleSentence}"
              </div>

              <Link
                href="/vocabulary"
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Take Vocabulary Challenge</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Daily Speaking & Writing Challenges */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-brand-purple" />
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-900">Today's Daily Challenges</span>
                </div>
                <span className="text-xs font-bold text-emerald-600">+65 XP Available</span>
              </div>

              {/* Speaking Challenge Card */}
              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-brand-purple" />
                    <span className="text-xs font-bold text-navy-900">Daily Speaking Challenge</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">
                    {user.selectedMode === 'newbie'
                      ? 'Say: "Good morning! My name is Priya and I am learning English on SYLLAVUE."'
                      : user.selectedMode === 'student'
                      ? 'Speak 45 seconds on: "How student internships build critical industry communication."'
                      : 'Deliver a 60-second executive pitch on: "Balancing agile delivery with client SLAs."'}
                  </p>
                </div>
                <Link
                  href="/challenges"
                  className="px-3.5 py-2 rounded-xl bg-brand-purple text-white text-xs font-bold hover:opacity-90 shrink-0 transition-opacity"
                >
                  Record
                </Link>
              </div>

              {/* Writing Challenge Card */}
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-brand-blue" />
                    <span className="text-xs font-bold text-navy-900">Daily Writing Challenge</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">
                    {user.selectedMode === 'newbie'
                      ? 'Write 3 complete sentences about your favourite food in your writing notebook.'
                      : user.selectedMode === 'student'
                      ? 'Draft a 100-word essay summary explaining why non-verbal cues matter in placement interviews.'
                      : 'Draft a diplomatic follow-up email politely inquiring about an overdue invoice payment.'}
                  </p>
                </div>
                <Link
                  href="/practice/writing-notebook"
                  className="px-3.5 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold hover:opacity-90 shrink-0 transition-opacity"
                >
                  Write
                </Link>
              </div>

              {/* Smart Revision Recommendation Pill */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-amber-600" />
                  <span className="text-slate-700">
                    Smart Revision detected weak skills:{' '}
                    <strong className="text-navy-900">{weakSkills.join(', ')}</strong>
                  </span>
                </div>
                <Link href="/revision" className="text-brand-blue font-bold hover:underline shrink-0">
                  Practice Now →
                </Link>
              </div>
            </div>
          </div>

          {/* Badges & Milestones */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">Your Achievement Badges</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {[
                { label: 'Welcome Learner', icon: '🌟', unlocked: true },
                { label: 'First English Sentence', icon: '✍️', unlocked: true },
                { label: 'Speaking Champion', icon: '🎙️', unlocked: (user.xp || 0) > 300 },
                { label: 'Vocabulary Master', icon: '📖', unlocked: (user.xp || 0) > 500 },
                { label: 'Seven-Day Streak', icon: '🔥', unlocked: (user.currentStreak || 0) >= 7 },
                { label: 'Certified Graduate', icon: '🎓', unlocked: (data?.certificatesCount || 0) > 0 },
              ].map((b, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    b.unlocked
                      ? 'bg-amber-50/60 border-amber-200 text-navy-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                  }`}
                >
                  <div className="text-2xl mb-1">{b.icon}</div>
                  <div className="text-[11px] font-bold leading-tight">{b.label}</div>
                  <div className="text-[9px] font-semibold text-slate-400 mt-1">
                    {b.unlocked ? 'Unlocked' : 'Locked'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Lock,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Filter,
  Layers,
  Award,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'newbie' | 'student' | 'professional'>('all');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) {
          setUser(d.user);
          if (d.user.selectedMode) setActiveTab(d.user.selectedMode);
        }
      })
      .catch(() => {});

    fetch('/api/courses')
      .then((r) => r.json())
      .then((d) => {
        if (d?.courses) setCourses(d.courses);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredCourses = courses.filter((c) => (activeTab === 'all' ? true : c.mode === activeTab));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={user?.selectedMode} knownLanguage={user?.knownLanguage} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
          {/* Header & Filter Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-navy-900 tracking-tight font-display">
                Courses Catalog (50 Tracks)
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Systematic 6-Stage learning from zero to professional fluency.
              </p>
            </div>

            {/* Mode Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-2xl shadow-xs">
              {[
                { id: 'all', label: 'All 50' },
                { id: 'newbie', label: 'Newbie (15)' },
                { id: 'student', label: 'Student (15)' },
                { id: 'professional', label: 'Professional (20)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === tab.id
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Courses Grid */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-semibold text-slate-500 mt-3">Loading courses...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((c) => {
                const isLocked = c.isLocked && c.mode !== user?.selectedMode;
                const isCurrentMode = c.mode === user?.selectedMode;

                return (
                  <div
                    key={c.courseId}
                    className={`bg-white rounded-3xl border-2 p-6 flex flex-col justify-between transition-all ${
                      c.isCompleted
                        ? 'border-emerald-200 bg-emerald-50/20 shadow-sm'
                        : isLocked
                        ? 'border-slate-200 opacity-75'
                        : 'border-slate-200 shadow-card hover:shadow-card-hover'
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-navy-900 text-[10px] font-black uppercase tracking-wider">
                          {c.category}
                        </span>
                        {c.isCompleted ? (
                          <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                            <CheckCircle2 className="w-4 h-4" /> Passed ({c.score}%)
                          </span>
                        ) : isLocked ? (
                          <span className="flex items-center gap-1 text-slate-400 font-bold text-xs">
                            <Lock className="w-3.5 h-3.5" /> Locked
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-brand-blue font-bold text-xs">
                            <Sparkles className="w-3.5 h-3.5" /> Ready
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-navy-900 tracking-tight font-display mb-1">
                        {c.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                        {c.tagline}
                      </p>

                      {/* Skills Taught */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {c.skillsTaught.map((skill: string, sIdx: number) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{c.durationHours} hrs • {c.lessonsCount} lessons</span>
                      </div>

                      {isLocked ? (
                        <span className="text-xs font-semibold text-slate-400">Enroll to Unlock</span>
                      ) : (
                        <Link
                          href={`/courses/${c.courseId}`}
                          className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <span>{c.isCompleted ? 'Review' : 'Start'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

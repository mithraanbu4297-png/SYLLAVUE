'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  Mic,
  PenTool,
  Headphones,
  BookMarked,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

export default function CourseDetailPage({ params }: { params: { courseId: string } }) {
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/courses/${params.courseId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.course) {
          setCourse(d.course);
          setLessons(d.lessons || []);
          setProgress(d.progress);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.courseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <h2 className="text-2xl font-bold text-navy-900">Course Not Found</h2>
          <Link href="/courses" className="text-sm font-bold text-brand-blue hover:underline">
            ← Return to Courses
          </Link>
        </div>
      </div>
    );
  }

  const stages = [
    { name: '1. Learn', desc: 'Audio-visual lesson & vocabulary' },
    { name: '2. Understand', desc: 'Real-world scenarios & concept check' },
    { name: '3. Practice', desc: 'MCQs, fill in blanks & matching' },
    { name: '4. Apply', desc: 'Speaking & writing application' },
    { name: '5. AI Feedback', desc: 'Detailed natural language feedback' },
    { name: '6. Course Test', desc: 'Passing score assessment' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <LearnerSidebar userMode={course.mode} />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Courses
          </Link>

          {/* Course Banner */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-blue-50 text-brand-blue text-xs font-bold uppercase tracking-wider">
                {course.category} • {course.difficulty}
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                Duration: {course.durationHours} Hours • {course.lessonsCount} Modules
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
                {course.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                {course.description}
              </p>
            </div>

            {/* Skills & Topics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Skills Taught:
                </span>
                <div className="flex flex-wrap gap-2">
                  {course.skillsTaught.map((s: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-navy-900"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Key Topics:
                </span>
                <div className="flex flex-wrap gap-2">
                  {course.topics.map((t: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 text-xs font-bold text-brand-purple"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 6-Stage Pedagogy Outline */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
              The 6-Stage Learning Process in This Course
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {stages.map((st, i) => (
                <div key={i} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <div className="text-xs font-bold text-navy-900 mb-1">{st.name}</div>
                  <div className="text-[10px] text-slate-500 leading-tight">{st.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Lessons List */}
          <div className="space-y-4">
            <h2 className="text-xl font-black text-navy-900 font-display">
              Course Modules & Lessons
            </h2>

            <div className="space-y-3">
              {lessons.map((lesson, idx) => (
                <div
                  key={lesson.lessonId}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-brand-blue text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h4 className="text-base font-bold text-navy-900">{lesson.title}</h4>
                    </div>
                    <p className="text-xs text-slate-500 sm:ml-8">{lesson.description}</p>
                  </div>

                  <Link
                    href={`/courses/${course.courseId}/lesson/${lesson.lessonId}`}
                    className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center justify-center gap-2 shrink-0 transition-all shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Launch Lesson (6 Stages)</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

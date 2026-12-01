import React from 'react';
import Link from 'next/link';
import { Sparkles, Heart, Shield, CheckCircle2, Award, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5 text-yellow-300" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tight text-white font-display">
                  SYLLA<span className="text-brand-blue">VUE</span>
                </span>
                <span className="text-[10px] font-semibold text-brand-purple-light tracking-widest uppercase -mt-1">
                  Learn. Speak. Express.
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              SYLLAVUE is an AI-powered English communication learning and certification platform designed for English
              Newbies, Students, and Professionals. Master all four essential skills: Speaking, Listening, Reading, and
              Writing with genuine confidence.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-400 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-800 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> 50 Structured Courses
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-800 text-purple-400 font-medium">
                <Award className="w-3.5 h-3.5" /> Official Certification
              </span>
            </div>
          </div>

          {/* Learning Tracks */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Learning Tracks</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/select-mode" className="hover:text-white transition-colors">
                  English Newbie (15 Courses)
                </Link>
              </li>
              <li>
                <Link href="/select-mode" className="hover:text-white transition-colors">
                  Student Track (15 Courses)
                </Link>
              </li>
              <li>
                <Link href="/select-mode" className="hover:text-white transition-colors">
                  Professional Track (20 Courses)
                </Link>
              </li>
              <li>
                <Link href="/practice/writing-notebook" className="hover:text-white transition-colors">
                  Special Writing Notebook
                </Link>
              </li>
              <li>
                <Link href="/ai-voice-conversation" className="hover:text-white transition-colors">
                  AI Voice Practice
                </Link>
              </li>
            </ul>
          </div>

          {/* The 4 Core Skills */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">4 Core Skills</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/practice/speaking" className="hover:text-white transition-colors">
                  Speaking Academy
                </Link>
              </li>
              <li>
                <Link href="/practice/listening" className="hover:text-white transition-colors">
                  Listening Comprehension
                </Link>
              </li>
              <li>
                <Link href="/practice/reading" className="hover:text-white transition-colors">
                  Reading & Vocabulary
                </Link>
              </li>
              <li>
                <Link href="/practice/writing-notebook" className="hover:text-white transition-colors">
                  Writing & Spelling Drills
                </Link>
              </li>
              <li>
                <Link href="/vocabulary" className="hover:text-white transition-colors">
                  Daily Vocabulary Challenge
                </Link>
              </li>
            </ul>
          </div>

          {/* Credentials & Trust */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Verification & Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/verify-certificate" className="hover:text-white transition-colors">
                  Verify Certificate
                </Link>
              </li>
              <li>
                <Link href="/assessments" className="hover:text-white transition-colors">
                  Examination Portal
                </Link>
              </li>
              <li>
                <Link href="/study-planner" className="hover:text-white transition-colors">
                  Study Planner
                </Link>
              </li>
              <li>
                <span className="text-slate-500 cursor-not-allowed">Privacy Policy</span>
              </li>
              <li>
                <span className="text-slate-500 cursor-not-allowed">Terms of Service</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-navy-800 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} SYLLAVUE Inc. All rights reserved. Built for learners worldwide.</p>
          <div className="flex items-center gap-6">
            <span>Official Certification Engine</span>
            <span>•</span>
            <span>AI English Ecosystem</span>
            <span>•</span>
            <Link href="/verify-certificate" className="text-brand-blue-light hover:underline font-semibold">
              Public Certificate Verification
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

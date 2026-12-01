'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  BookOpen,
  Award,
  Layers,
  TrendingUp,
  Shield,
  CheckCircle2,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [learners, setLearners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((r) => {
        if (r.status === 403 || r.status === 401) {
          window.location.href = '/login';
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.analytics) setAnalytics(d.analytics);
      })
      .catch(() => {});

    fetch('/api/admin/learners')
      .then((r) => r.json())
      .then((d) => {
        if (d?.learners) setLearners(d.learners);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-brand-blue" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Platform Analytics & Operations
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live administrative control for 50 courses, user progression gates, and certification issuance.
            </p>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Total Registered Learners</span>
              <div className="text-3xl font-black text-navy-900 font-display">
                {analytics?.totalUsers ?? 0}
              </div>
              <span className="text-[11px] text-emerald-600 font-bold">
                {analytics?.newUsersThisWeek ?? 0} new this week • {analytics?.activeLearnersToday ?? 0} active today
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Active Courses</span>
              <div className="text-3xl font-black text-brand-blue font-display">
                {analytics?.totalCourses ?? 50}
              </div>
              <span className="text-[11px] text-slate-400">15 Newbie • 15 Student • 20 Pro</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Certificates Issued</span>
              <div className="text-3xl font-black text-amber-500 font-display">
                {analytics?.certificatesIssued ?? 0}
              </div>
              <span className="text-[11px] text-amber-600 font-bold">100% Cryptographically verified</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold text-slate-500">Module Completions</span>
              <div className="text-3xl font-black text-brand-purple font-display">
                {analytics?.completedModules ?? 0}
              </div>
              <span className="text-[11px] text-purple-600 font-bold">
                {analytics?.totalSubmissions ?? 0} writing/speaking submissions
              </span>
            </div>
          </div>

          {/* Registered Learners Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                Recent Learner Accounts & Tracks
              </h3>
              <Link href="/admin/learners" className="text-xs font-bold text-brand-blue hover:underline">
                View All →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Learner Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Active Track</th>
                    <th className="py-3 px-4">Support Lang</th>
                    <th className="py-3 px-4">XP Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {learners.slice(0, 6).map((l, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4 font-bold text-navy-900">{l.name}</td>
                      <td className="py-3.5 px-4 text-slate-500">{l.email}</td>
                      <td className="py-3.5 px-4 capitalize font-semibold text-brand-purple">
                        {l.selectedMode || 'Unselected'}
                      </td>
                      <td className="py-3.5 px-4 capitalize text-slate-600">{l.knownLanguage || 'Tamil'}</td>
                      <td className="py-3.5 px-4 font-bold text-brand-blue">{l.xp || 50} XP</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

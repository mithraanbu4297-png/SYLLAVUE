'use client';

import React, { useState, useEffect } from 'react';
import { Users, Search, Award } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export default function AdminLearnersPage() {
  const [learners, setLearners] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/admin/learners')
      .then((r) => r.json())
      .then((d) => {
        if (d?.learners) setLearners(d.learners);
      })
      .catch(() => {});
  }, []);

  const filtered = learners.filter(
    (l) =>
      l.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
              Learner Registry
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Monitor enrolled learners, progression tracks, support languages, and XP milestones.
            </p>
          </div>

          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by learner name or email..."
              className="w-full px-5 py-3 rounded-2xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 shadow-xs"
            />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Learner</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Active Track</th>
                  <th className="py-3 px-4">Support Language</th>
                  <th className="py-3 px-4">XP</th>
                  <th className="py-3 px-4">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-bold text-navy-900">{l.name}</td>
                    <td className="py-3.5 px-4 text-slate-500">{l.email}</td>
                    <td className="py-3.5 px-4 font-semibold capitalize text-brand-purple">
                      {l.selectedMode || 'Newbie'}
                    </td>
                    <td className="py-3.5 px-4 capitalize text-slate-600">{l.knownLanguage || 'Tamil'}</td>
                    <td className="py-3.5 px-4 font-bold text-brand-blue">{l.xp || 50} XP</td>
                    <td className="py-3.5 px-4 text-amber-600 font-bold">🔥 {l.currentStreak || 1}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}

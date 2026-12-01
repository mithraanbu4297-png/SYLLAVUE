'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Layers, Clock, ArrowLeft, Search } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { COURSES_CATALOG } from '@/data/coursesData';

export default function AdminCoursesPage() {
  const [filterMode, setFilterMode] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = COURSES_CATALOG.filter((c) => {
    const matchesMode = filterMode === 'all' || c.mode === filterMode;
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesMode && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Course Catalog Management (50 Courses)
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                View curriculum structures across Newbie (15), Student (15), and Professional (20) tracks.
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-2xl shadow-xs">
              {['all', 'newbie', 'student', 'professional'].map((m) => (
                <button
                  key={m}
                  onClick={() => setFilterMode(m)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    filterMode === m ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by course title, topic, or category..."
              className="w-full px-5 py-3 rounded-2xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 shadow-xs"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Course Title</th>
                  <th className="py-3 px-4">Track</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Hours</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.courseId} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400">{c.orderIndex}</td>
                    <td className="py-3.5 px-4 font-bold text-navy-900">{c.title}</td>
                    <td className="py-3.5 px-4 font-semibold capitalize text-brand-purple">{c.mode}</td>
                    <td className="py-3.5 px-4 text-slate-500">{c.category}</td>
                    <td className="py-3.5 px-4 text-slate-600">{c.durationHours} hrs</td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/courses/${c.courseId}`}
                        className="text-brand-blue font-bold hover:underline"
                      >
                        Inspect Syllabus →
                      </Link>
                    </td>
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

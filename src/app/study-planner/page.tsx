'use client';

import React, { useState, useEffect } from 'react';
import { CalendarDays, Clock, CheckCircle2, Save, Target } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';

export default function StudyPlannerPage() {
  const [user, setUser] = useState<any>(null);
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [preferredTime, setPreferredTime] = useState('morning');
  const [daysPerWeek, setDaysPerWeek] = useState(5);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    fetch('/api/user/study-plan')
      .then((r) => r.json())
      .then((d) => {
        if (d?.plan) {
          setDailyMinutes(d.plan.dailyGoalMinutes || 30);
          setPreferredTime(d.plan.preferredTime || 'morning');
          setDaysPerWeek(d.plan.targetDaysPerWeek || 5);
        }
      })
      .catch(() => {});

    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await fetch('/api/user/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dailyGoalMinutes: dailyMinutes,
          preferredTime,
          targetDaysPerWeek: daysPerWeek,
        }),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (e) {
      console.warn(e);
    }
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
              <CalendarDays className="w-6 h-6 text-brand-blue" />
              <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                Personal Study Planner
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Structure your daily English habit, set daily minute targets, and maintain your streak.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            {savedNotice && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Your Study Plan settings have been updated!
              </div>
            )}

            {/* Daily Goal Minutes */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Daily Learning Target:
                </label>
                <span className="text-lg font-black text-brand-blue">{dailyMinutes} Minutes / Day</span>
              </div>
              <input
                type="range"
                min={15}
                max={90}
                step={15}
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>15 mins (Light)</span>
                <span>30 mins (Standard)</span>
                <span>45 mins (Serious)</span>
                <span>60+ mins (Intensive)</span>
              </div>
            </div>

            {/* Preferred Time of Day */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Preferred Learning Time:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'morning', label: '🌅 Morning (7 AM - 10 AM)' },
                  { id: 'afternoon', label: '☀️ Afternoon (12 PM - 3 PM)' },
                  { id: 'evening', label: '🌆 Evening (5 PM - 8 PM)' },
                  { id: 'night', label: '🌙 Night (9 PM - 11 PM)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setPreferredTime(t.id)}
                    className={`p-3.5 rounded-2xl border text-xs font-semibold text-center transition-all ${
                      preferredTime === t.id
                        ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Days Active per Week */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Days Per Week Commitment:
                </label>
                <span className="text-sm font-bold text-brand-purple">{daysPerWeek} Days / Week</span>
              </div>
              <div className="flex items-center gap-2">
                {[3, 4, 5, 6, 7].map((num) => (
                  <button
                    key={num}
                    onClick={() => setDaysPerWeek(num)}
                    className={`w-12 h-12 rounded-2xl font-bold text-sm transition-all border ${
                      daysPerWeek === num
                        ? 'bg-brand-purple text-white border-brand-purple'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {num}d
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSave}
                className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save Study Plan</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

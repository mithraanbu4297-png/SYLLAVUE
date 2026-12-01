'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, ArrowRight, Check, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';

export default function SelectLanguagePage() {
  const router = useRouter();
  const [selectedLang, setSelectedLang] = useState('tamil');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user?.knownLanguage) setSelectedLang(d.user.knownLanguage);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/user/language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ languageId: selectedLang }),
      });
      router.push('/select-mode');
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-12 flex-1 flex flex-col justify-center">
        <div className="text-center max-w-xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-brand-blue text-xs font-bold">
            <Globe className="w-3.5 h-3.5" /> Step 1 of 2: Mother Tongue Support
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-navy-900 tracking-tight font-display">
            Which language do you already know?
          </h1>
          <p className="text-slate-600 text-sm">
            We will use your selected language to provide explanations, vocabulary translations, meanings, and gentle
            guidance. You can change this anytime.
          </p>
        </div>

        {/* Language Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selectedLang === lang.id;
            return (
              <button
                key={lang.id}
                onClick={() => setSelectedLang(lang.id)}
                className={`p-5 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                  isSelected
                    ? 'border-brand-blue bg-blue-50/70 shadow-md ring-2 ring-brand-blue/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-brand-blue text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
                <div className="text-2xl mb-2">{lang.flag}</div>
                <div>
                  <div className="text-base font-black text-navy-900">{lang.name}</div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">{lang.nativeName}</div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                  e.g. "{lang.sampleGreeting}"
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 text-white font-bold text-base shadow-lg transition-all inline-flex items-center gap-2"
          >
            <span>{saving ? 'Saving Preference...' : 'Confirm Language & Choose Mode'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

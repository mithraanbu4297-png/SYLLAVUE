'use client';

import React, { useState, useEffect } from 'react';
import {
  Mic,
  Volume2,
  Sparkles,
  Bot,
  Play,
  RotateCcw,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { LearnerSidebar } from '@/components/layout/LearnerSidebar';
import { SpeechRecorder } from '@/components/audio/SpeechRecorder';
import { uploadFile } from '@/lib/upload-client';

export default function SpeakingPracticePage() {
  const [user, setUser] = useState<any>(null);
  const [currentPromptIdx, setCurrentPromptIdx] = useState(0);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [pronunciationScore, setPronunciationScore] = useState<any>(null);
  const [aiEvaluation, setAiEvaluation] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const prompts = [
    {
      target: 'Good morning! It is a pleasure to meet you.',
      tips: 'Ensure a clear pause after "morning" and emphasize "pleasure".',
    },
    {
      target: 'I am learning to speak fluent English with SYLLAVUE every day.',
      tips: 'Pronounce the "fl" in fluent smoothly without adding extra vowel sounds.',
    },
    {
      target: 'Could you please explain this concept in greater detail?',
      tips: 'Raise your intonation slightly at the end for a polite question tone.',
    },
    {
      target: 'Effective communication requires active listening and empathy.',
      tips: 'Put clear word stress on "Effective", "Listening", and "Empathy".',
    },
  ];

  const currentPrompt = prompts[currentPromptIdx];

  const handleEvaluateSpeaking = async () => {
    if (!spokenTranscript.trim()) {
      alert('Please speak or record something first.');
      return;
    }

    setAnalyzing(true);
    try {
      // 0. Upload the recorded audio to Cloudinary (optional, best-effort)
      let audioUrl: string | undefined;
      let audioPublicId: string | undefined;
      if (audioBlob && audioBlob.size > 0) {
        setUploadingAudio(true);
        try {
          const asset = await uploadFile(audioBlob, 'speaking-audio', 'speaking.webm');
          audioUrl = asset.url;
          audioPublicId = asset.publicId;
        } catch (err: any) {
          console.warn('Audio upload skipped:', err.message);
        } finally {
          setUploadingAudio(false);
        }
      }

      // 1. Pronunciation accuracy against target sentence
      const pRes = await fetch('/api/ai/pronunciation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetPhrase: currentPrompt.target,
          spokenPhrase: spokenTranscript,
        }),
      });
      const pData = await pRes.json();
      setPronunciationScore(pData.result);

      // 2. Comprehensive AI Speaking Evaluation
      const sRes = await fetch('/api/ai/speaking-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: spokenTranscript,
          prompt: currentPrompt.target,
          mode: user?.selectedMode || 'newbie',
          audioUrl,
          audioPublicId,
        }),
      });
      const sData = await sRes.json();
      setAiEvaluation(sData.evaluation);
    } catch (e) {
      console.warn(e);
    } finally {
      setAnalyzing(false);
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Mic className="w-6 h-6 text-brand-blue" />
                <h1 className="text-2xl sm:text-3xl font-black text-navy-900 tracking-tight font-display">
                  Speaking Academy & Pronunciation
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Record your voice, compare against native audio, and receive phoneme & fluency analysis.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setCurrentPromptIdx((prev) => (prev > 0 ? prev - 1 : prompts.length - 1));
                  setPronunciationScore(null);
                  setAiEvaluation(null);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50"
              >
                Previous
              </button>
              <span className="text-xs font-bold text-slate-500">
                {currentPromptIdx + 1} / {prompts.length}
              </span>
              <button
                onClick={() => {
                  setCurrentPromptIdx((prev) => (prev < prompts.length - 1 ? prev + 1 : 0));
                  setPronunciationScore(null);
                  setAiEvaluation(null);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>

          {/* Speech Recorder Component */}
          <SpeechRecorder
            targetSentence={currentPrompt.target}
            onTranscriptReady={(t) => setSpokenTranscript(t)}
            onAudioReady={(blob) => setAudioBlob(blob)}
            placeholder="Tap to Speak, and your spoken words will appear here in real time..."
          />

          {/* Pronunciation & AI Review Trigger */}
          <div className="flex justify-end">
            <button
              onClick={handleEvaluateSpeaking}
              disabled={analyzing}
              className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Bot className="w-4 h-4 text-brand-blue" />
              <span>{analyzing ? 'Evaluating Speech...' : 'Analyze Pronunciation & Fluency'}</span>
            </button>
          </div>

          {/* Pronunciation Accuracy Display */}
          {pronunciationScore && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Pronunciation Match
                </span>
                <span className="text-2xl font-black text-navy-900 font-display">
                  {pronunciationScore.score}%
                </span>
              </div>

              <div className="text-sm font-semibold text-slate-700">
                {pronunciationScore.feedback}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                <span className="font-bold text-slate-500 uppercase text-[10px]">Tips:</span>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                  {pronunciationScore.tips.map((tip: string, i: number) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Detailed AI Fluency & Metrics */}
          {aiEvaluation && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-purple flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" /> Fluency & Delivery Metrics
                </span>
                <span className="text-xs font-bold text-emerald-600">
                  Overall: {aiEvaluation.score} / 100
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Fluency</span>
                  <div className="text-xl font-black text-brand-blue">{aiEvaluation.fluencyScore}%</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Grammar</span>
                  <div className="text-xl font-black text-brand-purple">{aiEvaluation.grammarScore}%</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Vocabulary</span>
                  <div className="text-xl font-black text-emerald-600">{aiEvaluation.vocabularyScore}%</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 text-xs text-slate-700 leading-relaxed">
                🌟 <strong>Encouragement:</strong> {aiEvaluation.encouragement}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

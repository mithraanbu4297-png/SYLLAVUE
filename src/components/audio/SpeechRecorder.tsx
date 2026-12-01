'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Play, Volume2, Trash2 } from 'lucide-react';

interface SpeechRecorderProps {
  onTranscriptReady: (transcript: string) => void;
  /** Called with the recorded audio blob (WebM/MP4) when recording stops. */
  onAudioReady?: (blob: Blob | null) => void;
  targetSentence?: string;
  placeholder?: string;
}

export function SpeechRecorder({
  onTranscriptReady,
  onAudioReady,
  targetSentence,
  placeholder = 'Your spoken words will appear here...',
}: SpeechRecorderProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
      onTranscriptReady(currentTranscript);
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {}
    };
  }, [onTranscriptReady]);

  const startAudioRecording = async () => {
    setAudioError(null);
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError('Audio recording is not supported in this browser; only the transcript will be saved.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        onAudioReady?.(blob);
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
    } catch (e) {
      console.warn('Audio recording unavailable:', e);
      setAudioError('Microphone access was denied; the transcript will still be saved.');
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
  };

  const toggleRecording = async () => {
    if (isListening) {
      recognitionRef.current?.stop();
      stopAudioRecording();
      setIsListening(false);
      return;
    }

    if (!isSupported) {
      alert('Speech recognition is not supported in this browser. Please type your speech directly.');
      return;
    }

    setTranscript('');
    await startAudioRecording();
    try {
      recognitionRef.current?.start();
      setIsListening(true);
    } catch (e) {
      console.warn('Could not start recognition:', e);
    }
  };

  const clearRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    onAudioReady?.(null);
  };

  const playAudio = () => {
    const textToSpeak = targetSentence || transcript;
    if (!textToSpeak) return;
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      {targetSentence && (
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">
              Target Phrase to Speak:
            </span>
            <div className="text-base font-bold text-navy-900 mt-0.5">&quot;{targetSentence}&quot;</div>
          </div>
          <button
            onClick={playAudio}
            className="p-2 rounded-xl bg-white text-brand-blue border border-blue-200 hover:bg-blue-50 transition-colors shadow-xs"
            title="Listen to Target Pronunciation"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Spoken Transcript Area */}
      <div className="relative">
        <textarea
          rows={3}
          value={transcript}
          onChange={(e) => {
            setTranscript(e.target.value);
            onTranscriptReady(e.target.value);
          }}
          placeholder={placeholder}
          className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-sm leading-relaxed"
        />
        {transcript && (
          <button
            onClick={playAudio}
            className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-brand-blue"
            title="Play Audio"
          >
            <Play className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Recorded audio playback */}
      {audioUrl && (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
          <audio controls src={audioUrl} className="h-9 flex-1" />
          <button
            onClick={clearRecording}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600"
            title="Discard recording"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {audioError && <p className="text-[11px] text-amber-700 font-semibold">{audioError}</p>}

      {/* Control Actions & Visualizer */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleRecording}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all ${
              isListening
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                : 'bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 text-white'
            }`}
          >
            {isListening ? (
              <>
                <Square className="w-4 h-4 fill-white" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Tap to Speak
              </>
            )}
          </button>

          {isListening && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              Listening to microphone...
            </div>
          )}
        </div>

        <span className="text-xs text-slate-400">
          {isSupported ? '🎙️ Speech-to-text + audio capture enabled' : '⚠️ Speech API unavailable (Type directly)'}
        </span>
      </div>
    </div>
  );
}

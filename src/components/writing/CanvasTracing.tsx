'use client';

import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Eraser, RotateCcw, Check, Sparkles, Volume2 } from 'lucide-react';

interface CanvasTracingProps {
  letterOrWord: string;
  onComplete?: () => void;
}

export interface CanvasTracingHandle {
  /** PNG data URL of the current canvas (guidelines + strokes), or null. */
  toDataURL: () => string | null;
  clear: () => void;
}

export const CanvasTracing = forwardRef<CanvasTracingHandle, CanvasTracingProps>(function CanvasTracing(
  { letterOrWord, onComplete },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Initialize canvas guidelines
  const drawGuidelines = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);

    // 4-line ruling standard
    const lineSpacing = height / 5;
    const colors = ['#94a3b8', '#cbd5e1', '#f87171', '#94a3b8'];

    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);

    for (let i = 1; i <= 4; i++) {
      ctx.strokeStyle = colors[i - 1];
      ctx.beginPath();
      ctx.moveTo(20, i * lineSpacing);
      ctx.lineTo(width - 20, i * lineSpacing);
      ctx.stroke();
    }
    ctx.restore();

    // Draw dotted outline of the target letter/word for tracing
    ctx.save();
    ctx.font = `bold ${Math.min(width / (letterOrWord.length > 2 ? 4 : 2), 120)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeText(letterOrWord, width / 2, height / 2);
    ctx.fillText(letterOrWord, width / 2, height / 2);
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 360;
    canvas.height = 240;
    drawGuidelines(ctx, canvas.width, canvas.height);
    setStrokeCount(0);
    setCompleted(false);
  }, [letterOrWord]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    setStrokeCount((prev) => prev + 1);
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      if (strokeCount > 15 && !completed) {
        setCompleted(true);
        if (onComplete) onComplete();
      }
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGuidelines(ctx, canvas.width, canvas.height);
    setStrokeCount(0);
    setCompleted(false);
  };

  useImperativeHandle(ref, () => ({
    toDataURL: () => (canvasRef.current ? canvasRef.current.toDataURL('image/png') : null),
    clear: () => clearCanvas(),
  }));

  const playPronunciation = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(letterOrWord);
      utterance.lang = 'en-US';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-navy-900">Trace:</span>
          <span className="text-2xl font-black text-brand-blue tracking-wider">{letterOrWord}</span>
          <button
            onClick={playPronunciation}
            className="p-1.5 rounded-lg bg-blue-50 text-brand-blue hover:bg-blue-100 transition-colors"
            title="Hear Pronunciation"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {completed && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              <Check className="w-3.5 h-3.5" /> Well Done!
            </span>
          )}
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>

      <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 cursor-crosshair">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-[240px] touch-none block"
        />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>✏️ Use your mouse or finger to trace over the dotted strokes.</span>
        <span>Strokes: {strokeCount}</span>
      </div>
    </div>
  );
});

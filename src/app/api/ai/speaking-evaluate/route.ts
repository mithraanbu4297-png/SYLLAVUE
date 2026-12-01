import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { evaluateSpeakingSubmission } from '@/lib/ai-service';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    const { transcript, prompt, mode: reqMode, audioUrl, audioPublicId } = await req.json();

    if (!transcript) {
      return NextResponse.json({ error: 'Transcript is required.' }, { status: 400 });
    }

    let mode = reqMode || 'newbie';
    if (session) {
      const user = await dbStore.findUserById(session.userId);
      if (user?.selectedMode) mode = user.selectedMode;
    }

    const evaluation = await evaluateSpeakingSubmission(transcript, prompt || 'Speaking Challenge', mode);

    if (session) {
      const safeAudioUrl =
        typeof audioUrl === 'string' && audioUrl.startsWith('https://res.cloudinary.com/') ? audioUrl : undefined;

      await dbStore.saveSpeakingSubmission({
        userId: session.userId,
        mode,
        prompt: prompt || 'Speaking Challenge',
        transcript,
        score: evaluation.score,
        fluencyScore: evaluation.fluencyScore,
        grammarScore: evaluation.grammarScore,
        vocabularyScore: evaluation.vocabularyScore,
        evaluation: {
          pronunciationNotes: evaluation.pronunciationNotes || [],
          grammarFeedback: evaluation.grammarFeedback || '',
          clarityAssessment: evaluation.clarityAssessment || '',
          betterWaysToSay: evaluation.betterWaysToSay || [],
          encouragement: evaluation.encouragement || '',
        },
        audioUrl: safeAudioUrl,
        audioPublicId: safeAudioUrl && typeof audioPublicId === 'string' ? audioPublicId : '',
      });

      // Award XP
      const user = await dbStore.findUserById(session.userId);
      if (user) {
        await dbStore.updateUser(session.userId, {
          xp: (user.xp || 0) + 35,
        } as any);
      }
    }

    return NextResponse.json({
      success: true,
      evaluation,
    });
  } catch (error: any) {
    console.error('AI Speaking Evaluation Error:', error);
    return NextResponse.json({ error: 'Failed to evaluate speaking submission.' }, { status: 500 });
  }
}

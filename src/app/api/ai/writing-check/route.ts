import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { evaluateWriting } from '@/lib/ai-service';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    const { text, promptTitle, taskType, mode: reqMode } = await req.json();

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'Please enter your written response to analyze.' }, { status: 400 });
    }

    let mode = reqMode || 'newbie';
    let knownLanguage = 'English';
    let userId = 'anonymous';

    if (session) {
      userId = session.userId;
      const user = await dbStore.findUserById(session.userId);
      if (user) {
        mode = user.selectedMode || mode;
        knownLanguage = user.knownLanguage || knownLanguage;
      }
    }

    const evaluation = await evaluateWriting(text, mode, knownLanguage);

    // Save writing submission if user is logged in
    if (session) {
      await dbStore.saveWritingSubmission({
        userId,
        mode,
        promptTitle: promptTitle || 'Writing Practice',
        taskType: taskType || 'sentence',
        userText: text,
        score: evaluation.score,
        evaluation,
      });

      // Award XP
      const user = await dbStore.findUserById(session.userId);
      if (user) {
        await dbStore.updateUser(session.userId, {
          xp: (user.xp || 0) + 30,
        } as any);
      }
    }

    return NextResponse.json({
      success: true,
      evaluation,
    });
  } catch (error: any) {
    console.error('AI Writing API Error:', error);
    return NextResponse.json({ error: 'Failed to analyze writing.' }, { status: 500 });
  }
}

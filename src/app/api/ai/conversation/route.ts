import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { generateConversationTurn } from '@/lib/ai-service';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    const { scenario, userSpeech, history, mode: reqMode } = await req.json();

    if (!userSpeech || !scenario) {
      return NextResponse.json({ error: 'Scenario and user speech are required.' }, { status: 400 });
    }

    let mode = reqMode || 'newbie';
    if (session) {
      const user = await dbStore.findUserById(session.userId);
      if (user?.selectedMode) mode = user.selectedMode;
    }

    const turn = await generateConversationTurn(scenario, mode, userSpeech, history || []);

    return NextResponse.json({
      success: true,
      replyText: turn.replyText,
      feedback: turn.feedback,
    });
  } catch (error: any) {
    console.error('AI Conversation API Error:', error);
    return NextResponse.json({ error: 'Failed to generate conversation turn.' }, { status: 500 });
  }
}

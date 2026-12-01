import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { generateAssistantResponse } from '@/lib/ai-service';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    const { message, history, mode: bodyMode, knownLanguage: bodyLang } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }

    let mode = bodyMode || 'newbie';
    let knownLanguage = bodyLang || 'tamil';

    if (session) {
      const user = await dbStore.findUserById(session.userId);
      if (user) {
        mode = user.selectedMode || mode;
        knownLanguage = user.knownLanguage || knownLanguage;
      }
    }

    const reply = await generateAssistantResponse(message, mode, knownLanguage, history || []);

    return NextResponse.json({
      success: true,
      reply,
    });
  } catch (error: any) {
    console.error('AI Assistant API Error:', error);
    return NextResponse.json({ error: 'Failed to generate AI response.' }, { status: 500 });
  }
}

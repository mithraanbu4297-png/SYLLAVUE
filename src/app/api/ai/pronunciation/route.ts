import { NextRequest, NextResponse } from 'next/server';
import { analyzePronunciationLocal } from '@/lib/ai-service';

export async function POST(req: NextRequest) {
  try {
    const { targetPhrase, spokenPhrase } = await req.json();
    if (!targetPhrase || !spokenPhrase) {
      return NextResponse.json({ error: 'Both target and spoken phrase are required.' }, { status: 400 });
    }

    const result = analyzePronunciationLocal(targetPhrase, spokenPhrase);
    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Pronunciation analysis failed.' }, { status: 500 });
  }
}

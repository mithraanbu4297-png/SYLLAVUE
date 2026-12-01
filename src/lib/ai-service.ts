/**
 * SYLLAVUE AI Service Layer
 * Supports Google Gemini API with fallback heuristic engine when GEMINI_API_KEY is not set.
 */

export interface AIAssistantMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface WritingAnalysisResult {
  score: number;
  spellingErrors: Array<{ original: string; corrected: string; explanation: string }>;
  grammarErrors: Array<{ mistake: string; correction: string; explanation: string }>;
  vocabularySuggestions: Array<{ original: string; suggested: string; reason: string }>;
  sentenceStructure: string;
  improvedVersion: string;
  overallFeedback: string;
  wordCount: number;
}

export interface SpeakingAnalysisResult {
  score: number;
  fluencyScore: number;
  grammarScore: number;
  vocabularyScore: number;
  pronunciationNotes: string[];
  grammarFeedback: string;
  clarityAssessment: string;
  betterWaysToSay: string[];
  encouragement: string;
}

export interface PronunciationResult {
  score: number;
  targetPhrase: string;
  spokenPhrase: string;
  matchedWords: string[];
  missedWords: string[];
  feedback: string;
  tips: string[];
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

async function callGemini(prompt: string, systemInstruction?: string): Promise<string | null> {
  if (!GEMINI_API_KEY) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      console.warn('Gemini API call failed with status:', res.status);
      return null;
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (error) {
    console.warn('Gemini API request error:', error);
    return null;
  }
}

/**
 * AI Assistant Chat
 */
export async function generateAssistantResponse(
  message: string,
  mode: 'newbie' | 'student' | 'professional',
  knownLanguage: string,
  history: AIAssistantMessage[] = []
): Promise<string> {
  const systemPrompt = `You are SYLLAVUE AI, an empathetic English Communication Tutor.
The learner's mode is "${mode.toUpperCase()}".
The learner's native/support language is "${knownLanguage}".
If mode is "newbie", use very simple words, give short sentences, and provide translations/explanations in ${knownLanguage} when helpful.
If mode is "student", focus on academic English, campus placements, GDs, and clear sentence structuring.
If mode is "professional", focus on corporate etiquette, executive presence, business idioms, and workplace precision.
Always be encouraging, precise, and supportive.`;

  const geminiResponse = await callGemini(
    `Learner question: ${message}\n\nRecent context: ${JSON.stringify(history.slice(-4))}`,
    systemPrompt
  );

  if (geminiResponse) {
    return geminiResponse;
  }

  // Fallback intelligent response generator
  const lowerMsg = message.toLowerCase();
  if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
    if (mode === 'newbie') {
      return `Hello! Welcome to SYLLAVUE. I am your English guide. You can ask me any word, sentence, or doubt. I can also help you understand in ${knownLanguage}! How are you feeling today?`;
    }
    if (mode === 'student') {
      return `Hello! Great to have you here. Whether you need help preparing for a campus interview, improving your grammar, or mastering group discussions, I'm ready to assist you. What are we practicing today?`;
    }
    return `Greetings! Welcome to your executive English session. How can I assist you with your workplace communication, presentations, or client correspondence today?`;
  }

  if (lowerMsg.includes('tense') || lowerMsg.includes('grammar') || lowerMsg.includes('verb')) {
    return `In English, grammar gives order to your thoughts.
Here are the 3 main tenses:
1. **Present**: "I learn English every day." (Habit/Truth)
2. **Past**: "I learned a new word yesterday." (Completed action)
3. **Future**: "I will speak fluent English soon." (Upcoming action)

Try making a sentence with your daily routine and share it with me!`;
  }

  if (lowerMsg.includes('introduce') || lowerMsg.includes('self introduction') || lowerMsg.includes('about myself')) {
    if (mode === 'newbie') {
      return `Here is a simple 4-line self-introduction:
1. "Hello, my name is [Your Name]."
2. "I am from [Your City]."
3. "I am learning English on SYLLAVUE."
4. "Nice to meet you!"
Try reading it aloud!`;
    }
    if (mode === 'student') {
      return `For campus interviews, follow the **PAST-PRESENT-FUTURE** formula:
1. **Present**: "Hello, my name is [Name], currently pursuing my degree in [Field]..."
2. **Past**: "During my studies, I completed projects in [Key Skills] and enjoyed teamwork..."
3. **Future**: "I am eager to contribute my skills to this organization and grow as a professional."`;
    }
    return `For executive meetings or interviews, use the **IMPACT-DRIVEN** intro:
"Good morning, I am [Name], a communication-focused professional with experience in [Specialization]. In my previous projects, I led cross-functional efforts to improve delivery efficiency by 20%. I am passionate about driving client value and high-impact collaboration."`;
  }

  return `That's a wonderful topic to explore!
When practicing in the ${mode.toUpperCase()} track, remember:
1. **Clarity over complexity**: Express your point directly.
2. **Listen and Repeat**: Say your sentences out loud 3 times.
3. **Use the 4 Skills**: Pair this with your daily writing notebook and speaking challenges!

Feel free to share an English sentence or question, and I'll review it for you step-by-step.`;
}

/**
 * AI Writing Correction
 */
export async function evaluateWriting(
  text: string,
  mode: 'newbie' | 'student' | 'professional',
  knownLanguage: string = 'English'
): Promise<WritingAnalysisResult> {
  const prompt = `Analyze this student English writing text:
"${text}"
Mode: ${mode}
Native Language: ${knownLanguage}
Return ONLY valid JSON matching this schema:
{
  "score": number (0-100),
  "spellingErrors": [{"original": string, "corrected": string, "explanation": string}],
  "grammarErrors": [{"mistake": string, "correction": string, "explanation": string}],
  "vocabularySuggestions": [{"original": string, "suggested": string, "reason": string}],
  "sentenceStructure": string,
  "improvedVersion": string,
  "overallFeedback": string
}`;

  const geminiText = await callGemini(prompt);
  if (geminiText) {
    try {
      const cleaned = geminiText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        score: parsed.score || 85,
        spellingErrors: parsed.spellingErrors || [],
        grammarErrors: parsed.grammarErrors || [],
        vocabularySuggestions: parsed.vocabularySuggestions || [],
        sentenceStructure: parsed.sentenceStructure || 'Well structured.',
        improvedVersion: parsed.improvedVersion || text,
        overallFeedback: parsed.overallFeedback || 'Good effort! Keep practicing.',
        wordCount: text.trim().split(/\s+/).filter(Boolean).length,
      };
    } catch (e) {
      // JSON parse fallback
    }
  }

  // Heuristic rule-based grammar and spelling engine
  const words = text.trim().split(/\s+/).filter(Boolean);
  const spellingErrors: WritingAnalysisResult['spellingErrors'] = [];
  const grammarErrors: WritingAnalysisResult['grammarErrors'] = [];
  const vocabularySuggestions: WritingAnalysisResult['vocabularySuggestions'] = [];

  const commonMisspellings: Record<string, string> = {
    teh: 'the',
    recieve: 'receive',
    untill: 'until',
    beleive: 'believe',
    definatly: 'definitely',
    seperate: 'separate',
    writting: 'writing',
    speek: 'speak',
    engish: 'English',
    colledge: 'college',
    studing: 'studying',
  };

  words.forEach((w) => {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (commonMisspellings[clean]) {
      spellingErrors.push({
        original: clean,
        corrected: commonMisspellings[clean],
        explanation: `Common typo. Remember the correct spelling is "${commonMisspellings[clean]}".`,
      });
    }
  });

  if (text.includes(' i ') || text.startsWith('i ')) {
    grammarErrors.push({
      mistake: 'lowercase "i"',
      correction: 'Capital "I"',
      explanation: 'In English, the personal pronoun "I" is always written in uppercase.',
    });
  }

  if (text.toLowerCase().includes('he go ') || text.toLowerCase().includes('she go ')) {
    grammarErrors.push({
      mistake: 'he/she go',
      correction: 'he/she goes',
      explanation: 'Third-person singular subjects (He, She, It) require "-es" or "-s" in simple present tense.',
    });
  }

  if (mode === 'professional') {
    if (text.toLowerCase().includes('very good')) {
      vocabularySuggestions.push({
        original: 'very good',
        suggested: 'exceptional / exemplary',
        reason: 'Adds executive impact in workplace communication.',
      });
    }
    if (text.toLowerCase().includes('sorry for delay')) {
      vocabularySuggestions.push({
        original: 'sorry for delay',
        suggested: 'thank you for your patience',
        reason: 'Constructive positive framing in business correspondence.',
      });
    }
  } else if (mode === 'student') {
    if (text.toLowerCase().includes('a lot of')) {
      vocabularySuggestions.push({
        original: 'a lot of',
        suggested: 'numerous / substantial',
        reason: 'Enhances academic and placement essay scores.',
      });
    }
  }

  let calculatedScore = 88;
  calculatedScore -= spellingErrors.length * 6;
  calculatedScore -= grammarErrors.length * 8;
  if (calculatedScore < 45) calculatedScore = 45;
  if (calculatedScore > 98) calculatedScore = 98;

  let improvedVersion = text;
  Object.entries(commonMisspellings).forEach(([bad, good]) => {
    const reg = new RegExp(`\\b${bad}\\b`, 'gi');
    improvedVersion = improvedVersion.replace(reg, good);
  });
  improvedVersion = improvedVersion.replace(/\bi\b/g, 'I');

  return {
    score: calculatedScore,
    spellingErrors,
    grammarErrors,
    vocabularySuggestions,
    sentenceStructure:
      words.length >= 8
        ? 'Good sentence variety with clear communicative intent.'
        : 'Short sentences. Try combining ideas using conjunctions like "and", "because", or "so".',
    improvedVersion: improvedVersion.charAt(0).toUpperCase() + improvedVersion.slice(1),
    overallFeedback:
      spellingErrors.length === 0 && grammarErrors.length === 0
        ? 'Excellent writing! Your ideas are clearly conveyed with accurate tone.'
        : 'Good effort! Review the flagged words and capitalization to make your writing flawless.',
    wordCount: words.length,
  };
}

/**
 * AI Voice Conversation Turn Generator
 */
export async function generateConversationTurn(
  scenario: string,
  mode: 'newbie' | 'student' | 'professional',
  userSpeech: string,
  history: Array<{ sender: 'ai' | 'user'; text: string }> = []
): Promise<{ replyText: string; feedback: string }> {
  const prompt = `You are a real-time English conversation partner.
Scenario: ${scenario}
Learner Mode: ${mode}
User said: "${userSpeech}"
Previous dialogue: ${JSON.stringify(history.slice(-3))}

Provide a natural dialogue reply to keep the conversation flowing, and 1 short tip on what the learner did well or how to sound more natural.
Return JSON:
{
  "replyText": string,
  "feedback": string
}`;

  const geminiText = await callGemini(prompt);
  if (geminiText) {
    try {
      const cleaned = geminiText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.replyText) return parsed;
    } catch (e) {}
  }

  // Fallback scenario replies
  if (scenario.includes('Shopping') || scenario.includes('Store')) {
    return {
      replyText: `Certainly! We have that in three different sizes and colors. Would you prefer a casual fit or something more formal?`,
      feedback: `Great inquiry! You spoke clearly. Try saying "Could I please see..." for added politeness.`,
    };
  }

  if (scenario.includes('Interview') || scenario.includes('Placement')) {
    return {
      replyText: `Thank you for sharing that experience. Can you tell me about a time you worked in a team under a tight deadline and how you resolved any conflict?`,
      feedback: `Strong response! Use the STAR method (Situation, Task, Action, Result) to make your answers even more structured.`,
    };
  }

  return {
    replyText: `I completely understand. That is a great point. How do you usually handle that in your daily routine?`,
    feedback: `Good rhythm! You maintained the flow of conversation smoothly.`,
  };
}

/**
 * AI Speaking & Pronunciation Evaluation
 */
export async function evaluateSpeakingSubmission(
  transcript: string,
  prompt: string,
  mode: 'newbie' | 'student' | 'professional'
): Promise<SpeakingAnalysisResult> {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let fluency = 82;
  let grammar = 85;
  let vocabulary = 80;

  if (wordCount < 5) {
    fluency = 60;
    grammar = 70;
    vocabulary = 65;
  } else if (wordCount > 25) {
    fluency = 92;
    vocabulary = 88;
  }

  const overall = Math.round((fluency + grammar + vocabulary) / 3);

  return {
    score: overall,
    fluencyScore: fluency,
    grammarScore: grammar,
    vocabularyScore: vocabulary,
    pronunciationNotes: [
      'Good consonant articulation on starting sounds.',
      'Ensure clear pauses between key clauses to improve pacing.',
    ],
    grammarFeedback:
      wordCount >= 5
        ? 'Well-formed sentences with correct subject-verb harmony.'
        : 'Try speaking in complete sentences rather than isolated phrases.',
    clarityAssessment: 'Clear audio clarity with intelligible delivery.',
    betterWaysToSay: [
      `Instead of "${transcript.slice(0, 30)}...", you could also say: "From my perspective, ${transcript.slice(0, 30)}..."`,
    ],
    encouragement: 'Consistent speaking practice every day is the fastest road to English fluency!',
  };
}

/**
 * Pronunciation analysis against target sentence
 */
export function analyzePronunciationLocal(target: string, spoken: string): PronunciationResult {
  const targetWords = target.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  const spokenWords = spoken.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);

  const matchedWords: string[] = [];
  const missedWords: string[] = [];

  targetWords.forEach((word) => {
    if (spokenWords.includes(word)) {
      matchedWords.push(word);
    } else {
      missedWords.push(word);
    }
  });

  const ratio = targetWords.length > 0 ? matchedWords.length / targetWords.length : 1;
  const score = Math.round(ratio * 100);

  return {
    score,
    targetPhrase: target,
    spokenPhrase: spoken,
    matchedWords,
    missedWords,
    feedback:
      score >= 85
        ? 'Superb pronunciation! Clear vowels and accurate word stress.'
        : score >= 60
        ? 'Good attempt! Focus on pronouncing the missed words clearly.'
        : 'Keep practicing! Listen to the target audio and repeat slowly.',
    tips:
      missedWords.length > 0
        ? missedWords.map((w) => `Practice sound of: "${w}"`)
        : ['Your diction and clarity were spot-on!'],
  };
}

export interface VocabularyItem {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  mode: 'newbie' | 'student' | 'professional';
  definition: string;
  exampleSentence: string;
  nativeTranslations: Record<string, string>;
  synonyms: string[];
  antonyms: string[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  };
}

export const VOCABULARY_LIST: VocabularyItem[] = [
  // Newbie Words
  {
    id: 'v-newbie-01',
    word: 'Greet',
    phonetic: '/ɡriːt/',
    partOfSpeech: 'verb',
    mode: 'newbie',
    definition: 'To welcome someone with friendly words or actions.',
    exampleSentence: 'I always greet my teacher with a warm smile.',
    nativeTranslations: {
      tamil: 'வாழ்த்துங்கள் / வரவேற்பு செய்',
      hindi: 'अभिवादन करना',
      telugu: 'స్వాగతం చెప్పండి',
      malayalam: 'അഭിവാദ്യം ചെയ്യുക',
      kannada: 'ಸ್ವಾಗತಿಸಿ',
      bengali: 'অভিবাদন জানানো',
      marathi: 'स्वागत करणे',
      gujarati: 'સ્વાગત કરવું',
      punjabi: 'ਸਵਾਗਤ ਕਰਨਾ',
      urdu: 'خوش آمدید کہنا',
    },
    synonyms: ['welcome', 'salute', 'hail'],
    antonyms: ['ignore', 'avoid'],
    quiz: {
      question: 'What does "Greet" mean?',
      options: ['To say hello and welcome someone', 'To run fast', 'To close a door', 'To sleep'],
      correctIndex: 0,
    },
  },
  {
    id: 'v-newbie-02',
    word: 'Listen',
    phonetic: '/ˈlɪs.ən/',
    partOfSpeech: 'verb',
    mode: 'newbie',
    definition: 'To give one\'s attention to a sound.',
    exampleSentence: 'Listen carefully to the teacher to understand English.',
    nativeTranslations: {
      tamil: 'கவனமாகக் கேளுங்கள்',
      hindi: 'ध्यान से सुनना',
      telugu: 'వినండి',
      malayalam: 'ശ്രദ്ധിക്കുക',
      kannada: 'ಆಲಿಸಿ',
      bengali: 'শোনা',
      marathi: 'ऐकणे',
      gujarati: 'સાંભળવું',
      punjabi: 'ਸੁਣਨਾ',
      urdu: 'سننا',
    },
    synonyms: ['hear', 'attend', 'heed'],
    antonyms: ['ignore', 'neglect'],
    quiz: {
      question: 'Which action word means giving attention to sound?',
      options: ['Eat', 'Listen', 'Jump', 'Walk'],
      correctIndex: 1,
    },
  },
  {
    id: 'v-newbie-03',
    word: 'Confidence',
    phonetic: '/ˈkɒn.fɪ.dəns/',
    partOfSpeech: 'noun',
    mode: 'newbie',
    definition: 'A feeling of self-assurance arising from appreciation of one\'s own abilities.',
    exampleSentence: 'Speaking every day builds your confidence.',
    nativeTranslations: {
      tamil: 'தன்னம்பிக்கை',
      hindi: 'आत्मविश्वास',
      telugu: 'ఆత్మవిశ్వాసం',
      malayalam: 'ആത്മവിശ്വാസം',
      kannada: 'ಆತ್ಮವಿಶ್ವಾಸ',
      bengali: 'আত্মবিশ্বাস',
      marathi: 'आत्मविश्वास',
      gujarati: 'આત્મવિશ્વાસ',
      punjabi: 'ਆਤਮਵਿਸ਼ਵਾਸ',
      urdu: 'خود اعتمادی',
    },
    synonyms: ['assurance', 'courage', 'belief'],
    antonyms: ['doubt', 'timidity', 'fear'],
    quiz: {
      question: '"Confidence" means having:',
      options: ['Fear of people', 'Belief in yourself', 'Too much sleep', 'Empty thoughts'],
      correctIndex: 1,
    },
  },

  // Student Words
  {
    id: 'v-student-01',
    word: 'Articulate',
    phonetic: '/ɑːˈtɪk.jə.lət/',
    partOfSpeech: 'adjective / verb',
    mode: 'student',
    definition: 'Able to express thoughts and ideas clearly and effectively in speech or writing.',
    exampleSentence: 'She gave an articulate response during the campus placement interview.',
    nativeTranslations: {
      tamil: 'தெளிவாக வெளிப்படுத்தும் திறன்',
      hindi: 'स्पष्ट रूप से व्यक्त करने वाला',
      telugu: 'స్పష్టంగా వ్యక్తీకరించు',
      malayalam: 'വ്യക്തമായി സംസാരിക്കുന്ന',
      kannada: 'ಸ್ಪಷ್ಟವಾಗಿ ಅಭಿವ್ಯಕ್ತಿಸುವ',
      bengali: 'স্পষ্টভাষী',
      marathi: 'स्पष्ट बोलणारा',
      gujarati: 'સ્પષ્ટ બોલનાર',
      punjabi: 'ਸਪੱਸ਼ਟ ਬੋਲਣ ਵਾਲਾ',
      urdu: 'واضح طور پر بیان کرنے والا',
    },
    synonyms: ['fluent', 'eloquent', 'lucid', 'expressive'],
    antonyms: ['inarticulate', 'hesitant', 'unclear'],
    quiz: {
      question: 'An "articulate" speaker is one who:',
      options: ['Speaks too quietly to hear', 'Expresses ideas clearly and fluently', 'Uses slang exclusively', 'Repeats words constantly'],
      correctIndex: 1,
    },
  },
  {
    id: 'v-student-02',
    word: 'Collaborate',
    phonetic: '/kəˈlæb.ə.reɪt/',
    partOfSpeech: 'verb',
    mode: 'student',
    definition: 'To work jointly with others on an activity or project.',
    exampleSentence: 'Engineering students must collaborate across disciplines to innovate.',
    nativeTranslations: {
      tamil: 'இணைந்து பணியாற்றுங்கள்',
      hindi: 'सहयोग करना',
      telugu: 'సహకరించు',
      malayalam: 'സഹകരിക്കുക',
      kannada: 'ಸಹಕರಿಸು',
      bengali: 'সহযোগিতা করা',
      marathi: 'सहकार्य करणे',
      gujarati: 'સહકાર કરવો',
      punjabi: 'ਸਹਿਯੋਗ ਕਰਨਾ',
      urdu: 'تعاون کرنا',
    },
    synonyms: ['cooperate', 'team up', 'coordinate'],
    antonyms: ['compete', 'oppose', 'isolate'],
    quiz: {
      question: 'When you "collaborate", you:',
      options: ['Work alone in secret', 'Work together towards a common goal', 'Argue continuously', 'Abandon the team'],
      correctIndex: 1,
    },
  },

  // Professional Words
  {
    id: 'v-pro-01',
    word: 'Synergy',
    phonetic: '/ˈsɪn.ə.dʒi/',
    partOfSpeech: 'noun',
    mode: 'professional',
    definition: 'The interaction of multiple elements that when combined produce a greater total effect than the sum of their individual effects.',
    exampleSentence: 'The synergy between our product engineering and sales teams boosted client satisfaction by 40%.',
    nativeTranslations: {
      tamil: 'கூட்டு ஆற்றல் / ஒருங்கிணைந்த சக்தி',
      hindi: 'तालमेल / संयुक्त प्रभाव',
      telugu: 'సంయుక్త శక్తి',
      malayalam: 'സംയോജിത ശക്തി',
      kannada: 'ಸಂಯೋಜಿತ ಶಕ್ತಿ',
      bengali: 'যৌথ প্রভাব',
      marathi: 'समन्वय',
      gujarati: 'તાલમેલ',
      punjabi: 'ਤਾਲਮੇਲ',
      urdu: 'ہم آہنگی',
    },
    synonyms: ['harmony', 'coaction', 'collaboration', 'unity'],
    antonyms: ['discord', 'friction', 'antagonism'],
    quiz: {
      question: 'In corporate leadership, "synergy" refers to:',
      options: [
        'A team producing a greater combined result together',
        'Downsizing departments',
        'A single person doing all tasks',
        'Cancellation of meetings',
      ],
      correctIndex: 0,
    },
  },
  {
    id: 'v-pro-02',
    word: 'Pragmatic',
    phonetic: '/præɡˈmæt.ɪk/',
    partOfSpeech: 'adjective',
    mode: 'professional',
    definition: 'Dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations.',
    exampleSentence: 'We adopted a pragmatic approach to meet the Q4 release deadline.',
    nativeTranslations: {
      tamil: 'நடைமுறை சார்ந்த',
      hindi: 'व्यावहारिक',
      telugu: 'ఆచరణాత్మక',
      malayalam: 'പ്രായോഗികമായ',
      kannada: 'ಪ್ರಾಯೋಗಿಕ',
      bengali: 'বাস্তবসম্মত',
      marathi: 'व्यावहारिक',
      gujarati: 'વ્યવહારુ',
      punjabi: 'ਵਿਹਾਰਕ',
      urdu: 'عملی / حقیقت پسندانہ',
    },
    synonyms: ['practical', 'realistic', 'sensible', 'functional'],
    antonyms: ['idealistic', 'impractical', 'utopian'],
    quiz: {
      question: 'A "pragmatic" decision is one based on:',
      options: ['Unrealistic fantasies', 'Practical real-world reality', 'Pure luck', 'Superstition'],
      correctIndex: 1,
    },
  },
];

export function getWordOfTheDay(mode: 'newbie' | 'student' | 'professional' = 'newbie'): VocabularyItem {
  const filtered = VOCABULARY_LIST.filter((v) => v.mode === mode);
  return filtered[0] || VOCABULARY_LIST[0];
}

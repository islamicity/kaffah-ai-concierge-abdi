export type ConciergeMode = 'single' | 'thread' | 'refine';

export type LanguageChoice = 'auto' | 'id' | 'en';

export type TopicCategory = 'umum' | 'muamalah' | 'ibadah' | 'akhlak' | 'sosial';

export type ActiveView = 'konsultasi' | 'tinjau-draf' | 'prinsip' | 'panduan';

export interface ConciergeHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export type MessageSentiment = 'Santun' | 'Persuasif' | 'Empatik' | 'Netral' | 'Hati-hati';

export interface ConciergeResponseData {
  posts: string[];
  pillarsApplied: string[];
  needsScholarlyReferral: boolean;
  clarifyingQuestion: string | null;
  adabNote: string;
  detectedLanguage: string;
  messageSentiment: MessageSentiment;
  sentimentSummary: string;
}

export interface ConversationTurn {
  id: string;
  timestamp: string;
  mode: ConciergeMode;
  category: TopicCategory;
  replyHandle?: string;
  userPrompt: string;
  response?: ConciergeResponseData;
  error?: string;
  isLoading?: boolean;
}

export interface ScenarioPrompt {
  id: string;
  category: string;
  topicCategory: TopicCategory;
  title: string;
  prompt: string;
  handle: string;
  mode: ConciergeMode;
}

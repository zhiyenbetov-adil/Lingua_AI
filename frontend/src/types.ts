export type User = {
  id: number;
  name: string;
  email: string;
  avatar?: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type Lesson = {
  id: number;
  categoryId: number;
  categoryTitle: string;
  level: string;
  title: string;
  description: string;
  youtubeEmbedUrl: string;
  durationMinutes: number;
  completed: boolean;
};

export type Course = {
  id: number;
  slug: string;
  title: string;
  level: string;
  description: string;
  lessons: Lesson[];
};

export type WritingCheck = {
  id: number;
  title: string;
  originalText: string;
  correctedText: string;
  grammarNotes: string;
  recommendations: string;
  level: string;
  problemCategories: string;
  generalAssessment: string;
  createdAt: string;
};

export type DialogueMessage = {
  id: number;
  sender: 'ai' | 'student';
  content: string;
  createdAt: string;
};

export type DialogueSession = {
  id: number;
  scenario: string;
  title: string;
  messages: DialogueMessage[];
};

export type ReadyDialogue = {
  id: number;
  scenario: string;
  level: string;
  title: string;
  dialogue: string;
  translation: string;
  keyPhrases: string;
  task: string;
};

export type FlashcardDeck = {
  id: number;
  slug: string;
  title: string;
  level: string;
  description: string;
  cards: Flashcard[];
};

export type Flashcard = {
  id: number;
  term: string;
  definition: string;
  example: string;
};

export type Progress = {
  completedLessons: number;
  totalLessons: number;
  masteredFlashcards: number;
  totalFlashcards: number;
  writingChecks: number;
  dialogueSessions: number;
  overallPercent: number;
};

export type CaseResponse = {
  title: string;
  level: string;
  theme: string;
  text: string;
};

export type GeneratedFlashcardsResponse = {
  title: string;
  level: string;
  situation: string;
  cards: Flashcard[];
};

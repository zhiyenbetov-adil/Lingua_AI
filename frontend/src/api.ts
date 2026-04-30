import type {
  AuthResponse,
  CaseResponse,
  Course,
  DialogueSession,
  FlashcardDeck,
  GeneratedFlashcardsResponse,
  Progress,
  User,
  WritingCheck,
} from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8080/api';

export class ApiClient {
  constructor(private getToken: () => string | null, private onUnauthorized?: () => void) {}

  async register(name: string, email: string, password: string, avatar: string) {
    return this.request<AuthResponse>('/auth/register', { method: 'POST', body: { name, email, password, avatar }, auth: false });
  }

  async login(email: string, password: string) {
    return this.request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password }, auth: false });
  }

  async demoLogin() {
    return this.request<AuthResponse>('/auth/demo-login', { method: 'POST', auth: false });
  }

  async me() {
    return this.request<User>('/auth/me');
  }

  async courses() {
    return this.request<Course[]>('/courses');
  }

  async completeLesson(id: number) {
    return this.request(`/lessons/${id}/complete`, { method: 'POST' });
  }

  async writingCheck(title: string, text: string) {
    return this.request<WritingCheck>('/writing-checks', { method: 'POST', body: { title, text } });
  }

  async writingHistory() {
    return this.request<WritingCheck[]>('/writing-checks/history');
  }

  async support(message: string) {
    return this.request<{ answer: string }>('/support', { method: 'POST', body: { message }, auth: false });
  }

  async generateCase(level: string, theme: string) {
    return this.request<CaseResponse>('/situational-cases', { method: 'POST', body: { level, theme } });
  }

  async startDialogue(scenario: string, studentRole?: string, aiRole?: string) {
    return this.request<DialogueSession>('/dialogue-sessions', { method: 'POST', body: { scenario, studentRole, aiRole } });
  }

  async sendDialogueMessage(sessionId: number, message: string) {
    return this.request<DialogueSession>(`/dialogue-sessions/${sessionId}/messages`, { method: 'POST', body: { message } });
  }

  async flashcardDecks() {
    return this.request<FlashcardDeck[]>('/flashcard-decks');
  }

  async reviewCard(id: number, status: 'known' | 'repeat') {
    return this.request(`/flashcards/${id}/review`, { method: 'POST', body: { status } });
  }

  async generateFlashcards(level: string, situation: string) {
    return this.request<GeneratedFlashcardsResponse>('/flashcards/generate', { method: 'POST', body: { level, situation } });
  }

  async progress() {
    return this.request<Progress>('/progress/me');
  }

  private async request<T>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (options.auth !== false && token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    if (!response.ok) {
      if ((response.status === 401 || response.status === 403) && options.auth !== false) {
        this.onUnauthorized?.();
        throw new Error('Session expired. Please sign in again.');
      }
      const error = await response.json().catch(async () => {
        const text = await response.text().catch(() => '');
        return { message: text || `Request failed (${response.status})` };
      });
      throw new Error(error.message ?? 'Request failed');
    }
    return response.json();
  }
}

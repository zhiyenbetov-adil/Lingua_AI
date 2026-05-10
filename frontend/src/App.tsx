import {
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  Check,
  LifeBuoy,
  LineChart,
  LogOut,
  MessageCircle,
  Moon,
  PenLine,
  PlayCircle,
  Send,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ApiClient } from './api';
import { Lang, useCopy } from './i18n';
import type { CaseResponse, Course, DialogueSession, Flashcard, FlashcardDeck, Progress, User, WritingCheck } from './types';

const tokenKey = 'linguaai_token';
const userKey = 'linguaai_user';
const themeKey = 'linguaai_theme';
const englishLevels = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const avatarOptions = [
  { id: 'elephant-blue', label: 'Blue elephant', bg: '#cde9ff' },
  { id: 'zebra-blue', label: 'Blue zebra', bg: '#cde9ff' },
  { id: 'bear-blue', label: 'Blue bear', bg: '#cde9ff' },
  { id: 'rabbit-pink', label: 'Pink rabbit', bg: '#ffd8ea' },
  { id: 'cat-pink', label: 'Pink cat', bg: '#ffd8ea' },
  { id: 'koala-pink', label: 'Pink koala', bg: '#ffd8ea' },
];

function readStoredUser(): User | null {
  const value = localStorage.getItem(userKey);
  return value ? JSON.parse(value) as User : null;
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey));
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [authOpen, setAuthOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light');
  const copy = useCopy(lang);
  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setToken(null);
    setUser(null);
    setNotice('Session expired. Please sign in again.');
    setAuthOpen(true);
  }, []);
  const api = useMemo(() => new ApiClient(() => token, handleUnauthorized), [token, handleUnauthorized]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(themeKey, theme);
  }, [theme]);

  const saveAuth = useCallback((authToken: string, authUser: User) => {
    localStorage.setItem(tokenKey, authToken);
    localStorage.setItem(userKey, JSON.stringify(authUser));
    setToken(authToken);
    setUser(authUser);
    setAuthOpen(false);
  }, []);

  useEffect(() => {
    if (!token || !user) {
      return;
    }
    api.me()
      .then((freshUser) => {
        localStorage.setItem(userKey, JSON.stringify(freshUser));
        setUser(freshUser);
      })
      .catch(async () => {
        if (user.email === 'demo@linguaai.com') {
          try {
            const response = await api.demoLogin();
            saveAuth(response.token, response.user);
            return;
          } catch {
            // Fall through to the normal expired-session state.
          }
        }
        handleUnauthorized();
      });
  }, [api, token, user, saveAuth, handleUnauthorized]);

  const signOut = () => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setToken(null);
    setUser(null);
  };

  const requireAuth = () => {
    if (!user) {
      setNotice(copy.locked);
      setAuthOpen(true);
      return false;
    }
    return true;
  };

  return (
    <div>
      <Header
        copy={copy}
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
        user={user}
        onSignIn={() => setAuthOpen(true)}
        onSignOut={signOut}
      />
      {notice && <div className="notice" onAnimationEnd={() => setNotice('')}>{notice}</div>}
      <Routes>
        <Route path="/" element={<Landing copy={copy} requireAuth={requireAuth} />} />
        <Route path="/dashboard" element={<Protected user={user}><Dashboard api={api} user={user} copy={copy} /></Protected>} />
        <Route path="/courses" element={<Protected user={user}><Courses api={api} /></Protected>} />
        <Route path="/writing" element={<Protected user={user}><Writing api={api} /></Protected>} />
        <Route path="/dialogue" element={<Protected user={user}><Dialogue api={api} /></Protected>} />
        <Route path="/cases" element={<Protected user={user}><SituationalCases api={api} /></Protected>} />
        <Route path="/flashcards" element={<Protected user={user}><Flashcards api={api} /></Protected>} />
        <Route path="/progress" element={<Protected user={user}><ProgressPage api={api} /></Protected>} />
      </Routes>
      <Footer />
      <SupportWidget api={api} />
      {authOpen && <AuthModal api={api} copy={copy} onClose={() => setAuthOpen(false)} onAuth={saveAuth} />}
    </div>
  );
}

function Header({ copy, lang, setLang, theme, setTheme, user, onSignIn, onSignOut }: {
  copy: ReturnType<typeof useCopy>;
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  return (
    <header className="topbar">
      <Link className="brand" to="/">
        <span className="logo">L</span>
        <span>LinguaAI</span>
      </Link>
      <nav>
        {user && (
          <>
            <Link to="/dashboard">{copy.dashboard}</Link>
            <Link to="/courses">{copy.courses}</Link>
            <Link to="/writing">{copy.writing}</Link>
            <Link to="/dialogue">{copy.dialogue}</Link>
            <Link to="/cases">{copy.cases}</Link>
            <Link to="/flashcards">{copy.flashcards}</Link>
          </>
        )}
      </nav>
      <div className="top-actions">
        <button className="icon-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <select value={lang} onChange={(event) => setLang(event.target.value as Lang)} aria-label="Language">
          <option value="en">EN</option>
          <option value="ru">RU</option>
          <option value="kz">KZ</option>
        </select>
        {user ? (
          <button className="ghost-button" onClick={onSignOut}>
            <LogOut size={18} />
            <span>{user.name}</span>
            <AvatarMark avatarId={user.avatar} />
          </button>
        ) : (
          <button className="primary-button" onClick={onSignIn}>{copy.signIn}</button>
        )}
      </div>
    </header>
  );
}

function Landing({ copy, requireAuth }: { copy: ReturnType<typeof useCopy>; requireAuth: () => boolean }) {
  const navigate = useNavigate();
  const openFeature = (path: string) => {
    if (requireAuth()) {
      navigate(path);
    }
  };
  const features = [
    { icon: PenLine, title: 'AI Writing Checker', text: 'Grammar feedback, corrected text and clear recommendations.', path: '/writing' },
    { icon: MessageCircle, title: 'Dialogue Practice', text: 'Practice restaurant, airport, hotel and everyday role-play.', path: '/dialogue' },
    { icon: Bot, title: 'Situational Cases', text: 'Generate a 300-word living English case by level and theme.', path: '/cases' },
    { icon: Brain, title: 'Flashcards', text: 'Review useful words with simple know/repeat controls.', path: '/flashcards' },
    { icon: PlayCircle, title: 'YouTube Course Categories', text: 'Beginner, Elementary, A1 and A2 curated lesson blocks.', path: '/courses' },
    { icon: LineChart, title: 'Progress Tracking', text: 'See completed lessons, writing practice and word review.', path: '/progress' },
  ];

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={16} /> Student-only AI English app</span>
          <h1>{copy.heroTitle}</h1>
          <p>{copy.heroText}</p>
          <button className="primary-button big" onClick={() => openFeature('/dashboard')}>
            Start learning <ArrowRight size={18} />
          </button>
        </div>
      </section>
      <section className="feature-grid">
        {features.map((feature) => (
          <button className="feature-card" key={feature.title} onClick={() => openFeature(feature.path)}>
            <feature.icon />
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </button>
        ))}
      </section>
    </main>
  );
}

function AuthModal({ api, copy, onClose, onAuth }: {
  api: ApiClient;
  copy: ReturnType<typeof useCopy>;
  onClose: () => void;
  onAuth: (token: string, user: User) => void;
}) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@linguaai.com');
  const [password, setPassword] = useState('demo123');
  const [avatar, setAvatar] = useState('elephant-blue');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = mode === 'signin'
        ? await api.login(email, password)
        : await api.register(name || 'LinguaAI Student', email, password, avatar);
      onAuth(response.token, response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Auth failed');
    } finally {
      setLoading(false);
    }
  };

  const demo = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.demoLogin();
      onAuth(response.token, response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="auth-modal">
        <button className="close-button" onClick={onClose}>×</button>
        <div className="auth-tabs">
          <button className={mode === 'signin' ? 'active' : ''} onClick={() => setMode('signin')}>{copy.signIn}</button>
          <button className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>{copy.signUp}</button>
        </div>
        <form onSubmit={submit} className="form-stack">
          {mode === 'signup' && <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />}
          {mode === 'signup' && (
            <div className="avatar-picker" aria-label="Choose avatar">
              {avatarOptions.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={avatar === item.id ? 'avatar-choice active' : 'avatar-choice'}
                  onClick={() => setAvatar(item.id)}
                  aria-label={item.label}
                >
                  <AvatarMark avatarId={item.id} />
                </button>
              ))}
            </div>
          )}
          <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" type="email" />
          <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" type="password" />
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" disabled={loading}>{loading ? 'Loading...' : mode === 'signin' ? copy.signIn : copy.signUp}</button>
        </form>
        <button className="demo-button" onClick={demo} disabled={loading}>{copy.demo}</button>
        <p className="demo-note">Email: demo@linguaai.com · Password: demo123</p>
      </div>
    </div>
  );
}

function Protected({ user, children }: { user: User | null; children: ReactElement }) {
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AvatarMark({ avatarId }: { avatarId?: string }) {
  const avatar = avatarOptions.find((item) => item.id === avatarId) ?? avatarOptions[0];
  const kind = avatar.id.split('-')[0];
  return (
    <span className="user-avatar" style={{ '--avatar-bg': avatar.bg } as CSSProperties} aria-label={avatar.label}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <AnimalAvatar kind={kind} />
      </svg>
    </span>
  );
}

function AnimalAvatar({ kind }: { kind: string }) {
  if (kind === 'elephant') {
    return (
      <>
        <path d="M14 33c-5-6-3-17 8-19 7-2 16-2 23 2 8 5 8 18 2 25-6 8-21 9-29 2" fill="#f7fbff" stroke="#11100f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M45 28c9-3 13 6 8 12-4 5-11 2-11-4" fill="#f7fbff" stroke="#11100f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 28c-9-3-13 6-8 12 4 5 11 2 11-4" fill="#f7fbff" stroke="#11100f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M31 31c0 7-3 11-7 15 5 3 12 3 16 0-4-4-7-8-7-15" fill="#f7fbff" stroke="#11100f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="26" cy="28" r="2.2" fill="#11100f" />
        <circle cx="39" cy="28" r="2.2" fill="#11100f" />
      </>
    );
  }
  if (kind === 'zebra') {
    return (
      <>
        <path d="M19 29c2-11 9-18 17-18 9 0 15 8 15 18 0 13-7 23-17 23S17 42 19 29Z" fill="#ffffff" stroke="#11100f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M24 15c2-6 5-8 8-7 0 7-2 10-6 14Z" fill="#ffffff" stroke="#11100f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M41 15c3-5 6-6 9-4-1 6-4 9-9 12Z" fill="#ffffff" stroke="#11100f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M25 19c5 3 11 3 17 2M21 29c8 1 17-1 27-5M21 37c8 0 16-2 27-7M25 45c6-1 12-4 19-9" stroke="#11100f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="28" cy="31" r="2.1" fill="#11100f" />
        <circle cx="41" cy="30" r="2.1" fill="#11100f" />
      </>
    );
  }
  if (kind === 'rabbit') {
    return (
      <>
        <path d="M24 23c-4-12-3-20 1-22 5 1 7 11 7 23M39 23c3-12 8-18 12-17 3 4-1 13-9 21" fill="#fffafa" stroke="#11100f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M17 34c0-11 7-18 17-18s17 7 17 18c0 12-7 20-17 20s-17-8-17-20Z" fill="#fffafa" stroke="#11100f" strokeWidth="3" />
        <circle cx="28" cy="34" r="2.2" fill="#11100f" />
        <circle cx="40" cy="34" r="2.2" fill="#11100f" />
        <path d="M34 38v5M28 44c4 3 8 3 12 0" stroke="#11100f" strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }
  if (kind === 'cat') {
    return (
      <>
        <path d="M18 27 14 12l13 8c4-2 9-2 13 0l12-8-4 15c3 4 4 9 3 14-2 9-9 14-19 14S15 50 13 41c-1-5 1-10 5-14Z" fill="#fffafa" stroke="#11100f" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="27" cy="35" r="2.2" fill="#11100f" />
        <circle cx="39" cy="35" r="2.2" fill="#11100f" />
        <path d="M33 39v4M27 44c4 3 8 3 12 0M19 38h8M39 38h8M19 44h8M39 44h8" stroke="#11100f" strokeWidth="2.6" strokeLinecap="round" />
      </>
    );
  }
  if (kind === 'koala') {
    return (
      <>
        <circle cx="18" cy="27" r="9" fill="#fffafa" stroke="#11100f" strokeWidth="3" />
        <circle cx="46" cy="27" r="9" fill="#fffafa" stroke="#11100f" strokeWidth="3" />
        <path d="M16 36c0-12 7-20 16-20s16 8 16 20c0 11-6 18-16 18s-16-7-16-18Z" fill="#fffafa" stroke="#11100f" strokeWidth="3" />
        <circle cx="27" cy="34" r="2" fill="#11100f" />
        <circle cx="38" cy="34" r="2" fill="#11100f" />
        <path d="M31 38c2-2 5-2 7 0-1 5-6 6-7 0Z" fill="#11100f" />
        <path d="M28 46c3 2 7 2 10 0" stroke="#11100f" strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="20" cy="24" r="8" fill="#f7fbff" stroke="#11100f" strokeWidth="3" />
      <circle cx="44" cy="24" r="8" fill="#f7fbff" stroke="#11100f" strokeWidth="3" />
      <path d="M16 34c0-11 7-18 16-18s16 7 16 18c0 12-7 20-16 20s-16-8-16-20Z" fill="#f7fbff" stroke="#11100f" strokeWidth="3" />
      <circle cx="27" cy="34" r="2.2" fill="#11100f" />
      <circle cx="38" cy="34" r="2.2" fill="#11100f" />
      <path d="M28 43c3 3 7 3 10 0" stroke="#11100f" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Dashboard({ api, user, copy }: { api: ApiClient; user: User | null; copy: ReturnType<typeof useCopy> }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    api.progress().then(setProgress).catch(() => undefined);
  }, [api]);
  return (
    <Page title={`${copy.dashboard}, ${user?.name ?? 'Student'}`} subtitle="Your English workspace for today.">
      <div className="dashboard-grid">
        <ProgressRing value={progress?.overallPercent ?? 0} />
        <QuickLink icon={BookOpen} title="Continue courses" to="/courses" />
        <QuickLink icon={PenLine} title="Check writing" to="/writing" />
        <QuickLink icon={MessageCircle} title="Practice dialogue" to="/dialogue" />
        <QuickLink icon={Bot} title="Generate cases" to="/cases" />
        <QuickLink icon={Brain} title="Review flashcards" to="/flashcards" />
      </div>
    </Page>
  );
}

function Courses({ api }: { api: ApiClient }) {
  const [courses, setCourses] = useState<Course[]>([]);
  useEffect(() => {
    api.courses().then(setCourses);
  }, [api]);
  const complete = async (id: number) => {
    await api.completeLesson(id);
    setCourses(await api.courses());
  };
  return (
    <Page title="Course categories" subtitle="Curated YouTube-based lessons grouped by English level.">
      <div className="course-list">
        {courses.map((course) => (
          <section className="course-section" key={course.id}>
            <div className="section-heading">
              <span>{course.level}</span>
              <h2>{course.title}</h2>
              <p>{course.description}</p>
            </div>
            <div className="lesson-grid">
              {course.lessons.map((lesson) => (
                <article className="lesson-card" key={lesson.id}>
                  <iframe src={lesson.youtubeEmbedUrl} title={lesson.title} allowFullScreen />
                  <h3>{lesson.title}</h3>
                  <p>{lesson.description}</p>
                  <button className={lesson.completed ? 'done-button' : 'secondary-button'} onClick={() => complete(lesson.id)}>
                    {lesson.completed ? <Check size={17} /> : <PlayCircle size={17} />}
                    {lesson.completed ? 'Completed' : 'Mark complete'}
                  </button>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}

function Writing({ api }: { api: ApiClient }) {
  const [title, setTitle] = useState('My short essay');
  const [text, setText] = useState('I like learn English because it help me speak with new people.');
  const [result, setResult] = useState<WritingCheck | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      setResult(await api.writingCheck(title, text));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Essay could not be analyzed.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <Page className="writing-page" title="AI Writing Checker" subtitle="Write a short essay and receive grammar-focused feedback from Gemini.">
      <div className={result ? 'tool-grid writing-grid has-result' : 'tool-grid writing-grid'}>
        <div className="tool-panel">
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
          <textarea value={text} onChange={(event) => setText(event.target.value)} rows={12} />
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" onClick={submit} disabled={loading}>{loading ? 'Checking...' : 'Analyze essay'}</button>
        </div>
        {result && (
          <div className="tool-panel result-panel">
            <div className="result-summary">
              <span>Estimated level</span>
              <strong>{result.level}</strong>
            </div>
            <h3>General assessment</h3>
            <p>{result.generalAssessment}</p>
            <h3>Corrected text</h3>
            <p>{result.correctedText}</p>
            <h3>Problem categories</h3>
            <p>{result.problemCategories}</p>
            <h3>Recommendations</h3>
            <p>{result.recommendations}</p>
          </div>
        )}
      </div>
    </Page>
  );
}

function Dialogue({ api }: { api: ApiClient }) {
  const [scenario, setScenario] = useState('Restaurant');
  const [customScenario, setCustomScenario] = useState('');
  const [studentRole, setStudentRole] = useState('');
  const [aiRole, setAiRole] = useState('');
  const [session, setSession] = useState<DialogueSession | null>(null);
  const [message, setMessage] = useState('');
  const [dialogueError, setDialogueError] = useState('');
  const [loading, setLoading] = useState(false);
  const presets = ['Restaurant', 'Airport', 'Hotel', 'Shopping'];
  const start = async () => {
    const selectedScenario = customScenario.trim() || scenario;
    setLoading(true);
    setDialogueError('');
    try {
      setSession(await api.startDialogue(selectedScenario, studentRole, aiRole));
    } catch (err) {
      setDialogueError(err instanceof Error ? err.message : 'Dialogue could not start.');
    } finally {
      setLoading(false);
    }
  };
  const send = async () => {
    if (!session || !message.trim()) return;
    setDialogueError('');
    try {
      setSession(await api.sendDialogueMessage(session.id, message));
      setMessage('');
    } catch (err) {
      setDialogueError(err instanceof Error ? err.message : 'Message could not be sent.');
    }
  };
  return (
    <Page className="dialogue-page" title="Dialogue Practice" subtitle="Choose a situation or write your own. AI starts the role-play and keeps it on theme.">
      <div className="dialogue-shell">
        <div className="tool-panel">
          <label>Choose one of four situations</label>
          <div className="choice-grid">
            {presets.map((item) => (
              <button key={item} className={scenario === item && !customScenario ? 'choice-card active' : 'choice-card'} onClick={() => {
                setScenario(item);
                setCustomScenario('');
              }}>
                {item}
              </button>
            ))}
          </div>
          <label>Or write your own situation</label>
          <input value={customScenario} onChange={(event) => setCustomScenario(event.target.value)} placeholder="Example: school, library, bank, gym..." />
          <div className="two-fields">
            <div>
              <label>Student role</label>
              <input value={studentRole} onChange={(event) => setStudentRole(event.target.value)} placeholder="Default: student/guest" />
            </div>
            <div>
              <label>AI role</label>
              <input value={aiRole} onChange={(event) => setAiRole(event.target.value)} placeholder="Default: AI decides" />
            </div>
          </div>
          {dialogueError && <p className="form-error">{dialogueError}</p>}
          <button className="primary-button generate-button" onClick={start} disabled={loading}>
            {loading ? 'Starting...' : 'Start dialogue'}
          </button>
          <div className="chat-box">
            {session?.messages.map((item) => (
              <p key={item.id} className={item.sender === 'ai' ? 'ai' : 'student'}>{item.content}</p>
            ))}
          </div>
          {session && (
            <div className="inline-form">
              <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Your answer..." />
              <button className="secondary-button" onClick={send}>Send</button>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}

function SituationalCases({ api }: { api: ApiClient }) {
  const [caseLevel, setCaseLevel] = useState('A1');
  const [caseTheme, setCaseTheme] = useState('Restaurant');
  const [caseResult, setCaseResult] = useState<CaseResponse | null>(null);
  const [caseLoading, setCaseLoading] = useState(false);
  const [caseError, setCaseError] = useState('');
  const caseCards = ['Restaurant', 'School', 'Airport', 'Job interview', 'Doctor appointment', 'Shopping'];
  const generateCase = async (theme = caseTheme) => {
    setCaseTheme(theme);
    setCaseLoading(true);
    setCaseError('');
    try {
      setCaseResult(await api.generateCase(caseLevel, theme));
    } catch (err) {
      setCaseError(err instanceof Error ? err.message : 'Case could not be generated.');
    } finally {
      setCaseLoading(false);
    }
  };
  return (
    <Page className="cases-page" title="Situational Cases" subtitle="Generate a focused English case by level and everyday theme.">
      <div className="cases-shell tool-panel">
        <div className="two-fields">
          <div>
            <label>Level</label>
            <select value={caseLevel} onChange={(event) => setCaseLevel(event.target.value)}>
              {englishLevels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <label>Theme</label>
            <select value={caseTheme} onChange={(event) => setCaseTheme(event.target.value)}>
              {caseCards.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div className="case-grid">
          {caseCards.map((item) => (
            <button key={item} className={caseTheme === item ? 'choice-card active' : 'choice-card'} onClick={() => generateCase(item)}>
              {item}
            </button>
          ))}
        </div>
        {caseError && <p className="form-error">{caseError}</p>}
        <button className="primary-button generate-button" onClick={() => generateCase()} disabled={caseLoading}>
          {caseLoading ? 'Generating...' : 'Generate case'}
        </button>
        {caseResult && (
          <article className="case-result">
            <span>{caseResult.level} · {caseResult.theme}</span>
            <h4>{caseResult.title}</h4>
            <CaseContent text={caseResult.text} />
          </article>
        )}
      </div>
    </Page>
  );
}

function CaseContent({ text }: { text: string }) {
  const sections = parseCaseText(text);
  return (
    <div className="case-content">
      <section>
        <h5>Story</h5>
        {sections.story.map((paragraph, index) => <p key={`story-${index}`}>{paragraph}</p>)}
      </section>
      {sections.phrases.length > 0 && (
        <section>
          <h5>Useful phrases</h5>
          <ul>
            {sections.phrases.map((phrase) => <li key={phrase}>{phrase}</li>)}
          </ul>
        </section>
      )}
      {sections.task && (
        <section className="case-task">
          <h5>Mini task</h5>
          <p>{sections.task}</p>
        </section>
      )}
    </div>
  );
}

function parseCaseText(text: string) {
  const clean = text
    .replace(/\*\*/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\r/g, '')
    .trim();
  const phraseMatch = clean.match(/(?:Useful phrases|Useful Phrases|Key phrases|Toolkit)[:\s]*([\s\S]*?)(?:Mini task|Task|Practice task|$)/i);
  const taskMatch = clean.match(/(?:Mini task|Task|Practice task)[:\s]*([\s\S]*)/i);
  const storyText = clean
    .replace(/(?:Useful phrases|Useful Phrases|Key phrases|Toolkit)[:\s]*[\s\S]*$/i, '')
    .replace(/(?:Story|Situation|Case)[:\s]*/i, '')
    .trim();
  const story = storyText
    .split(/\n{2,}|(?<=\.)\s+(?=[A-Z])/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);
  const phrases = (phraseMatch?.[1] ?? '')
    .split(/\n|•|-|;/)
    .map((item) => item.trim())
    .filter((item) => item.length > 3)
    .slice(0, 8);
  const task = taskMatch?.[1]?.trim().replace(/\n+/g, ' ');
  return {
    story: story.length ? story : [clean],
    phrases,
    task,
  };
}

function Flashcards({ api }: { api: ApiClient }) {
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [active, setActive] = useState<Flashcard | null>(null);
  const [currentCards, setCurrentCards] = useState<Flashcard[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [level, setLevel] = useState('A1');
  const [situation, setSituation] = useState('Basics');
  const [customSituation, setCustomSituation] = useState('');
  const [generating, setGenerating] = useState(false);
  const [flashcardError, setFlashcardError] = useState('');
  const [flipped, setFlipped] = useState(false);
  const presetDecks: FlashcardDeck[] = [
    {
      id: -1,
      slug: 'basics',
      title: 'Basics',
      level: 'A1',
      description: 'Core everyday words for the selected level.',
      cards: [
        { id: -101, term: 'hello', definition: 'a greeting', example: 'Hello, my name is Adil.' },
        { id: -102, term: 'need', definition: 'to want something important', example: 'I need help, please.' },
        { id: -103, term: 'place', definition: 'a location', example: 'This place is quiet.' },
        { id: -104, term: 'question', definition: 'something you ask', example: 'I have a question.' },
      ],
    },
    {
      id: -2,
      slug: 'restaurant',
      title: 'Restaurant',
      level: 'A1-A2',
      description: 'Meal, dish, bill, ordering and polite requests.',
      cards: [
        { id: -201, term: 'meal', definition: 'food you eat at one time', example: 'This meal is delicious.' },
        { id: -202, term: 'dish', definition: 'one prepared food item', example: 'What is your favorite dish?' },
        { id: -203, term: 'order', definition: 'to ask for food or drink', example: 'I want to order pasta.' },
        { id: -204, term: 'bill', definition: 'the paper with the price', example: 'Can I have the bill?' },
      ],
    },
    {
      id: -3,
      slug: 'travel',
      title: 'Travel',
      level: 'A2',
      description: 'Airport, hotel and direction vocabulary.',
      cards: [
        { id: -301, term: 'ticket', definition: 'proof that you can travel', example: 'Here is my ticket.' },
        { id: -302, term: 'luggage', definition: 'bags for travel', example: 'My luggage is heavy.' },
        { id: -303, term: 'gate', definition: 'where you board a plane', example: 'Gate 12 is open.' },
        { id: -304, term: 'reservation', definition: 'a booking', example: 'I have a reservation.' },
      ],
    },
    {
      id: -4,
      slug: 'school',
      title: 'School',
      level: 'A1-A2',
      description: 'Classroom and study words.',
      cards: [
        { id: -401, term: 'lesson', definition: 'a period of learning', example: 'The lesson starts at nine.' },
        { id: -402, term: 'homework', definition: 'tasks for home study', example: 'I finished my homework.' },
        { id: -403, term: 'subject', definition: 'an area of study', example: 'English is my favorite subject.' },
        { id: -404, term: 'exam', definition: 'a test', example: 'The exam is tomorrow.' },
      ],
    },
  ];
  useEffect(() => {
    api.flashcardDecks().then((items) => {
      const merged = [...presetDecks, ...items];
      setDecks(merged);
    }).catch(() => setDecks(presetDecks));
  }, [api]);
  const review = async (status: 'known' | 'repeat') => {
    if (!active) return;
    if (active.id > 0) {
      await api.reviewCard(active.id, status);
    }
    const nextIndex = currentCards.length ? (activeIndex + 1) % currentCards.length : 0;
    setActiveIndex(nextIndex);
    setActive(currentCards[nextIndex] ?? null);
    setFlipped(false);
  };
  const chooseSituation = (nextSituation: string) => {
    setSituation(nextSituation);
    setCustomSituation('');
    setFlashcardError('');
    setFlipped(false);
  };
  const generateDeck = async () => {
    const target = situation === 'Other' ? customSituation.trim() : situation;
    if (!target || generating) {
      setFlashcardError('Choose a situation or write your own topic.');
      return;
    }
    setFlashcardError('');
    setGenerating(true);
    try {
      const generated = await api.generateFlashcards(level, target);
      const generatedDeck: FlashcardDeck = {
        id: Date.now() * -1,
        slug: 'ai-generated',
        title: generated.title,
        level: generated.level,
        description: `AI-generated cards for ${generated.situation}`,
        cards: generated.cards.map((card, index) => ({ ...card, id: (Date.now() + index) * -1 })),
      };
      setDecks((current) => [generatedDeck, ...current]);
      setActive(generatedDeck.cards[0] ?? null);
      setCurrentCards(generatedDeck.cards);
      setActiveIndex(0);
      setFlipped(false);
    } catch (err) {
      setActive(null);
      setCurrentCards([]);
      setActiveIndex(0);
      setFlipped(false);
      setFlashcardError(err instanceof Error ? err.message : 'AI flashcards are unavailable right now.');
    } finally {
      setGenerating(false);
    }
  };
  return (
    <Page title="Interactive flashcards" subtitle="Choose a level and situation, then generate a standard four-card practice set.">
      <div className="tool-panel flashcard-controls">
        <div className="two-fields">
          <div>
            <label>Level</label>
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              {englishLevels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <label>Situation</label>
            <select value={situation} onChange={(event) => chooseSituation(event.target.value)}>
              <option>Basics</option>
              <option>Restaurant</option>
              <option>Travel</option>
              <option>School</option>
              <option>Other</option>
            </select>
          </div>
        </div>
        {situation === 'Other' && (
          <input
            value={customSituation}
            onChange={(event) => setCustomSituation(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                generateDeck();
              }
            }}
            placeholder="Write your situation: pharmacy, gym, interview..."
          />
        )}
        {flashcardError && <p className="inline-hint">{flashcardError}</p>}
        <button className="primary-button generate-button" onClick={generateDeck} disabled={generating}>
          {generating ? 'Generating...' : 'Generate'}
        </button>
      </div>
      {active && (
        <div className="flashcard">
          <button className="flashcard-body" onClick={() => setFlipped(!flipped)}>
            <span>{flipped ? 'Meaning' : `Card ${activeIndex + 1} of ${currentCards.length || 1}`}</span>
            <h2>{flipped ? active.definition : active.term}</h2>
            <p>{flipped ? active.example : 'Click to flip'}</p>
          </button>
          <div className="flashcard-actions">
            <button className="secondary-button" onClick={() => review('repeat')}>Repeat</button>
            <button className="primary-button" onClick={() => review('known')}>I know it</button>
          </div>
        </div>
      )}
    </Page>
  );
}

function ProgressPage({ api }: { api: ApiClient }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    api.progress().then(setProgress);
  }, [api]);
  return (
    <Page title="Progress tracking" subtitle="A simple view of your learning activity.">
      <div className="progress-layout">
        <ProgressRing value={progress?.overallPercent ?? 0} />
        <Stat label="Completed lessons" value={`${progress?.completedLessons ?? 0}/${progress?.totalLessons ?? 0}`} />
        <Stat label="Known flashcards" value={`${progress?.masteredFlashcards ?? 0}/${progress?.totalFlashcards ?? 0}`} />
        <Stat label="Writing checks" value={String(progress?.writingChecks ?? 0)} />
        <Stat label="Dialogue sessions" value={String(progress?.dialogueSessions ?? 0)} />
      </div>
    </Page>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="brand footer-brand" to="/">
          <span>LinguaAI</span>
        </Link>
        <p>Focused AI tools for English practice: lessons, essays, dialogue, situational cases and flashcards.</p>
        <div className="footer-meta">
          <span>Kaskelen / Kazakhstan</span>
          <small>2026</small>
        </div>
        <p className="credit-line">Adil Zhiyenbetov</p>
      </div>
      <div className="footer-links">
        <Link to="/courses">Courses</Link>
        <Link to="/writing">Writing Checker</Link>
        <Link to="/dialogue">Dialogue</Link>
        <Link to="/cases">Cases</Link>
        <Link to="/flashcards">Flashcards</Link>
      </div>
    </footer>
  );
}

function SupportWidget({ api }: { api: ApiClient }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      content: 'Hi! I am LinguaAI support. I can help with this English learning app. What can I help you with?',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const send = async () => {
    if (!message.trim()) return;
    const userMessage = message.trim();
    setMessages((current) => [...current, { sender: 'student', content: userMessage }]);
    setMessage('');
    setLoading(true);
    try {
      const response = await api.support(userMessage);
      setMessages((current) => [...current, { sender: 'ai', content: response.answer }]);
    } catch (err) {
      setMessages((current) => [...current, {
        sender: 'ai',
        content: err instanceof Error ? err.message : 'AI support is unavailable right now.',
      }]);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="support">
      {open && (
        <section className="support-window">
          <div className="support-head">
            <div>
              <b>LinguaAI Support</b>
              <span>App questions only</span>
            </div>
            <button onClick={() => setOpen(false)}>×</button>
          </div>
          <div className="support-messages">
            {messages.map((item, index) => (
              <p key={`${item.sender}-${index}`} className={item.sender === 'ai' ? 'ai' : 'student'}>{item.content}</p>
            ))}
            {loading && <p className="ai">Typing...</p>}
          </div>
          <div className="support-form">
            <input value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => {
              if (event.key === 'Enter') send();
            }} placeholder="Ask about this app..." />
            <button onClick={send} aria-label="Send support message"><Send size={18} /></button>
          </div>
        </section>
      )}
      <button className="support-button" onClick={() => setOpen(!open)} aria-label="Open support">
        <LifeBuoy />
      </button>
    </div>
  );
}

function Page({ title, subtitle, children, className = '' }: { title: string; subtitle: string; children: ReactNode; className?: string }) {
  return (
    <main className={`page ${className}`.trim()}>
      <div className="page-heading">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </main>
  );
}

function QuickLink({ icon: Icon, title, to }: { icon: typeof BookOpen; title: string; to: string }) {
  return (
    <Link className="quick-link" to={to}>
      <Icon />
      <span>{title}</span>
    </Link>
  );
}

function ProgressRing({ value }: { value: number }) {
  return (
    <div className="progress-ring" style={{ '--value': `${Math.max(0, Math.min(100, value))}%` } as CSSProperties}>
      <strong>{value}%</strong>
      <span>overall progress</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

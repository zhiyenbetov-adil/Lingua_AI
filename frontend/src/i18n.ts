export type Lang = 'ru' | 'en' | 'kz';

const dictionary = {
  ru: {
    signIn: 'Войти',
    signUp: 'Регистрация',
    demo: 'Continue as Demo Student',
    dashboard: 'Кабинет',
    courses: 'Курсы',
    writing: 'Writing Checker',
    dialogue: 'Диалоги',
    cases: 'Кейсы',
    flashcards: 'Карточки',
    progress: 'Прогресс',
    heroTitle: 'Английский с AI-инструментами для самостоятельной практики',
    heroText: 'Смотрите короткие уроки, тренируйте диалоги, проверяйте эссе и закрепляйте слова в одном кабинете.',
    locked: 'Please sign in to use this feature',
  },
  en: {
    signIn: 'Sign in',
    signUp: 'Sign up',
    demo: 'Continue as Demo Student',
    dashboard: 'Dashboard',
    courses: 'Courses',
    writing: 'Writing Checker',
    dialogue: 'Dialogues',
    cases: 'Cases',
    flashcards: 'Flashcards',
    progress: 'Progress',
    heroTitle: 'English practice with focused AI tools',
    heroText: 'Watch short lessons, practice situations, check essays and review words in one student workspace.',
    locked: 'Please sign in to use this feature',
  },
  kz: {
    signIn: 'Кіру',
    signUp: 'Тіркелу',
    demo: 'Continue as Demo Student',
    dashboard: 'Жеке кабинет',
    courses: 'Курстар',
    writing: 'Writing Checker',
    dialogue: 'Диалогтар',
    cases: 'Кейстер',
    flashcards: 'Карточкалар',
    progress: 'Прогресс',
    heroTitle: 'AI құралдарымен ағылшын тілін үйрену',
    heroText: 'Қысқа сабақтар көріңіз, жағдайлық диалог жасаңыз, эссе тексеріңіз және сөздерді қайталаңыз.',
    locked: 'Please sign in to use this feature',
  },
} as const;

export function useCopy(lang: Lang) {
  return dictionary[lang];
}

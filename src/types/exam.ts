export type SyllabusModuleId =
  | 'fluid-mechanics'
  | 'thermal-engineering'
  | 'machine-elements-boilers'
  | 'strength-of-materials'
  | 'engine-systems'
  | 'chassis-brakes'
  | 'transmission-electrical'
  | 'modern-tech-emissions'
  | 'driving-regulations'
  | 'mv-act-taxation'
  | 'general-knowledge'
  | 'industrial-production';

export interface SyllabusModuleInfo {
  id: SyllabusModuleId;
  unitNo: number;
  name: string;
  shortName: string;
  officialWeightage: string;
  color: string;
  description: string;
  keyTopics: string[];
  improvementFocus: string;
}

export type VerificationStatus = 'verified' | 'needs-review' | 'updated-amendment' | 'deleted-x';

export interface QuestionSource {
  siteName: string;
  url?: string;
  reference: string;
  verifiedAt: string;
  status: VerificationStatus;
  verificationNote?: string;
}

export interface ExamQuestion {
  id: string;
  number: number;
  module: SyllabusModuleId;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: [string, string, string, string] | [string, string, string, string, string];
  /** Zero-based index (0 = A, 1 = B, 2 = C, 3 = D, 4 = E), or null when deleted ('X') in official final key */
  correctIndex: 0 | 1 | 2 | 3 | 4 | null;
  isDeleted?: boolean;
  provisionalIndex?: 0 | 1 | 2 | 3 | 4;
  explanation: string;
  /** Easy steps, mnemonics, shortcuts, or elimination tricks to remember the answer */
  memoryTip: string;
  /** Specific improvement advice when a student misses this concept */
  improvementArea: string;
  source: QuestionSource;
}

export interface OfficialLink {
  label: string;
  url: string;
  fileNote: string;
}

export interface MockPaper {
  slug: string;
  title: string;
  subtitle: string;
  paperType: 'full-mock' | 'pyq-verified' | 'practice-bank' | 'module-drill' | 'starter-verified';
  paperCode?: string;
  categoryNo?: string;
  examDate?: string;
  totalQuestions: number;
  totalMarks: number;
  /** Duration in seconds (Official full paper: 5400 = 90 mins; scaled at 54s/question for drills) */
  durationSeconds: number;
  marksPerCorrect: number;
  negativeMarkPerWrong: number;
  isOfficialTiming: boolean;
  verifiedQuestionCount: number;
  sourceCollectionNote: string;
  officialLinks?: OfficialLink[];
  lastVerified: string;
  order?: number;
  questions: ExamQuestion[];
}

export interface MockPaperSummary {
  slug: string;
  title: string;
  subtitle: string;
  paperType: MockPaper['paperType'];
  paperCode?: string;
  categoryNo?: string;
  examDate?: string;
  totalQuestions: number;
  totalMarks: number;
  durationSeconds: number;
  verifiedQuestionCount: number;
  sourceCollectionNote: string;
  deletedCount: number;
  reviewNotesCount: number;
}

export interface UnitStudySummary {
  unitNo: number;
  id: SyllabusModuleId;
  shortName: string;
  count: number;
  filename: string;
  url: string;
}

export interface VaultFileMeta {
  name: string;
  tag: string;
  sizeKb: string;
  lineCount: number;
  url: string;
  initialContent?: string;
}

export type PaletteState =
  | 'not-visited'
  | 'not-answered'
  | 'answered'
  | 'marked-review'
  | 'answered-marked';

export type DeletedPolicy = 'grace' | 'exclude';

export interface AttemptRecord {
  paperSlug: string;
  paperTitle: string;
  runLabel: string;
  mode: 'exam' | 'study';
  deletedPolicy: DeletedPolicy;
  submittedAt: string;
  durationUsedSeconds: number;
  totalDurationSeconds: number;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  unattempted: number;
  deletedCount: number;
  graceMarks: number;
  rawMarksExcludingDeleted: number;
  grossMarks: number;
  negativeMarksLost: number;
  netMarks: number;
  maxMarks: number;
  percentage: number;
  questionIds: string[];
  answers: Record<string, number | null>;
  markedForReview: string[];
  timeSpentPerQuestion: Record<string, number>;
}

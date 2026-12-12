export type UserRole = 'student' | 'teacher';

export type ClassRoom = '9A' | '9B' | '9C' | '9D' | '9E' | '9F' | '9G' | '9H';

export const CLASSROOMS: ClassRoom[] = ['9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H'];

export interface StudentUser {
  role: 'student';
  nama: string;
  kelas: ClassRoom;
  noAbsen: string;
}

export interface TeacherUser {
  role: 'teacher';
  nama: string;
}

export type UserSession = StudentUser | TeacherUser;

export type AppSection =
  | 'apersepsi'
  | 'asesmen-awal'
  | 'materi'
  | 'simulasi-3d'
  | 'kuis'
  | 'asesmen-akhir'
  | 'database-guru';

export interface ApersepsiQuestion {
  id: string;
  author: string;
  kelas: string;
  text: string;
  createdAt: string;
}

export interface DiagnosticQuestion {
  id: string;
  prompt: string;
  topic: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  category: 'Translasi' | 'Refleksi' | 'Rotasi' | 'Dilatasi' | 'Komposisi';
  prompt: string;
  hint: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type FinalQuestionType = 'PG' | 'MCMA' | 'TF';

export interface FinalQuestionOption {
  id: string;
  text: string;
}

export interface FinalQuestion {
  id: string;
  number: number;
  type: FinalQuestionType;
  topic: string;
  prompt: string;
  options: FinalQuestionOption[];
  correctOptionIds: string[]; // 1 item for PG/TF, multiple for MCMA
  explanation: string;
}

export interface ReflectionData {
  pemahamanTranslasi: number; // 1-4
  pemahamanRefleksi: number;  // 1-4
  pemahamanRotasi: number;    // 1-4
  pemahamanDilatasi: number;  // 1-4
  perasaan: 'Sangat Antusias' | 'Senang & Paham' | 'Cukup Tertantang' | 'Masih Bingung';
  kesanPembelajaran: string;
  motivasiDanRencana: string;
}

export interface AssessmentAnswerDetail {
  questionNumber: number;
  type: FinalQuestionType;
  selectedOptionIds: string[];
  correctOptionIds: string[];
  isCorrect: boolean;
}

export interface StudentSubmission {
  id: string;
  timestamp: string;
  nama: string;
  kelas: ClassRoom | string;
  noAbsen: string;
  skorAkhir: number;
  jumlahBenar: number;
  totalSoal: number;
  detailJawaban: string; // Ringkasan misal "1:B(✓) | 2:A(✗) ..."
  jawabanArray?: AssessmentAnswerDetail[];
  pemahamanRataRata: number;
  perasaan: string;
  kesanPembelajaran: string;
  motivasiDanRencana: string;
  refleksiLengkap?: ReflectionData;
  source?: 'google-sheet' | 'local';
}

export interface GroupAssignment {
  id: number;
  groupName: string;
  missionTitle: string;
  focusTopic: string;
  challengeScenario: string;
  tasks: string[];
  presentationDeliverables: string[];
}

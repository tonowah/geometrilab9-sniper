import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  CloudUpload,
  Eye,
  HeartHandshake,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { submitToGoogleSheet } from '../config/sheetsConfig';
import {
  FINAL_ASSESSMENT_QUESTIONS,
  REMEDIAL_ASSESSMENT_QUESTIONS,
} from '../data/curriculumData';
import {
  AssessmentAnswerDetail,
  FinalQuestion,
  FinalQuestionOption,
  ReflectionData,
  StudentSubmission,
  UserSession,
} from '../types';

interface AsesmenAkhirRefleksiViewProps {
  session: UserSession;
}

const KKM_THRESHOLD = 78;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildShuffledList(source: FinalQuestion[]): FinalQuestion[] {
  return source.map((q) => {
    if (q.type === 'TF') {
      return q;
    }
    return {
      ...q,
      options: shuffleArray<FinalQuestionOption>(q.options),
    };
  });
}

function computeGrading(questions: FinalQuestion[], answers: Record<string, string[]>) {
  const details: AssessmentAnswerDetail[] = questions.map((q) => {
    const selected = [...(answers[q.id] || [])].sort();
    const correct = [...q.correctOptionIds].sort();
    const isCorrect =
      selected.length === correct.length &&
      selected.every((val, idx) => val === correct[idx]);

    return {
      questionNumber: q.number,
      type: q.type,
      selectedOptionIds: selected,
      correctOptionIds: correct,
      isCorrect,
    };
  });

  const correctCount = details.filter((d) => d.isCorrect).length;
  const score = Math.round((correctCount / questions.length) * 100);

  const detailSummary = details
    .map((d) => {
      const chosenText = d.selectedOptionIds.length > 0 ? d.selectedOptionIds.join(',') : '-';
      return `${d.questionNumber}:${chosenText}(${d.isCorrect ? '✓' : '✗'})`;
    })
    .join(' | ');

  return {
    details,
    correctCount,
    score,
    detailSummary,
  };
}

const UNDERSTANDING_LABELS: Record<number, string> = {
  1: '1 · Belum Paham',
  2: '2 · Masih Ragu',
  3: '3 · Cukup Paham',
  4: '4 · Sangat Paham',
};

export const AsesmenAkhirRefleksiView: React.FC<AsesmenAkhirRefleksiViewProps> = ({
  session,
}) => {
  const [activeTab, setActiveTab] = useState<'asesmen' | 'refleksi'>('asesmen');

  // === STATE ASESMEN UTAMA (10 SOAL) ===
  const [questions, setQuestions] = useState<FinalQuestion[]>(() =>
    buildShuffledList(FINAL_ASSESSMENT_QUESTIONS)
  );
  const [userAnswers, setUserAnswers] = useState<Record<string, string[]>>({});
  const [verifyChecked, setVerifyChecked] = useState(false);
  const [assessmentFinished, setAssessmentFinished] = useState(false);
  const [showScorePanel, setShowScorePanel] = useState(false);
  const [showRecapPanel, setShowRecapPanel] = useState(false);

  // === STATE REMIDI (15 SOAL: 10 PG + 3 MCMA + 2 BENAR/SALAH) ===
  const [remedialActive, setRemedialActive] = useState(false);
  const [remedialQuestions, setRemedialQuestions] = useState<FinalQuestion[]>(() =>
    buildShuffledList(REMEDIAL_ASSESSMENT_QUESTIONS)
  );
  const [remedialAnswers, setRemedialAnswers] = useState<Record<string, string[]>>({});
  const [remedialVerifyChecked, setRemedialVerifyChecked] = useState(false);
  const [remedialFinished, setRemedialFinished] = useState(false);
  const [showRemedialScorePanel, setShowRemedialScorePanel] = useState(false);
  const [showRemedialRecapPanel, setShowRemedialRecapPanel] = useState(false);

  // === STATE REFLEKSI ===
  const [reflection, setReflection] = useState<ReflectionData>({
    pemahamanTranslasi: 3,
    pemahamanRefleksi: 3,
    pemahamanRotasi: 3,
    pemahamanDilatasi: 3,
    perasaan: 'Senang & Paham',
    kesanPembelajaran: '',
    motivasiDanRencana: '',
  });

  // === STATE PENGIRIMAN GOOGLE SHEET ===
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    ok: boolean;
    mode: 'google-sheet' | 'local-only';
    message: string;
  } | null>(null);

  // Handler Asesmen Utama & Remidi
  const handleSelectSingle = (
    qId: string,
    optionId: string,
    isRemedial: boolean
  ) => {
    if (isRemedial) {
      if (remedialFinished) return;
      setRemedialAnswers((prev) => ({ ...prev, [qId]: [optionId] }));
    } else {
      if (assessmentFinished) return;
      setUserAnswers((prev) => ({ ...prev, [qId]: [optionId] }));
    }
  };

  const handleToggleMcma = (
    qId: string,
    optionId: string,
    isRemedial: boolean
  ) => {
    if (isRemedial) {
      if (remedialFinished) return;
      setRemedialAnswers((prev) => {
        const current = prev[qId] || [];
        const next = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
        return { ...prev, [qId]: next };
      });
    } else {
      if (assessmentFinished) return;
      setUserAnswers((prev) => {
        const current = prev[qId] || [];
        const next = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
        return { ...prev, [qId]: next };
      });
    }
  };

  const mainAnsweredCount = questions.filter((q) => (userAnswers[q.id] || []).length > 0).length;
  const remedialAnsweredCount = remedialQuestions.filter(
    (q) => (remedialAnswers[q.id] || []).length > 0
  ).length;

  const mainGrading = useMemo(
    () => computeGrading(questions, userAnswers),
    [questions, userAnswers]
  );

  const remedialGrading = useMemo(
    () => computeGrading(remedialQuestions, remedialAnswers),
    [remedialQuestions, remedialAnswers]
  );

  const needsRemedial = assessmentFinished && mainGrading.score < KKM_THRESHOLD;

  const handleFinishMain = () => {
    if (mainAnsweredCount < questions.length || !verifyChecked) return;
    setAssessmentFinished(true);
    setShowScorePanel(false);
    setShowRecapPanel(false);
  };

  const handleStartRemedial = () => {
    setRemedialQuestions(buildShuffledList(REMEDIAL_ASSESSMENT_QUESTIONS));
    setRemedialAnswers({});
    setRemedialVerifyChecked(false);
    setRemedialFinished(false);
    setShowRemedialScorePanel(false);
    setShowRemedialRecapPanel(false);
    setRemedialActive(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishRemedial = () => {
    if (remedialAnsweredCount < remedialQuestions.length || !remedialVerifyChecked) return;
    setRemedialFinished(true);
    setShowRemedialScorePanel(false);
    setShowRemedialRecapPanel(false);
  };

  const handleResetAll = () => {
    setQuestions(buildShuffledList(FINAL_ASSESSMENT_QUESTIONS));
    setUserAnswers({});
    setVerifyChecked(false);
    setAssessmentFinished(false);
    setShowScorePanel(false);
    setShowRecapPanel(false);

    setRemedialActive(false);
    setRemedialQuestions(buildShuffledList(REMEDIAL_ASSESSMENT_QUESTIONS));
    setRemedialAnswers({});
    setRemedialVerifyChecked(false);
    setRemedialFinished(false);
    setShowRemedialScorePanel(false);
    setShowRemedialRecapPanel(false);
    setSubmitFeedback(null);
  };

  const avgUnderstanding = Number(
    (
      (reflection.pemahamanTranslasi +
        reflection.pemahamanRefleksi +
        reflection.pemahamanRotasi +
        reflection.pemahamanDilatasi) /
      4
    ).toFixed(2)
  );

  // Skor aktif yang dikirim ke guru (jika ikut remidi dan selesai, catat skor remidi & utama)
  const finalScoreForSubmission = remedialFinished
    ? remedialGrading.score
    : mainGrading.score;
  const finalCorrectForSubmission = remedialFinished
    ? remedialGrading.correctCount
    : mainGrading.correctCount;
  const finalTotalForSubmission = remedialFinished
    ? remedialQuestions.length
    : questions.length;
  const finalDetailForSubmission = remedialFinished
    ? `[REMIDI ${remedialGrading.score} (${remedialGrading.correctCount}/15) | UTAMA ${mainGrading.score} (${mainGrading.correctCount}/10)] ${remedialGrading.detailSummary}`
    : mainGrading.detailSummary;

  const handleUploadToGoogleSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessmentFinished) {
      setSubmitFeedback({
        ok: false,
        mode: 'local-only',
        message:
          'Harap selesaikan Asesmen Akhir dan klik tombol "Selesai" terlebih dahulu.',
      });
      return;
    }

    if (remedialActive && !remedialFinished) {
      setSubmitFeedback({
        ok: false,
        mode: 'local-only',
        message:
          'Anda sedang membuka soal Remidi. Selesaikan dan klik tombol "Selesai" pada Remidi terlebih dahulu.',
      });
      return;
    }

    if (!reflection.kesanPembelajaran.trim() || !reflection.motivasiDanRencana.trim()) {
      setSubmitFeedback({
        ok: false,
        mode: 'local-only',
        message:
          'Mohon isi kesan pembelajaran serta motivasi/rencana belajarmu sebelum mengirim.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitFeedback(null);

    const studentName = session.nama;
    const studentClass = session.role === 'student' ? session.kelas : 'Guru (Uji Coba)';
    const studentAbsen = session.role === 'student' ? session.noAbsen : '0';

    const payload: StudentSubmission = {
      id: `${studentClass}-${studentAbsen}-${Date.now()}`,
      timestamp: new Date().toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      nama: studentName,
      kelas: studentClass,
      noAbsen: studentAbsen,
      skorAkhir: finalScoreForSubmission,
      jumlahBenar: finalCorrectForSubmission,
      totalSoal: finalTotalForSubmission,
      detailJawaban: finalDetailForSubmission,
      jawabanArray: remedialFinished ? remedialGrading.details : mainGrading.details,
      pemahamanRataRata: avgUnderstanding,
      perasaan: reflection.perasaan,
      kesanPembelajaran: reflection.kesanPembelajaran.trim(),
      motivasiDanRencana: reflection.motivasiDanRencana.trim(),
      refleksiLengkap: reflection,
    };

    const result = await submitToGoogleSheet(payload);
    setSubmitting(false);
    setSubmitFeedback(result);
  };

  // Helper render daftar soal (dipakai untuk Asesmen Utama maupun Remidi)
  const renderQuestionList = (
    list: FinalQuestion[],
    answers: Record<string, string[]>,
    isFinished: boolean,
    isRemedial: boolean,
    showAnswersBreakdown: boolean,
    details: AssessmentAnswerDetail[]
  ) => (
    <div className="space-y-5">
      {list.map((q) => {
        const selected = answers[q.id] || [];
        const resultDetail = details.find((d) => d.questionNumber === q.number);
        const typeLabel =
          q.type === 'PG'
            ? 'Pilihan Ganda'
            : q.type === 'MCMA'
            ? 'MCMA (Pilih Semua Jawaban Benar)'
            : 'Benar / Salah';

        return (
          <div
            key={q.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Soal {q.number} · {typeLabel} · {q.topic}
              </span>
              {isFinished && showAnswersBreakdown && resultDetail && (
                <span
                  className={`font-semibold ${
                    resultDetail.isCorrect ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {resultDetail.isCorrect ? '✓ Jawaban Tepat' : '✗ Kurang Tepat'}
                </span>
              )}
            </div>

            <p className="text-base font-semibold text-slate-900 leading-relaxed">
              {q.prompt}
            </p>

            {q.type === 'MCMA' && (
              <p className="text-xs font-medium text-blue-700">
                Petunjuk: Centang seluruh pernyataan yang kamu anggap benar.
              </p>
            )}

            <div
              className={`grid gap-2.5 ${
                q.type === 'TF' ? 'grid-cols-2 max-w-md' : 'grid-cols-1'
              }`}
            >
              {q.options.map((opt, optIdx) => {
                const isSelected = selected.includes(opt.id);
                const isOptionCorrect = q.correctOptionIds.includes(opt.id);

                let boxClass =
                  'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800';
                if (isFinished && showAnswersBreakdown) {
                  if (isOptionCorrect) {
                    boxClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (isSelected && !isOptionCorrect) {
                    boxClass = 'border-red-500 bg-red-50 text-red-950';
                  }
                } else if (isSelected) {
                  boxClass = 'border-blue-600 bg-blue-50 text-blue-950 font-semibold';
                }

                const optionLetter =
                  q.type === 'TF' ? '' : `${String.fromCharCode(65 + optIdx)}. `;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isFinished}
                    onClick={() =>
                      q.type === 'MCMA'
                        ? handleToggleMcma(q.id, opt.id, isRemedial)
                        : handleSelectSingle(q.id, opt.id, isRemedial)
                    }
                    className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default ${boxClass}`}
                  >
                    {q.type === 'MCMA' && (
                      <input
                        type="checkbox"
                        readOnly
                        checked={isSelected}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 pointer-events-none"
                      />
                    )}
                    <span>
                      {optionLetter && (
                        <span className="font-mono text-xs mr-1.5 opacity-75">
                          {optionLetter}
                        </span>
                      )}
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {isFinished && showAnswersBreakdown && (
              <div className="pt-3 border-t border-slate-100 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Pembahasan: </span>
                {q.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  // Helper render Rekap Nilai Tabel
  const renderRecapTable = (
    list: FinalQuestion[],
    details: AssessmentAnswerDetail[],
    title: string
  ) => (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Total {list.length} Soal
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-500">
              <th className="py-3 px-4 font-semibold">No.</th>
              <th className="py-3 px-4 font-semibold">Tipe</th>
              <th className="py-3 px-4 font-semibold">Materi</th>
              <th className="py-3 px-4 font-semibold">Jawabanmu</th>
              <th className="py-3 px-4 font-semibold">Kunci</th>
              <th className="py-3 px-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {details.map((d) => {
              const q = list.find((item) => item.number === d.questionNumber);
              return (
                <tr key={d.questionNumber} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                    {d.questionNumber}
                  </td>
                  <td className="py-2.5 px-4 text-xs font-medium text-slate-600">{d.type}</td>
                  <td className="py-2.5 px-4 text-slate-800">{q?.topic || '-'}</td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-700">
                    {d.selectedOptionIds.join(', ') || '-'}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-700">
                    {d.correctOptionIds.join(', ')}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`text-xs font-semibold ${
                        d.isCorrect ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {d.isCorrect ? '✓ Benar' : '✗ Salah'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Tahap 6 & 7 · Evaluasi & Refleksi Diri (KKM {KKM_THRESHOLD})
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Asesmen Akhir & Refleksi Pembelajaran
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Kerjakan 10 soal asesmen akhir (5 Pilihan Ganda, 2 MCMA, dan 3 Benar/Salah), lalu isi refleksimu dan kirim hasilnya ke Google Sheet guru.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('asesmen')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'asesmen'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {remedialActive ? '1. Asesmen Remidi (15)' : '1. Asesmen Akhir (10)'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('refleksi')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'refleksi'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Refleksi & Upload
          </button>
        </div>
      </div>

      {/* TAB 1: ASESMEN AKHIR / REMIDI */}
      {activeTab === 'asesmen' && !remedialActive && (
        <div className="space-y-6">
          {/* Bar Status Pengerjaan */}
          {!assessmentFinished ? (
            <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="text-slate-600">
                Komposisi: 5 Pilihan Ganda · 2 MCMA (Pilih lebih dari satu) · 3 Benar/Salah · KKM {KKM_THRESHOLD}
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                Terjawab: {mainAnsweredCount}/{questions.length}
              </span>
            </div>
          ) : (
            /* PANEL SETELAH KLIK SELESAI: TOMBOL LIHAT NILAI, REKAP NILAI, DAN REMIDI (JIKA < 78) */
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Asesmen Akhir Telah Diverifikasi & Diselesaikan</span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    Pilih Aksi untuk Memeriksa Hasilmu
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowScorePanel((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      showScorePanel
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    <span>Lihat Nilai</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowRecapPanel((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      showRecapPanel
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <ClipboardList className="w-4 h-4" />
                    <span>Rekap Nilai</span>
                  </button>

                  {needsRemedial && (
                    <button
                      type="button"
                      onClick={handleStartRemedial}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span>Remidi (15 Soal)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('refleksi')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Refleksi & Upload</span>
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Panel Lihat Nilai */}
              {showScorePanel && (
                <div
                  className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    needsRemedial
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <div>
                    <p className="text-xs font-medium text-slate-600">
                      Perolehan Nilai Asesmen Akhir
                    </p>
                    <div className="flex items-baseline gap-3 mt-1">
                      <span
                        className={`text-4xl font-bold font-mono tabular-nums ${
                          needsRemedial ? 'text-amber-800' : 'text-emerald-800'
                        }`}
                      >
                        {mainGrading.score}
                      </span>
                      <span className="text-sm text-slate-700 tabular-nums">
                        ({mainGrading.correctCount} benar dari {questions.length} soal · KKM {KKM_THRESHOLD})
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-slate-800">
                      {needsRemedial ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-900">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>
                            Status: Belum Tuntas (di bawah KKM {KKM_THRESHOLD}). Silakan klik tombol{' '}
                            <strong>Remidi (15 Soal)</strong> untuk memperbaiki nilaimu!
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-emerald-900">
                          <Award className="w-4 h-4 shrink-0" />
                          <span>
                            Status: Tuntas KKM! Kamu sudah melampaui batas ketuntasan {KKM_THRESHOLD}.
                          </span>
                        </span>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Kerjakan Ulang</span>
                  </button>
                </div>
              )}

              {/* Panel Rekap Nilai */}
              {showRecapPanel &&
                renderRecapTable(
                  questions,
                  mainGrading.details,
                  'Rekapitulasi Jawaban & Nilai Asesmen Akhir'
                )}
            </div>
          )}

          {/* Daftar 10 Soal Asesmen Akhir */}
          {renderQuestionList(
            questions,
            userAnswers,
            assessmentFinished,
            false,
            showRecapPanel,
            mainGrading.details
          )}

          {/* Bagian Akhir: Centang Verifikasi & Tombol Selesai */}
          {!assessmentFinished && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldCheck className="w-5 h-5 text-blue-700" />
                <span>Verifikasi Akhir Sebelum Mengumpulkan</span>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifyChecked}
                  onChange={(e) => setVerifyChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span className="text-sm text-slate-800">
                  Saya telah memeriksa seluruh jawaban dari nomor 1 sampai {questions.length} dengan teliti dan yakin untuk menyelesaikan Asesmen Akhir ini.
                </span>
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500 tabular-nums">
                  Kelengkapan soal: {mainAnsweredCount}/{questions.length} terjawab · Verifikasi:{' '}
                  {verifyChecked ? 'Sudah dicentang' : 'Belum dicentang'}
                </span>
                <button
                  type="button"
                  disabled={mainAnsweredCount < questions.length || !verifyChecked}
                  onClick={handleFinishMain}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesai</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 1 MODE REMIDI (10 PG + 3 MCMA + 2 BENAR/SALAH = 15 SOAL) */}
      {activeTab === 'asesmen' && remedialActive && (
        <div className="space-y-6">
          <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-amber-800">
                Program Remidi · KKM {KKM_THRESHOLD}
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                Asesmen Remidi (15 Soal Tambahan)
              </h2>
              <p className="text-sm text-slate-700 mt-1">
                Komposisi: 10 Pilihan Ganda · 3 MCMA (Pilih lebih dari satu) · 2 Benar/Salah.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="px-3.5 py-2 rounded-xl bg-white border border-amber-200 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                Terjawab: {remedialAnsweredCount}/{remedialQuestions.length}
              </span>
              <button
                type="button"
                onClick={() => setRemedialActive(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Lihat Hasil Utama
              </button>
            </div>
          </div>

          {remedialFinished && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Asesmen Remidi Telah Diverifikasi & Diselesaikan</span>
                  </div>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    Hasil Remidi Transformasi Geometri
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowRemedialScorePanel((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      showRemedialScorePanel
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    <span>Lihat Nilai</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowRemedialRecapPanel((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      showRemedialRecapPanel
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <ClipboardList className="w-4 h-4" />
                    <span>Rekap Nilai</span>
                  </button>

                  {remedialGrading.score < KKM_THRESHOLD && (
                    <button
                      type="button"
                      onClick={handleStartRemedial}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Remidi Ulang</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('refleksi')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Refleksi & Upload</span>
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {showRemedialScorePanel && (
                <div
                  className={`p-5 rounded-xl border ${
                    remedialGrading.score < KKM_THRESHOLD
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <p className="text-xs font-medium text-slate-600">
                    Nilai Asesmen Remidi
                  </p>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span
                      className={`text-4xl font-bold font-mono tabular-nums ${
                        remedialGrading.score < KKM_THRESHOLD
                          ? 'text-amber-800'
                          : 'text-emerald-800'
                      }`}
                    >
                      {remedialGrading.score}
                    </span>
                    <span className="text-sm text-slate-700 tabular-nums">
                      ({remedialGrading.correctCount} benar dari {remedialQuestions.length} soal · Nilai sebelumnya: {mainGrading.score})
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-slate-800">
                    {remedialGrading.score >= KKM_THRESHOLD
                      ? `Tuntas! Nilai remidi kamu sudah mencapai KKM ${KKM_THRESHOLD}. Lanjutkan ke Refleksi & Upload.`
                      : `Nilai masih di bawah KKM ${KKM_THRESHOLD}. Kamu dapat mengulas Rekap Nilai lalu mencoba Remidi Ulang.`}
                  </p>
                </div>
              )}

              {showRemedialRecapPanel &&
                renderRecapTable(
                  remedialQuestions,
                  remedialGrading.details,
                  'Rekapitulasi Jawaban & Nilai Remidi (15 Soal)'
                )}
            </div>
          )}

          {renderQuestionList(
            remedialQuestions,
            remedialAnswers,
            remedialFinished,
            true,
            showRemedialRecapPanel,
            remedialGrading.details
          )}

          {!remedialFinished && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
                <span>Verifikasi Akhir Remidi</span>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remedialVerifyChecked}
                  onChange={(e) => setRemedialVerifyChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-600"
                />
                <span className="text-sm text-slate-800">
                  Saya telah memeriksa seluruh 15 jawaban Remidi dan siap mengakhiri asesmen remidi ini.
                </span>
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500 tabular-nums">
                  Kelengkapan soal: {remedialAnsweredCount}/{remedialQuestions.length} terjawab · Verifikasi:{' '}
                  {remedialVerifyChecked ? 'Sudah dicentang' : 'Belum dicentang'}
                </span>
                <button
                  type="button"
                  disabled={
                    remedialAnsweredCount < remedialQuestions.length || !remedialVerifyChecked
                  }
                  onClick={handleFinishRemedial}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesai</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REFLEKSI & UPLOAD GOOGLE SHEET */}
      {activeTab === 'refleksi' && (
        <form onSubmit={handleUploadToGoogleSheet} className="space-y-6">
          {/* Status Kesiapan Asesmen */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Data Identitas & Skor yang Akan Dikirim</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {session.nama} ·{' '}
                {session.role === 'student'
                  ? `Kelas ${session.kelas} · Absen ${session.noAbsen}`
                  : 'Mode Guru'}
              </p>
            </div>
            <div className="font-mono text-sm tabular-nums">
              {assessmentFinished ? (
                <span
                  className={`font-bold ${
                    finalScoreForSubmission >= KKM_THRESHOLD
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {remedialFinished ? 'Nilai Remidi' : 'Nilai Akhir'}: {finalScoreForSubmission} (
                  {finalCorrectForSubmission}/{finalTotalForSubmission})
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('asesmen')}
                  className="text-amber-700 font-semibold underline cursor-pointer"
                >
                  Asesmen Akhir belum diselesaikan — klik untuk kembali
                </button>
              )}
            </div>
          </div>

          {/* 1. Penilaian Pemahaman Mandiri */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                1. Penilaian Pemahaman Materi Secara Mandiri
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Nilai sejujurnya seberapa paham kamu pada keempat sub-materi Transformasi Geometri (skala 1 sampai 4).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {(
                [
                  { key: 'pemahamanTranslasi', label: 'Translasi (Pergeseran)' },
                  { key: 'pemahamanRefleksi', label: 'Refleksi (Pencerminan)' },
                  { key: 'pemahamanRotasi', label: 'Rotasi (Perputaran)' },
                  { key: 'pemahamanDilatasi', label: 'Dilatasi (Perubahan Skala)' },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex justify-between text-xs font-semibold text-slate-800">
                    <span>{item.label}</span>
                    <span className="text-blue-700">
                      {UNDERSTANDING_LABELS[reflection[item.key]]}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          setReflection((prev) => ({ ...prev, [item.key]: val }))
                        }
                        className={`py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                          reflection[item.key] === val
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Perasaan & Kesan Proses Pembelajaran */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-blue-700" />
              <h2 className="text-lg font-bold text-slate-900">
                2. Perasaan & Kesan Selama Belajar
              </h2>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Bagaimana perasaanmu mengikuti pembelajaran Transformasi Geometri hari ini?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    'Sangat Antusias',
                    'Senang & Paham',
                    'Cukup Tertantang',
                    'Masih Bingung',
                  ] as const
                ).map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setReflection((prev) => ({ ...prev, perasaan: mood }))}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      reflection.perasaan === mood
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="kesan-input"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Ceritakan bagian pembelajaran yang paling berkesan atau masih terasa sulit bagimu:
              </label>
              <textarea
                id="kesan-input"
                rows={3}
                value={reflection.kesanPembelajaran}
                onChange={(e) =>
                  setReflection((prev) => ({ ...prev, kesanPembelajaran: e.target.value }))
                }
                placeholder="Contoh: Simulasi 3D membantu saya melihat kenapa bayangan cermin terbalik, tapi saya masih perlu latihan soal rotasi pusat (a, b)."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {/* 3. Motivasi Belajar & Rencana Perbaikan */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-bold text-slate-900">
                3. Motivasi & Rencana Belajar ke Depan
              </h2>
            </div>

            <div>
              <label
                htmlFor="motivasi-input"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Apa target dan langkah konkret yang akan kamu lakukan untuk menguasai materi ini lebih baik?
              </label>
              <textarea
                id="motivasi-input"
                rows={3}
                value={reflection.motivasiDanRencana}
                onChange={(e) =>
                  setReflection((prev) => ({ ...prev, motivasiDanRencana: e.target.value }))
                }
                placeholder="Contoh: Saya akan berlatih menggambar 5 soal rotasi dan dilatasi di kertas berpetak bersama kelompok sebelum presentasi."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {/* Umpan Balik Pengiriman */}
          {submitFeedback && (
            <div
              role="status"
              className={`p-4 rounded-2xl border text-sm flex items-start gap-3 ${
                submitFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {submitFeedback.mode === 'google-sheet'
                    ? 'Terkirim ke Google Spreadsheet'
                    : 'Status Penyimpanan'}
                </p>
                <p className="mt-0.5">{submitFeedback.message}</p>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <CloudUpload className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Mengirim ke Google Sheet...'
                  : 'Upload Nilai Asesmen Akhir & Refleksi ke Google Sheet'}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

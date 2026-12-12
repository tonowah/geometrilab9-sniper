import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/curriculumData';

interface KuisViewProps {
  onNext: () => void;
}

export const KuisView: React.FC<KuisViewProps> = ({ onNext }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});

  const checkedCount = Object.keys(checkedQuestions).filter((k) => checkedQuestions[k]).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => checkedQuestions[q.id] && selectedAnswers[q.id] === q.correctIndex
  ).length;

  const handleSelect = (qId: string, optIdx: number) => {
    if (checkedQuestions[qId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleCheck = (qId: string) => {
    if (selectedAnswers[qId] === undefined) return;
    setCheckedQuestions((prev) => ({ ...prev, [qId]: true }));
  };

  const handleResetAll = () => {
    setSelectedAnswers({});
    setCheckedQuestions({});
    setShowHint({});
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Tahap 5 · Kuis Penguatan Pemahaman
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Latihan Terbimbing Transformasi Geometri
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Uji pemahamanmu per soal! Gunakan tombol Petunjuk jika butuh bantuan rumus, lalu klik Periksa Jawaban untuk melihat pembahasan lengkapnya.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 font-mono text-sm tabular-nums text-slate-800">
            Skor: {correctCount}/{QUIZ_QUESTIONS.length}
          </div>
          <button
            type="button"
            onClick={handleResetAll}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            title="Ulangi Kuis"
            aria-label="Ulangi Kuis"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const isChecked = !!checkedQuestions[q.id];
          const chosen = selectedAnswers[q.id];
          const isCorrect = isChecked && chosen === q.correctIndex;

          return (
            <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  Latihan {idx + 1} · {q.category}
                </span>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint[q.id] ? 'Tutup Petunjuk' : 'Lihat Petunjuk'}</span>
                </button>
              </div>

              <p className="text-base font-semibold text-slate-900">{q.prompt}</p>

              {showHint[q.id] && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
                  <span className="font-semibold">Petunjuk: </span>
                  {q.hint}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = chosen === optIdx;
                  const showRight = isChecked && optIdx === q.correctIndex;
                  const showWrong = isChecked && selected && optIdx !== q.correctIndex;

                  let style = 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800';
                  if (showRight) {
                    style = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                  } else if (showWrong) {
                    style = 'border-red-500 bg-red-50 text-red-900';
                  } else if (selected) {
                    style = 'border-blue-600 bg-blue-50 text-blue-900 font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isChecked}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="font-mono text-xs mr-2 opacity-70">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {!isChecked ? (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={chosen === undefined}
                    onClick={() => handleCheck(q.id)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                  >
                    Periksa Jawaban
                  </button>
                </div>
              ) : (
                <div
                  className={`p-4 rounded-xl border text-sm space-y-1 ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-red-50 border-red-200 text-red-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Tepat Sekali!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-700" />
                        <span>Belum Tepat</span>
                      </>
                    )}
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Siap Menguji Kemampuan di Asesmen Akhir?
          </h2>
          <p className="text-sm text-slate-600">
            Kamu telah memeriksa {checkedCount} dari {QUIZ_QUESTIONS.length} soal latihan penguatan.
          </p>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Ke Asesmen Akhir & Refleksi</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

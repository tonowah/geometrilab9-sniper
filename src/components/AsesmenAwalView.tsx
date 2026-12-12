import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { DIAGNOSTIC_QUESTIONS } from '../data/curriculumData';

interface AsesmenAwalViewProps {
  onNext: () => void;
}

export const AsesmenAwalView: React.FC<AsesmenAwalViewProps> = ({ onNext }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const totalCount = DIAGNOSTIC_QUESTIONS.length;
  const correctCount = DIAGNOSTIC_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Tahap 2 · Asesmen Awal (Diagnostik Prasyarat)
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Cek Bekal Koordinat & Geometri Dasar
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Jawab 5 soal singkat berikut untuk mengetahui sejauh mana kesiapanmu sebelum mempelajari Transformasi Geometri. Nilai ini tidak masuk rapor, hanya untuk memetakan pemahaman awalmu.
          </p>
        </div>
        <div className="text-sm font-mono tabular-nums text-slate-700 bg-white px-4 py-2 rounded-xl border border-slate-200 shrink-0">
          Terjawab: {answeredCount}/{totalCount}
        </div>
      </div>

      {/* Ringkasan Hasil Jika Sudah Submit */}
      {submitted && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Hasil Pemetaan Awal</p>
            <h2 className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              Benar {correctCount} dari {totalCount} soal
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {correctCount >= 4
                ? 'Bekal prasyaratmu sangat baik! Kamu siap langsung mengeksplorasi 5 jenis transformasi geometri.'
                : 'Beberapa konsep dasar Kartesius atau skala masih perlu diperkuat. Pelajari pembahasan di bawah sebelum masuk ke Materi Pokok.'}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              <span>Masuk ke Materi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Daftar Soal Diagnostik */}
      <div className="space-y-5">
        {DIAGNOSTIC_QUESTIONS.map((q, index) => {
          const userChoice = answers[q.id];
          const isCorrect = userChoice === q.correctIndex;

          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Soal {index + 1} · {q.topic}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Benar
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> Perlu Dicek
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-base font-semibold text-slate-900">{q.prompt}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = userChoice === optIdx;
                  const showCorrect = submitted && optIdx === q.correctIndex;
                  const showWrong = submitted && selected && optIdx !== q.correctIndex;

                  let btnClass =
                    'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800';
                  if (showCorrect) {
                    btnClass = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                  } else if (showWrong) {
                    btnClass = 'border-red-500 bg-red-50 text-red-900';
                  } else if (selected) {
                    btnClass = 'border-blue-600 bg-blue-50 text-blue-900 font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
                    >
                      <span className="font-mono text-xs mr-2 opacity-70">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="pt-3 border-t border-slate-100 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Pembahasan: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={answeredCount < totalCount}
            onClick={() => setSubmitted(true)}
            className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            {answeredCount < totalCount
              ? `Lengkapi Semua Soal (${answeredCount}/${totalCount})`
              : 'Cek Hasil Pemahaman Awal'}
          </button>
        </div>
      )}
    </div>
  );
};

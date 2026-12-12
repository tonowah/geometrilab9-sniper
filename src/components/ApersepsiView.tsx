import React, { useState } from 'react';
import { ArrowRight, HelpCircle, MessageSquarePlus, Send } from 'lucide-react';
import { APERSEPSI_PHENOMENA } from '../data/curriculumData';
import { ApersepsiQuestion, UserSession } from '../types';

interface ApersepsiViewProps {
  session: UserSession;
  onNext: () => void;
}

const STORAGE_KEY = 'geometrilab_apersepsi_questions_v1';

const INITIAL_QUESTIONS: ApersepsiQuestion[] = [
  {
    id: 'q-init-1',
    author: 'Rafa',
    kelas: '9B',
    text: 'Apakah kalau cerminnya dimiringkan, jarak bayangannya masih tetap sama dengan jarak benda asli?',
    createdAt: 'Hari ini',
  },
  {
    id: 'q-init-2',
    author: 'Salsa',
    kelas: '9D',
    text: 'Bagaimana caranya supaya bayangan rumah kertas bisa terbalik atas-bawah, bukan hanya membesar?',
    createdAt: 'Hari ini',
  },
];

export const ApersepsiView: React.FC<ApersepsiViewProps> = ({ session, onNext }) => {
  const [selectedPhenomenonId, setSelectedPhenomenonId] = useState<string>(APERSEPSI_PHENOMENA[0].id);
  const [questions, setQuestions] = useState<ApersepsiQuestion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return INITIAL_QUESTIONS;
  });
  const [newQuestion, setNewQuestion] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const activePhenomenon =
    APERSEPSI_PHENOMENA.find((p) => p.id === selectedPhenomenonId) || APERSEPSI_PHENOMENA[0];

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;

    const entry: ApersepsiQuestion = {
      id: `q-${Date.now()}`,
      author: session.nama,
      kelas: session.role === 'student' ? session.kelas : 'Guru',
      text: trimmed,
      createdAt: 'Baru saja',
    };

    const updated = [entry, ...questions];
    setQuestions(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setNewQuestion('');
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header Apersepsi */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-700 mb-2">
            Tahap 1 · Apersepsi & Pemantik Rasa Ingin Tahu
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
            Amati Fenomenanya, Temukan Pertanyaannya!
          </h1>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            Sebelum mengenal rumus apa pun, perhatikan tiga kejadian di sekitar kita berikut ini. Menurutmu, misteri matematika apa yang bekerja di baliknya?
          </p>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Lanjut ke Asesmen Awal</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Selector 3 Fenomena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Kiri: Pilihan Kartu Fenomena */}
        <div className="lg:col-span-5 space-y-3">
          {APERSEPSI_PHENOMENA.map((item) => {
            const isSelected = item.id === activePhenomenon.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedPhenomenonId(item.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-white border-blue-600 ring-1 ring-blue-600'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-xs text-slate-500">{item.contextLabel}</p>
                <h2 className="mt-1 text-base font-bold text-slate-900">{item.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{item.observationPrompt}</p>
              </button>
            );
          })}
        </div>

        {/* Kanan: Tampilan Fokus Fenomena Terpilih */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
            <img
              src={activePhenomenon.imageUrl}
              alt={activePhenomenon.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            <div>
              <p className="text-xs text-slate-500">{activePhenomenon.contextLabel}</p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">{activePhenomenon.title}</h3>
              <p className="mt-2 text-slate-700 text-sm sm:text-base leading-relaxed">
                {activePhenomenon.observationPrompt}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                <span>Pertanyaan Pemantik untuk Kamu Pikirkan:</span>
              </div>
              <ul className="space-y-2.5">
                {activePhenomenon.curiosityHooks.map((hook, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-200/70"
                  >
                    <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{hook}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Papan Tanya Rasa Ingin Tahu Siswa */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <MessageSquarePlus className="w-5 h-5 text-blue-700" />
            <h2 className="text-xl font-bold">Tulis Pertanyaan Penasaranmu</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tidak ada pertanyaan yang salah di tahap ini! Tulis hal yang paling membuatmu penasaran dari tiga gambar di atas untuk kita jawab bersama di tahap materi dan simulasi.
          </p>

          <form onSubmit={handleAddQuestion} className="space-y-3">
            <textarea
              rows={3}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Contoh: Kenapa saat benda diputar 90° koordinat x dan y bisa tertukar?"
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Pertanyaan</span>
              </button>
              {submittedNotice && (
                <span className="text-xs font-medium text-emerald-700">
                  Pertanyaan ditambahkan ke papan diskusi.
                </span>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">
            Daftar Pertanyaan Siswa ({questions.length})
          </h3>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-semibold text-slate-800">{q.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.kelas}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.createdAt}</span>
                </div>
                <p className="text-sm text-slate-800">{q.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

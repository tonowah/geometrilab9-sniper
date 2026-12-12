import React, { useState } from 'react';
import { ArrowRight, CheckSquare, Presentation, Users } from 'lucide-react';
import { GROUP_ASSIGNMENTS, MATERI_CHAPTERS } from '../data/curriculumData';
import { Interactive2DCanvas } from './Interactive2DCanvas';

interface MateriViewProps {
  onGoTo3D: () => void;
}

export const MateriView: React.FC<MateriViewProps> = ({ onGoTo3D }) => {
  const [activeChapterId, setActiveChapterId] = useState<(typeof MATERI_CHAPTERS)[number]['id']>('translasi');
  const [selectedGroupId, setSelectedGroupId] = useState<number>(1);
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  const activeChapter =
    MATERI_CHAPTERS.find((c) => c.id === activeChapterId) || MATERI_CHAPTERS[0];
  const activeGroup =
    GROUP_ASSIGNMENTS.find((g) => g.id === selectedGroupId) || GROUP_ASSIGNMENTS[0];

  const toggleTask = (key: string) => {
    setCheckedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Header Materi Pokok */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Tahap 3 · Materi Pokok & Tantangan 6 Kelompok
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Peta Konsep Transformasi Geometri
          </h1>
          <p className="mt-2 text-slate-600 text-sm sm:text-base max-w-2xl">
            Pelajari konsep, rumus pemetaan koordinat, uji langsung di Grafik Kartesius 2D, lalu selesaikan misi kelompokmu untuk dipresentasikan.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoTo3D}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Buka Simulasi 3D</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Sub-Bab Materi */}
      <div className="space-y-6">
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit">
          {MATERI_CHAPTERS.map((ch) => {
            const isActive = ch.id === activeChapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapterId(ch.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ch.title}
              </button>
            );
          })}
        </div>

        {/* Konten 2-Kolom: Penjelasan & Rumus (Kiri) + Grafik Interaktif 2D (Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">{activeChapter.title}</h2>
              <p className="text-sm font-medium text-blue-700">{activeChapter.subtitle}</p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeChapter.summary}
              </p>

              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Sifat Utama:</h3>
                <ul className="space-y-2">
                  {activeChapter.keyProperties.map((prop, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{prop}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Tabel Rumus */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                <h3 className="text-sm font-bold text-slate-900">Ringkasan Rumus Pemetaan Koordinat</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 px-4 font-semibold">Jenis / Kondisi</th>
                      <th className="py-3 px-4 font-semibold">Pemetaan Koordinat</th>
                      <th className="py-3 px-4 font-semibold">Contoh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeChapter.formulas.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 text-slate-800 font-medium">{row.caseLabel}</td>
                        <td className="py-3 px-4 font-mono text-xs sm:text-sm text-blue-800 font-semibold tabular-nums">
                          {row.mapping}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                          {row.example}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Contoh Soal Terbimbing */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Contoh Penyelesaian</h3>
              <p className="text-sm font-medium text-slate-800">{activeChapter.workedExample.question}</p>
              <ol className="space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                {activeChapter.workedExample.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              <div className="pt-2 border-t border-slate-100 text-sm font-semibold text-emerald-700">
                Kesimpulan: {activeChapter.workedExample.answer}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <Interactive2DCanvas mode={activeChapter.id} />
          </div>
        </div>
      </div>

      {/* Bagian Tugas 6 Kelompok dalam Bentuk Poin-Poin yang Dapat Dipilih */}
      <section className="pt-8 border-t border-slate-200 space-y-6">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold mb-1.5">
            <Users className="w-4 h-4" />
            <span>Proyek Kolaboratif Kelas 9</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Pilih Tugas Spesifik untuk 6 Kelompok (Presentasi Kelas)
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Klik salah satu poin kelompok di bawah ini untuk melihat tantangan spesifik, langkah penyelidikan yang dapat dicentang, dan poin wajib presentasi.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Daftar Poin Pilihan 6 Kelompok */}
          <div className="lg:col-span-5 space-y-2.5">
            {GROUP_ASSIGNMENTS.map((group) => {
              const isSelected = group.id === activeGroup.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md shrink-0 tabular-nums ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    0{group.id}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold">{group.groupName} · {group.missionTitle}</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      Fokus: {group.focusTopic}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Misi Kelompok Terpilih */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-medium text-blue-700">
                {activeGroup.groupName} · {activeGroup.focusTopic}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                {activeGroup.missionTitle}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                {activeGroup.challengeScenario}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <CheckSquare className="w-4 h-4 text-blue-700" />
                <span>Poin Tugas yang Harus Diselesaikan (Klik untuk menandai selesai):</span>
              </div>
              <div className="space-y-2">
                {activeGroup.tasks.map((task, idx) => {
                  const taskKey = `g-${activeGroup.id}-t-${idx}`;
                  const checked = !!checkedTasks[taskKey];
                  return (
                    <label
                      key={taskKey}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-emerald-50/70 border-emerald-200 text-slate-600'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTask(taskKey)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                      />
                      <span className={`text-sm ${checked ? 'line-through' : ''}`}>{task}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Presentation className="w-4 h-4 text-amber-600" />
                <span>Target Presentasi di Depan Kelas:</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                {activeGroup.presentationDeliverables.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

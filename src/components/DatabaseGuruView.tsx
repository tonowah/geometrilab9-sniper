import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Search,
  Settings,
  X,
} from 'lucide-react';
import {
  fetchSubmissionsFromGoogleSheet,
  getGasWebAppUrl,
  GOOGLE_APPS_SCRIPT_CODE,
  saveGasWebAppUrl,
} from '../config/sheetsConfig';
import { CLASSROOMS, StudentSubmission } from '../types';

export const DatabaseGuruView: React.FC = () => {
  const [subTab, setSubTab] = useState<'data' | 'setup'>('data');
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [dataSource, setDataSource] = useState<'google-sheet' | 'local'>('local');
  const [loading, setLoading] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentSubmission | null>(null);

  // Setup Google Apps Script URL state
  const [gasUrlInput, setGasUrlInput] = useState<string>(() => getGasWebAppUrl());
  const [urlSavedNotice, setUrlSavedNotice] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setStatusError(null);
    const res = await fetchSubmissionsFromGoogleSheet();
    setSubmissions(res.data);
    setDataSource(res.source);
    if (res.error) setStatusError(res.error);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((row) => {
      const matchClass = classFilter === 'ALL' || row.kelas === classFilter;
      const matchQuery =
        !q ||
        row.nama.toLowerCase().includes(q) ||
        String(row.noAbsen).toLowerCase().includes(q);
      return matchClass && matchQuery;
    });
  }, [submissions, classFilter, searchQuery]);

  const stats = useMemo(() => {
    if (filteredData.length === 0) {
      return { count: 0, avgScore: 0, maxScore: 0, avgUnderstanding: 0 };
    }
    const totalScore = filteredData.reduce((acc, s) => acc + s.skorAkhir, 0);
    const maxScore = Math.max(...filteredData.map((s) => s.skorAkhir));
    const totalUnd = filteredData.reduce((acc, s) => acc + s.pemahamanRataRata, 0);
    return {
      count: filteredData.length,
      avgScore: Number((totalScore / filteredData.length).toFixed(1)),
      maxScore,
      avgUnderstanding: Number((totalUnd / filteredData.length).toFixed(2)),
    };
  }, [filteredData]);

  const handleDownloadCsv = () => {
    const headers = [
      'Waktu Kirim',
      'Nama Siswa',
      'Kelas',
      'No Absen',
      'Nilai Akhir',
      'Jumlah Benar',
      'Total Soal',
      'Detail Jawaban',
      'Rata-rata Pemahaman (1-4)',
      'Perasaan Belajar',
      'Kesan Pembelajaran',
      'Motivasi & Rencana Belajar',
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val ?? '');
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const rows = filteredData.map((row) =>
      [
        row.timestamp,
        row.nama,
        row.kelas,
        row.noAbsen,
        row.skorAkhir,
        row.jumlahBenar,
        row.totalSoal,
        row.detailJawaban,
        row.pemahamanRataRata,
        row.perasaan,
        row.kesanPembelajaran,
        row.motivasiDanRencana,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const suffix = classFilter === 'ALL' ? 'Semua_Kelas' : `Kelas_${classFilter}`;
    link.setAttribute('download', `Nilai_Transformasi_Geometri_${suffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveGasUrl = (e: React.FormEvent) => {
    e.preventDefault();
    saveGasWebAppUrl(gasUrlInput);
    setUrlSavedNotice(true);
    window.setTimeout(() => setUrlSavedNotice(false), 3000);
    loadData();
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 mb-1.5">
            Panel Khusus Guru Matematika · Kelas 9A–9H
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Database Nilai & Refleksi Siswa
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sumber data aktif:{' '}
            <strong className="text-slate-900">
              {dataSource === 'google-sheet'
                ? 'Google Spreadsheet (Sinkronisasi Lintas Perangkat via doGet)'
                : 'Penyimpanan Lokal Sementara (Pasang URL Web App Google Sheet untuk sinkronisasi otomatis)'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setSubTab('data')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                subTab === 'data'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Rekap Nilai</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('setup')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                subTab === 'setup'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Script & Pengaturan Sheet</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'data' ? (
        <>
          {statusError && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              {statusError}
            </div>
          )}

          {/* Statistik Ringkas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Total Pengumpulan</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {stats.count} Siswa
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Rata-rata Nilai</p>
              <p className="mt-1 text-2xl font-bold text-blue-700 font-mono tabular-nums">
                {stats.avgScore}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Nilai Tertinggi</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700 font-mono tabular-nums">
                {stats.maxScore}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Rata-rata Pemahaman (1–4)</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                {stats.avgUnderstanding}
              </p>
            </div>
          </div>

          {/* Toolbar Filter & Download */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama / no. absen..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800"
              >
                <option value="ALL">Semua Kelas (9A–9H)</option>
                {CLASSROOMS.map((c) => (
                  <option key={c} value={c}>
                    Kelas {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Segarkan Data</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={filteredData.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Download Nilai (.CSV)</span>
              </button>
            </div>
          </div>

          {/* Tabel Rekap Siswa */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Mengambil data siswa...
              </div>
            ) : filteredData.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-base font-semibold text-slate-800">
                  Belum ada data siswa yang terkumpul
                </p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Data akan otomatis muncul di tabel ini setelah siswa mengirimkan Asesmen Akhir & Refleksi, atau setelah Anda menghubungkan URL Google Apps Script pada tab Pengaturan.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 px-4 font-semibold">No. Absen</th>
                      <th className="py-3 px-4 font-semibold">Nama Siswa</th>
                      <th className="py-3 px-4 font-semibold">Kelas</th>
                      <th className="py-3 px-4 font-semibold">Nilai Akhir</th>
                      <th className="py-3 px-4 font-semibold">Pemahaman</th>
                      <th className="py-3 px-4 font-semibold">Perasaan</th>
                      <th className="py-3 px-4 font-semibold">Waktu Kirim</th>
                      <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredData.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                          {row.noAbsen}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{row.nama}</td>
                        <td className="py-3 px-4 text-slate-700">{row.kelas}</td>
                        <td className="py-3 px-4 font-mono font-bold tabular-nums text-blue-700">
                          {row.skorAkhir}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            ({row.jumlahBenar}/{row.totalSoal})
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                          {row.pemahamanRataRata}/4
                        </td>
                        <td className="py-3 px-4 text-slate-700">{row.perasaan}</td>
                        <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                          {row.timestamp}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(row)}
                            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* TAB PENGATURAN & SCRIPT GOOGLE APPS SCRIPT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Hubungkan URL Web App Google Sheet
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Tempel URL Web App hasil deploy Google Apps Script (<code className="font-mono text-xs">.../exec</code>) agar data otomatis tersinkronisasi melalui <code className="font-mono text-xs">doPost</code> dan <code className="font-mono text-xs">doGet</code>.
              </p>
            </div>

            <form onSubmit={handleSaveGasUrl} className="space-y-3">
              <div>
                <label htmlFor="gas-url" className="block text-xs font-semibold text-slate-700 mb-1">
                  URL Web App Google Apps Script
                </label>
                <input
                  id="gas-url"
                  type="url"
                  value={gasUrlInput}
                  onChange={(e) => setGasUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Simpan & Muat Data
                </button>
                {urlSavedNotice && (
                  <span className="text-xs font-medium text-emerald-700">
                    URL tersimpan!
                  </span>
                )}
              </div>
            </form>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-800">
                Agar otomatis aktif di laptop / HP guru yang berbeda:
              </p>
              <p>
                Simpan URL tersebut secara permanen di variabel <code className="font-mono bg-slate-100 px-1 rounded">DEFAULT_GAS_WEB_APP_URL</code> pada file <code className="font-mono bg-slate-100 px-1 rounded">src/config/sheetsConfig.ts</code> atau di environment variable <code className="font-mono bg-slate-100 px-1 rounded">VITE_GAS_WEB_APP_URL</code> sebelum aplikasi dibagikan ke siswa.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Kode Google Apps Script (doPost & doGet)
                </h2>
                <p className="text-xs text-slate-500">
                  Salin ke Extensions &gt; Apps Script di Google Spreadsheet Anda, lalu Deploy sebagai Web App (Who has access: Anyone).
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedScript ? 'Tersalin' : 'Salin Script'}</span>
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-h-96 leading-relaxed">
              <code>{GOOGLE_APPS_SCRIPT_CODE}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Modal Detail Jawaban & Refleksi Siswa */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  Kelas {selectedStudent.kelas} · No. Absen {selectedStudent.noAbsen} · {selectedStudent.timestamp}
                </p>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  {selectedStudent.nama}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="Tutup detail"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Nilai Akhir</p>
                <p className="text-xl font-bold text-blue-700 font-mono tabular-nums">
                  {selectedStudent.skorAkhir}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Ketepatan</p>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {selectedStudent.jumlahBenar}/{selectedStudent.totalSoal}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs text-slate-500">Pemahaman Mandiri</p>
                <p className="text-xl font-bold text-emerald-700 font-mono tabular-nums">
                  {selectedStudent.pemahamanRataRata}/4
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">Rincian Jawaban Soal 1–10</h4>
              <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 leading-relaxed">
                {selectedStudent.detailJawaban}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">Refleksi Siswa</h4>
              <div className="text-sm space-y-2 text-slate-700">
                <p>
                  <strong className="text-slate-900">Perasaan: </strong>
                  {selectedStudent.perasaan}
                </p>
                <p>
                  <strong className="text-slate-900">Kesan & Kesulitan: </strong>
                  {selectedStudent.kesanPembelajaran}
                </p>
                <p>
                  <strong className="text-slate-900">Motivasi & Rencana Belajar: </strong>
                  {selectedStudent.motivasiDanRencana}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import { StudentSubmission } from '../types';

/**
 * TEMPELKAN URL WEB APP GOOGLE APPS SCRIPT ANDA DI SINI
 * agar otomatis aktif di seluruh laptop/perangkat guru & siswa secara permanen.
 * Contoh: 'https://script.google.com/macros/s/AKfycbx.../exec'
 */
export const DEFAULT_GAS_WEB_APP_URL = '';

const GAS_URL_STORAGE_KEY = 'geometrilab_gas_webapp_url_v1';
const LOCAL_SUBMISSIONS_KEY = 'geometrilab_local_submissions_v1';

export function getGasWebAppUrl(): string {
  const envUrl = import.meta.env.VITE_GAS_WEB_APP_URL as string | undefined;
  if (envUrl && envUrl.trim().startsWith('https://')) {
    return envUrl.trim();
  }
  const saved = localStorage.getItem(GAS_URL_STORAGE_KEY);
  if (saved && saved.trim().startsWith('https://')) {
    return saved.trim();
  }
  return DEFAULT_GAS_WEB_APP_URL;
}

export function saveGasWebAppUrl(url: string): void {
  const trimmed = url.trim();
  if (!trimmed) {
    localStorage.removeItem(GAS_URL_STORAGE_KEY);
  } else {
    localStorage.setItem(GAS_URL_STORAGE_KEY, trimmed);
  }
}

export function getLocalSubmissions(): StudentSubmission[] {
  try {
    const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalSubmission(submission: StudentSubmission): void {
  const existing = getLocalSubmissions();
  const filtered = existing.filter((item) => item.id !== submission.id);
  const updated = [submission, ...filtered];
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(updated));
}

export async function submitToGoogleSheet(
  submission: StudentSubmission
): Promise<{ ok: boolean; mode: 'google-sheet' | 'local-only'; message: string }> {
  // Selalu simpan cadangan lokal
  saveLocalSubmission({ ...submission, source: 'local' });

  const gasUrl = getGasWebAppUrl();
  if (!gasUrl) {
    return {
      ok: true,
      mode: 'local-only',
      message:
        'Jawaban dan refleksi tersimpan di perangkat ini. Untuk sinkronisasi lintas laptop/HP ke Google Spreadsheet, guru perlu memasang URL Google Apps Script pada menu Database Guru.',
    };
  }

  try {
    const payload = {
      action: 'submit',
      id: submission.id,
      timestamp: submission.timestamp,
      nama: submission.nama,
      kelas: submission.kelas,
      noAbsen: submission.noAbsen,
      skorAkhir: submission.skorAkhir,
      jumlahBenar: submission.jumlahBenar,
      totalSoal: submission.totalSoal,
      detailJawaban: submission.detailJawaban,
      pemahamanRataRata: submission.pemahamanRataRata,
      perasaan: submission.perasaan,
      kesanPembelajaran: submission.kesanPembelajaran,
      motivasiDanRencana: submission.motivasiDanRencana,
    };

    // Gunakan text/plain agar Google Apps Script tidak terhalang preflight CORS OPTIONS
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    if (result && result.status === 'success') {
      return {
        ok: true,
        mode: 'google-sheet',
        message: 'Berhasil! Nilai Asesmen Akhir dan Refleksi Anda telah terkirim ke Google Spreadsheet.',
      };
    }

    throw new Error(result?.message || 'Respons tidak dikenal dari Google Apps Script');
  } catch (err) {
    console.warn('Gagal mengirim ke Google Apps Script, tersimpan lokal:', err);
    return {
      ok: false,
      mode: 'local-only',
      message:
        'Koneksi ke Google Sheet gagal (pastikan akses Web App disetel ke "Anyone"). Data tetap aman tersimpan secara lokal.',
    };
  }
}

export async function fetchSubmissionsFromGoogleSheet(): Promise<{
  data: StudentSubmission[];
  source: 'google-sheet' | 'local';
  error?: string;
}> {
  const gasUrl = getGasWebAppUrl();
  const localData = getLocalSubmissions();

  if (!gasUrl) {
    return {
      data: localData,
      source: 'local',
    };
  }

  try {
    const separator = gasUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${gasUrl}${separator}action=getAll&t=${Date.now()}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = await response.json();
    const rows: unknown[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];

    const mapped: StudentSubmission[] = rows.map((row: any, idx: number) => ({
      id: String(row.id || `sheet-${idx}-${row.timestamp || ''}`),
      timestamp: String(row.timestamp || row.waktu || new Date().toISOString()),
      nama: String(row.nama || '-'),
      kelas: String(row.kelas || '-'),
      noAbsen: String(row.noAbsen || row.no_absen || '-'),
      skorAkhir: Number(row.skorAkhir ?? row.skor ?? 0),
      jumlahBenar: Number(row.jumlahBenar ?? row.benar ?? 0),
      totalSoal: Number(row.totalSoal ?? 10),
      detailJawaban: String(row.detailJawaban || row.detail_jawaban || '-'),
      pemahamanRataRata: Number(row.pemahamanRataRata ?? row.pemahaman ?? 0),
      perasaan: String(row.perasaan || '-'),
      kesanPembelajaran: String(row.kesanPembelajaran || row.kesan || '-'),
      motivasiDanRencana: String(row.motivasiDanRencana || row.motivasi || '-'),
      source: 'google-sheet',
    }));

    return {
      data: mapped,
      source: 'google-sheet',
    };
  } catch (err: any) {
    return {
      data: localData,
      source: 'local',
      error: `Gagal mengambil data dari Google Sheet (${err?.message || 'Network error'}). Menampilkan data cadangan lokal.`,
    };
  }
}

export const GOOGLE_APPS_SCRIPT_CODE = `// ============================================================================
// GOOGLE APPS SCRIPT UNTUK MPI TRANSFORMASI GEOMETRI (doPost + doGet)
// Tempelkan seluruh kode ini ke Extensions > Apps Script di Google Spreadsheet
// ============================================================================

const SHEET_NAME = 'Nilai_Transformasi_Geometri';

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  // Buat header otomatis jika baris pertama masih kosong
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'ID',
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
      'Motivasi & Rencana Belajar'
    ]);
    sheet.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#e2e8f0');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// 1. Menerima data Asesmen Akhir & Refleksi dari Siswa (POST)
function doPost(e) {
  try {
    const raw = e.postData ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const sheet = getOrCreateSheet();

    const waktu = data.timestamp || new Date().toISOString();
    sheet.appendRow([
      data.id || Utilities.getUuid(),
      waktu,
      data.nama || '',
      data.kelas || '',
      String(data.noAbsen || ''),
      Number(data.skorAkhir || 0),
      Number(data.jumlahBenar || 0),
      Number(data.totalSoal || 10),
      data.detailJawaban || '',
      Number(data.pemahamanRataRata || 0),
      data.perasaan || '',
      data.kesanPembelajaran || '',
      data.motivasiDanRencana || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: 'Data berhasil disimpan ke Google Sheet' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// 2. Mengirim seluruh data ke menu DATABASE GURU di laptop/gadget mana pun (GET)
function doGet(e) {
  try {
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();

    if (lastRow <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'success', data: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const values = sheet.getRange(2, 1, lastRow - 1, 13).getValues();
    const records = values
      .filter(function(row) { return row[2] !== ''; })
      .map(function(row) {
        return {
          id: String(row[0]),
          timestamp: String(row[1]),
          nama: String(row[2]),
          kelas: String(row[3]),
          noAbsen: String(row[4]),
          skorAkhir: Number(row[5]),
          jumlahBenar: Number(row[6]),
          totalSoal: Number(row[7]),
          detailJawaban: String(row[8]),
          pemahamanRataRata: Number(row[9]),
          perasaan: String(row[10]),
          kesanPembelajaran: String(row[11]),
          motivasiDanRencana: String(row[12])
        };
      })
      .reverse(); // Terbaru di paling atas

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', data: records }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString(), data: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

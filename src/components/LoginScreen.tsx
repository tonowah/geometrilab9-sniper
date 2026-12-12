import React, { useState } from 'react';
import { ArrowRight, Compass, Lock, User, Users } from 'lucide-react';
import { CLASSROOMS, ClassRoom, UserRole, UserSession } from '../types';

interface LoginScreenProps {
  onLogin: (session: UserSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole>('student');
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState<ClassRoom>('9A');
  const [noAbsen, setNoAbsen] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (role === 'student') {
      const cleanName = nama.trim();
      const cleanAbsen = noAbsen.trim();
      if (!cleanName) {
        setErrorMsg('Silakan masukkan nama lengkap kamu terlebih dahulu.');
        return;
      }
      if (!cleanAbsen || Number(cleanAbsen) <= 0) {
        setErrorMsg('Silakan masukkan nomor absen yang valid.');
        return;
      }
      onLogin({
        role: 'student',
        nama: cleanName,
        kelas,
        noAbsen: cleanAbsen,
      });
    } else {
      if (teacherPassword === '12345678') {
        onLogin({
          role: 'teacher',
          nama: 'Guru Matematika Kelas 9',
        });
      } else {
        setErrorMsg('Password tidak sesuai. Periksa kembali password Anda.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 math-grid-bg flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Panel Informasi Kiri */}
        <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-8 sm:p-10 flex flex-col justify-between border border-slate-800">
          <div>
            <div className="flex items-center gap-2.5 text-blue-400 text-sm font-medium tracking-wide">
              <Compass className="w-5 h-5" />
              <span>Matematika SMP Kelas 9</span>
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              GeometriLab 9: Eksplorasi Transformasi Geometri
            </h1>
            <p className="mt-4 text-slate-300 text-base leading-relaxed">
              Media pembelajaran interaktif untuk memahami Translasi, Refleksi, Rotasi, Dilatasi, dan Komposisi Transformasi melalui grafik Kartesius, simulasi ruang 3D, tantangan kelompok, serta asesmen digital.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-slate-400 text-xs">Alur Belajar</p>
              <p className="mt-1 font-semibold text-white">Apersepsi hingga Refleksi</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Laboratorium Visual</p>
              <p className="mt-1 font-semibold text-white">Grafik 2D & Simulasi 3D</p>
            </div>
          </div>
        </div>

        {/* Panel Form Login Kanan */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Masuk ke Media Pembelajaran</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Pilih peran pengguna sesuai akun Anda untuk memulai sesi.
            </p>
          </div>

          {/* Pemilih Peran */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                role === 'student'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Siswa</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('teacher');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                role === 'teacher'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Guru</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === 'student' ? (
              <>
                <div>
                  <label htmlFor="student-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Nadira Putri"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    autoComplete="name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="student-class" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Kelas
                    </label>
                    <select
                      id="student-class"
                      value={kelas}
                      onChange={(e) => setKelas(e.target.value as ClassRoom)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    >
                      {CLASSROOMS.map((room) => (
                        <option key={room} value={room}>
                          Kelas {room}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="student-absen" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Nomor Absen
                    </label>
                    <input
                      id="student-absen"
                      type="number"
                      min={1}
                      max={45}
                      value={noAbsen}
                      onChange={(e) => setNoAbsen(e.target.value)}
                      placeholder="1 - 40"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="teacher-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Password Guru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="teacher-password"
                    type="password"
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    placeholder="Masukkan password guru"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    autoComplete="current-password"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <span>{role === 'student' ? 'Mulai Belajar' : 'Masuk ke Ruang Guru'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

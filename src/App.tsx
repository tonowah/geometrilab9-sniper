import { useEffect, useState } from 'react';
import { ApersepsiView } from './components/ApersepsiView';
import { AsesmenAkhirRefleksiView } from './components/AsesmenAkhirRefleksiView';
import { AsesmenAwalView } from './components/AsesmenAwalView';
import { DatabaseGuruView } from './components/DatabaseGuruView';
import { KuisView } from './components/KuisView';
import { LoginScreen } from './components/LoginScreen';
import { MateriView } from './components/MateriView';
import { Simulasi3DView } from './components/Simulasi3DView';
import { TopBar } from './components/TopBar';
import { AppSection, UserSession } from './types';

const SESSION_STORAGE_KEY = 'geometrilab_session_v1';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as UserSession;
    } catch {
      // ignore storage error
    }
    return null;
  });

  const [activeSection, setActiveSection] = useState<AppSection>('apersepsi');

  // Pastikan siswa tidak pernah bisa membuka database-guru
  useEffect(() => {
    if (session?.role === 'student' && activeSection === 'database-guru') {
      setActiveSection('apersepsi');
    }
  }, [session, activeSection]);

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    setActiveSection(newSession.role === 'teacher' ? 'database-guru' : 'apersepsi');
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setActiveSection('apersepsi');
  };

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <TopBar
        session={session}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeSection === 'apersepsi' && (
          <ApersepsiView
            session={session}
            onNext={() => setActiveSection('asesmen-awal')}
          />
        )}
        {activeSection === 'asesmen-awal' && (
          <AsesmenAwalView onNext={() => setActiveSection('materi')} />
        )}
        {activeSection === 'materi' && (
          <MateriView onGoTo3D={() => setActiveSection('simulasi-3d')} />
        )}
        {activeSection === 'simulasi-3d' && (
          <Simulasi3DView onNext={() => setActiveSection('kuis')} />
        )}
        {activeSection === 'kuis' && (
          <KuisView onNext={() => setActiveSection('asesmen-akhir')} />
        )}
        {activeSection === 'asesmen-akhir' && (
          <AsesmenAkhirRefleksiView session={session} />
        )}
        {activeSection === 'database-guru' && session.role === 'teacher' && (
          <DatabaseGuruView />
        )}
      </main>
    </div>
  );
}

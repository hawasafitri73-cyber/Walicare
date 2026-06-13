/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Sidebar, SidebarTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { StudentManagerView } from './components/StudentManagerView';
import { RecordManagerView } from './components/RecordManagerView';
import { MeetingManagerView } from './components/MeetingManagerView';
import { ReportView } from './components/ReportView';
import { SettingsView } from './components/SettingsView';
import { ToastContainer, ToastType } from './components/Toast';
import { LoginScreen } from './components/LoginScreen';

import { Student, CatatanPerkembangan, Pertemuan, GeneralSettings, BackupData } from './types';
import { 
  INITIAL_STUDENTS, 
  INITIAL_CATATANS, 
  INITIAL_PERTEMUANS, 
  INITIAL_SETTINGS 
} from './initialData';
import { getInitialStudentsForClass } from './initialStudentsData';

export default function App() {
  // --- Active Teacher Session State ---
  const [activeTeacher, setActiveTeacher] = useState<{ namaGuru: string, nipGuru: string, kelasBinaan: string } | null>(() => {
    const saved = localStorage.getItem('walicare_active_teacher');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // --- Dynamic state load helper derived from current session ---
  const [students, setStudents] = useState<Student[]>(() => {
    const savedTeacherRaw = localStorage.getItem('walicare_active_teacher');
    let teacher = null;
    if (savedTeacherRaw) {
      try { teacher = JSON.parse(savedTeacherRaw); } catch (e) {}
    }

    if (teacher) {
      const hash = `${teacher.namaGuru.toUpperCase().trim()}_${(teacher.nipGuru || 'NO_NIP').trim()}`;
      const saved = localStorage.getItem(`walicare_students_${hash}`);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      } else {
        // Return correct pre-populated school files roster for their class
        return getInitialStudentsForClass(teacher.kelasBinaan);
      }
    }

    return [];
  });

  const [catatans, setCatatans] = useState<CatatanPerkembangan[]>(() => {
    const savedTeacherRaw = localStorage.getItem('walicare_active_teacher');
    let teacher = null;
    if (savedTeacherRaw) {
      try { teacher = JSON.parse(savedTeacherRaw); } catch (e) {}
    }

    if (teacher) {
      const hash = `${teacher.namaGuru.toUpperCase().trim()}_${(teacher.nipGuru || 'NO_NIP').trim()}`;
      const saved = localStorage.getItem(`walicare_catatans_${hash}`);
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }

    return [];
  });

  const [pertemuans, setPertemuans] = useState<Pertemuan[]>(() => {
    const savedTeacherRaw = localStorage.getItem('walicare_active_teacher');
    let teacher = null;
    if (savedTeacherRaw) {
      try { teacher = JSON.parse(savedTeacherRaw); } catch (e) {}
    }

    if (teacher) {
      const hash = `${teacher.namaGuru.toUpperCase().trim()}_${(teacher.nipGuru || 'NO_NIP').trim()}`;
      const saved = localStorage.getItem(`walicare_pertemuans_${hash}`);
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
    }

    return [];
  });

  const [settings, setSettings] = useState<GeneralSettings>(() => {
    const savedTeacherRaw = localStorage.getItem('walicare_active_teacher');
    let teacher = null;
    if (savedTeacherRaw) {
      try { teacher = JSON.parse(savedTeacherRaw); } catch (e) {}
    }

    if (teacher) {
      const hash = `${teacher.namaGuru.toUpperCase().trim()}_${(teacher.nipGuru || 'NO_NIP').trim()}`;
      const saved = localStorage.getItem(`walicare_settings_${hash}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (!parsed.namaSekolah || parsed.namaSekolah === 'SMA Negeri 03 Bombana' || parsed.namaSekolah === 'SMA Negeri ITB' || parsed.namaSekolah === 'SMAN 3 Bombana') {
            parsed.namaSekolah = 'SMA NEGERI 03 BOMBANA';
          }
          parsed.namaGuru = teacher.namaGuru;
          parsed.nipGuru = teacher.nipGuru !== '-' ? teacher.nipGuru : '';
          return parsed;
        } catch (e) {}
      }
    }

    // Fallback: migrate from old keys
    const saved = localStorage.getItem('guru_wali_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.namaSekolah || parsed.namaSekolah === 'SMA Negeri 03 Bombana' || parsed.namaSekolah === 'SMA Negeri ITB' || parsed.namaSekolah === 'SMAN 3 Bombana') {
          parsed.namaSekolah = 'SMA NEGERI 03 BOMBANA';
        }
        if (teacher) {
          parsed.namaGuru = teacher.namaGuru;
          parsed.nipGuru = teacher.nipGuru !== '-' ? teacher.nipGuru : '';
        }
        return parsed;
      } catch (e) {}
    }

    // Default template with current teacher details pre-loaded
    return {
      ...INITIAL_SETTINGS,
      namaSekolah: 'SMA NEGERI 03 BOMBANA',
      namaGuru: teacher ? teacher.namaGuru : '',
      nipGuru: teacher ? (teacher.nipGuru !== '-' ? teacher.nipGuru : '') : '',
      temuanUmum: `Secara keseluruhan, perkembangan siswa di Rombel ${teacher ? teacher.kelasBinaan : 'Kelas 22'} menunjukkan solidaritas tinggi dan kepatuhan karakter yang luar biasa. Seluruh 14 murid memiliki partisipasi bimbingan mandiri yang membanggakan.`,
      rekomendasi: '1. Mempertahankan kebiasaan baik penugasan kelompok belajar berbasis solidaritas SMANITB.\n2. Mengadakan monitoring emosional mingguan menjelang evaluasi akhir semester.\n3. Memberikan penghargaan kecil (Apresiasi Roster) bagi kelompok terdisiplin.'
    };
  });

  // --- Dark Mode State ---
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('guru_wali_dark_mode');
    if (saved === null) return false;
    try {
      const parsed = JSON.parse(saved);
      if (parsed === true) {
        localStorage.setItem('guru_wali_dark_mode', 'false');
        return false;
      }
      return parsed;
    } catch (e) {
      return false;
    }
  });

  // --- Sidebar Menu and Navigation ---
  const [currentTab, setCurrentTab] = useState<SidebarTab>('dashboard');
  const [preselectedStudentId, setPreselectedStudentId] = useState<string | undefined>(undefined);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-06'); // Target month YYYY-MM
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile Drawer control

  // --- Toasts system ---
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now().toString() + '-' + Math.random().toString().slice(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // --- Sync database values to LocalStorage ---
  useEffect(() => {
    if (activeTeacher) {
      const hash = `${activeTeacher.namaGuru.toUpperCase().trim()}_${(activeTeacher.nipGuru || 'NO_NIP').trim()}`;
      localStorage.setItem(`walicare_students_${hash}`, JSON.stringify(students));
    }
  }, [students, activeTeacher]);

  useEffect(() => {
    if (activeTeacher) {
      const hash = `${activeTeacher.namaGuru.toUpperCase().trim()}_${(activeTeacher.nipGuru || 'NO_NIP').trim()}`;
      localStorage.setItem(`walicare_catatans_${hash}`, JSON.stringify(catatans));
    }
  }, [catatans, activeTeacher]);

  useEffect(() => {
    if (activeTeacher) {
      const hash = `${activeTeacher.namaGuru.toUpperCase().trim()}_${(activeTeacher.nipGuru || 'NO_NIP').trim()}`;
      localStorage.setItem(`walicare_pertemuans_${hash}`, JSON.stringify(pertemuans));
    }
  }, [pertemuans, activeTeacher]);

  useEffect(() => {
    if (activeTeacher) {
      const hash = `${activeTeacher.namaGuru.toUpperCase().trim()}_${(activeTeacher.nipGuru || 'NO_NIP').trim()}`;
      localStorage.setItem(`walicare_settings_${hash}`, JSON.stringify(settings));
    }
  }, [settings, activeTeacher]);

  // Apply dark mode class list to html viewport element
  useEffect(() => {
    localStorage.setItem('guru_wali_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // --- Automated backup utility before major operations ---
  const performAutoBackup = useCallback(() => {
    const archive: BackupData = {
      students,
      catatans,
      pertemuans,
      settings,
      version: '1.1.0'
    };
    localStorage.setItem('guru_wali_AUTO_BACKUP', JSON.stringify(archive));
  }, [students, catatans, pertemuans, settings]);

  // --- CRUD Operation Callbacks ---
  const handleAddStudent = useCallback((newStudent: Student) => {
    setStudents(prev => [...prev, newStudent]);
  }, []);

  const handleUpdateStudent = useCallback((updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  }, []);

  const handleDeleteStudent = useCallback((id: string) => {
    performAutoBackup(); // Save restore point before deletions
    
    // Delete student and cascade details
    setStudents(prev => prev.filter(s => s.id !== id));
    setCatatans(prev => prev.filter(c => c.studentId !== id));
    setPertemuans(prev => prev.filter(p => p.studentId !== id));

    addToast('Data siswa beserta catatan terkait berhasil dihapus. Backup otomatis disimpan!', 'info');
  }, [performAutoBackup, addToast]);

  const handleImportStudents = useCallback((imported: Student[]) => {
    performAutoBackup();
    
    // Merge or overlap duplicates matching on NIS
    setStudents(prev => {
      const merged = [...prev];
      imported.forEach(imp => {
        const dupIdx = merged.findIndex(s => s.nis === imp.nis);
        if (dupIdx >= 0) {
          merged[dupIdx] = { ...merged[dupIdx], ...imp, id: merged[dupIdx].id }; // merge details, maintain main state ID
        } else {
          merged.push(imp);
        }
      });
      return merged;
    });
  }, [performAutoBackup]);

  const handleAddCatatan = useCallback((newCatatan: CatatanPerkembangan) => {
    setCatatans(prev => [...prev, newCatatan]);
  }, []);

  const handleUpdateCatatan = useCallback((updated: CatatanPerkembangan) => {
    setCatatans(prev => prev.map(c => c.id === updated.id ? updated : c));
  }, []);

  const handleDeleteCatatan = useCallback((id: string) => {
    setCatatans(prev => prev.filter(c => c.id !== id));
  }, []);

  const handleAddPertemuan = useCallback((newP: Pertemuan) => {
    setPertemuans(prev => [...prev, newP]);
  }, []);

  const handleDeletePertemuan = useCallback((id: string) => {
    setPertemuans(prev => prev.filter(p => p.id !== id));
  }, []);

  const handleUpdateSettings = useCallback((updatedSettings: GeneralSettings) => {
    setSettings(updatedSettings);
  }, []);

  const handleRestoreBackup = useCallback((data: BackupData) => {
    performAutoBackup(); // Keep restore point of current values before overwrites
    setStudents(data.students || []);
    setCatatans(data.catatans || []);
    setPertemuans(data.pertemuans || []);
    setSettings(data.settings || INITIAL_SETTINGS);
  }, [performAutoBackup]);

  // Reset entire database to blank canvas
  const handleResetData = useCallback(() => {
    performAutoBackup(); // Protect database via auto-backup archive
    setStudents([]);
    setCatatans([]);
    setPertemuans([]);
    setSettings({
      namaSekolah: '',
      tahunAjaran: '2025/2026',
      jenjang: 'SMA',
      namaGuru: '',
      nipGuru: '',
      fotoGuru: '',
      tandaTangan: '',
      temuanUmum: '',
      rekomendasi: ''
    });
    setCurrentTab('dashboard');
  }, [performAutoBackup]);

  const triggerAutoSeed = useCallback(() => {
    setStudents(INITIAL_STUDENTS);
    setCatatans(INITIAL_CATATANS);
    setPertemuans(INITIAL_PERTEMUANS);
    setSettings(INITIAL_SETTINGS);
    setCurrentTab('dashboard');
    addToast('Sistem berhasil direseed ke contoh data SOP!', 'success');
  }, [addToast]);

  const handleLogin = useCallback((namaGuru: string, nipGuru: string, kelasBinaan: string) => {
    const teacher = { 
      namaGuru: namaGuru.trim(), 
      nipGuru: (nipGuru.trim() && nipGuru.trim() !== '-') ? nipGuru.trim() : '', 
      kelasBinaan: kelasBinaan.trim() 
    };
    
    localStorage.setItem('walicare_active_teacher', JSON.stringify(teacher));
    setActiveTeacher(teacher);

    const hash = `${teacher.namaGuru.toUpperCase().trim()}_${(teacher.nipGuru || 'NO_NIP').trim()}`;
    const keyStudents = `walicare_students_${hash}`;
    const keyCatatans = `walicare_catatans_${hash}`;
    const keyPertemuans = `walicare_pertemuans_${hash}`;
    const keySettings = `walicare_settings_${hash}`;

    let loadedStudents: Student[] = [];
    let loadedCatatans: CatatanPerkembangan[] = [];
    let loadedPertemuans: Pertemuan[] = [];
    let loadedSettings: GeneralSettings | null = null;

    // 1. Try to load teacher-specific data
    const savedStudents = localStorage.getItem(keyStudents);
    const savedCatatans = localStorage.getItem(keyCatatans);
    const savedPertemuans = localStorage.getItem(keyPertemuans);
    const savedSettings = localStorage.getItem(keySettings);

    let hasSavedStudents = false;
    if (savedStudents) {
      try { 
        loadedStudents = JSON.parse(savedStudents); 
        hasSavedStudents = true;
      } catch (e) {}
    }
    if (!hasSavedStudents) {
      // Pre-populate with the exact class roster database matching the school files
      loadedStudents = getInitialStudentsForClass(teacher.kelasBinaan);
    }

    if (savedCatatans) {
      try { loadedCatatans = JSON.parse(savedCatatans); } catch (e) {}
    }
    if (savedPertemuans) {
      try { loadedPertemuans = JSON.parse(savedPertemuans); } catch (e) {}
    }
    if (savedSettings) {
      try { loadedSettings = JSON.parse(savedSettings); } catch (e) {}
    }

    // 2. Setup defaults if still empty (Do not pre-populate student names on first login)
    if (!loadedSettings) {
      loadedSettings = {
        ...INITIAL_SETTINGS,
        namaSekolah: 'SMA NEGERI 03 BOMBANA',
        namaGuru: teacher.namaGuru,
        nipGuru: teacher.nipGuru,
        temuanUmum: `Secara keseluruhan, perkembangan siswa di Rombel ${teacher.kelasBinaan} menunjukkan solidaritas tinggi dan kepatuhan karakter yang luar biasa.`,
        rekomendasi: '1. Mempertahankan kebiasaan baik penugasan kelompok belajar berbasis solidaritas.\n2. Mengadakan monitoring emosional mingguan menjelang evaluasi akhir semester.\n3. Memberikan penghargaan kecil.'
      };
    } else {
      loadedSettings = {
        ...loadedSettings,
        namaSekolah: (!loadedSettings.namaSekolah || loadedSettings.namaSekolah === 'SMA Negeri 03 Bombana' || loadedSettings.namaSekolah === 'SMA Negeri ITB' || loadedSettings.namaSekolah === 'SMAN 3 Bombana') ? 'SMA NEGERI 03 BOMBANA' : loadedSettings.namaSekolah,
        namaGuru: teacher.namaGuru,
        nipGuru: teacher.nipGuru
      };
    }

    setStudents(loadedStudents);
    setCatatans(loadedCatatans);
    setPertemuans(loadedPertemuans);
    setSettings(loadedSettings);
    setCurrentTab('dashboard');

    addToast(`Sesi guru ${teacher.namaGuru} berhasil dimuat!`, 'success');
  }, [addToast]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('walicare_active_teacher');
    setActiveTeacher(null);
    setCurrentTab('dashboard');
    addToast('Sesi guru berhasil ditutup.', 'info');
  }, [addToast]);

  // --- Sidebar Inter-tab Navigation Orchestrator ---
  const handleNavigateToTab = useCallback((tab: SidebarTab, studentIdFilter?: string) => {
    if (studentIdFilter) {
      setPreselectedStudentId(studentIdFilter);
    } else {
      setPreselectedStudentId(undefined);
    }
    setCurrentTab(tab);
  }, []);

  // --- Tab View Allocations ---
  const activeViewContent = useMemo(() => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView
            students={students}
            catatans={catatans}
            pertemuans={pertemuans}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
            onNavigateToTab={handleNavigateToTab}
          />
        );
      case 'students':
        return (
          <StudentManagerView
            students={students}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onImportStudents={handleImportStudents}
            onAddToast={addToast}
          />
        );
      case 'records':
        return (
          <RecordManagerView
            students={students}
            catatans={catatans}
            preselectedStudentId={preselectedStudentId}
            onAddCatatan={handleAddCatatan}
            onUpdateCatatan={handleUpdateCatatan}
            onDeleteCatatan={handleDeleteCatatan}
            onAddToast={addToast}
          />
        );
      case 'meetings':
        return (
          <MeetingManagerView
            students={students}
            pertemuans={pertemuans}
            selectedMonth={selectedMonth}
            onAddPertemuan={handleAddPertemuan}
            onDeletePertemuan={handleDeletePertemuan}
            onAddToast={addToast}
          />
        );
      case 'report':
        return (
          <ReportView
            students={students}
            catatans={catatans}
            pertemuans={pertemuans}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onAddToast={addToast}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onRestoreBackup={handleRestoreBackup}
            onResetData={handleResetData}
            onAddToast={addToast}
            studentsCount={students.length}
            catatansCount={catatans.length}
            pertemuansCount={pertemuans.length}
            triggerAutoSeed={triggerAutoSeed}
          />
        );
      default:
        return <div>Halaman tidak ditemukan</div>;
    }
  }, [
    currentTab,
    students,
    catatans,
    pertemuans,
    settings,
    selectedMonth,
    preselectedStudentId,
    handleAddStudent,
    handleUpdateStudent,
    handleDeleteStudent,
    handleImportStudents,
    handleAddCatatan,
    handleUpdateCatatan,
    handleDeleteCatatan,
    handleAddPertemuan,
    handleDeletePertemuan,
    handleUpdateSettings,
    handleRestoreBackup,
    handleResetData,
    triggerAutoSeed,
    addToast,
    handleNavigateToTab
  ]);

  if (!activeTeacher) {
    return (
      <div className="transition-all duration-300">
        <LoginScreen onLogin={handleLogin} />
        {/* Floating System-wide Notification Layer */}
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#F7CAC9]/30 via-slate-50/70 to-[#92A8D1]/30 dark:from-[#2e1d20] dark:via-slate-950 dark:to-[#1a2336] text-slate-900 dark:text-slate-100 font-sans antialiased relative transition-colors duration-350">
      
      {/* Decorative Fluid Ambient Glow Orbs for modern Glassmorphic theme */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none animate-pulse-slow no-print" />
      <div className="absolute bottom-10 right-15 w-80 h-80 rounded-full bg-secondary/10 blur-[130px] pointer-events-none animate-pulse-slow no-print" />
      <div className="absolute top-1/2 left-1/3 w-72 h-72 rounded-full bg-accent/8 blur-[100px] pointer-events-none animate-pulse-slow no-print" />

      {/* Main Structural Framework Layout */}
      <div className="flex flex-col lg:flex-row min-h-screen relative z-10">
        
        {/* Responsive Sidebar component */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          schoolName={settings.namaSekolah}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          teacherName={activeTeacher?.namaGuru}
          teacherNip={activeTeacher?.nipGuru}
          onLogout={handleLogout}
        />

        {/* Dynamic Main Workspace Container */}
        <main className="flex-1 p-4 lg:p-8 pt-20 lg:pt-8 lg:ml-76 min-w-0 transition-all duration-300">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Active view component loaded from routing */}
            {activeViewContent}

          </div>
        </main>

      </div>

      {/* Floating System-wide Notification Layer */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

    </div>
  );
}

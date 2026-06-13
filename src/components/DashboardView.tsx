/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  Users, 
  CalendarRange, 
  CheckSquare, 
  AlertCircle,
  TrendingUp,
  UserPlus,
  BookOpen,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import { Student, CatatanPerkembangan, Pertemuan } from '../types';
import { MonthlyBarChart } from './SVGCharts';
import { StudentAvatar } from './StudentAvatar';

interface DashboardViewProps {
  students: Student[];
  catatans: CatatanPerkembangan[];
  pertemuans: Pertemuan[];
  selectedMonth: string; // "YYYY-MM"
  setSelectedMonth: (month: string) => void;
  onNavigateToTab: (tab: 'dashboard' | 'students' | 'records' | 'meetings' | 'report' | 'settings', studentIdFilter?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  catatans,
  pertemuans,
  selectedMonth,
  setSelectedMonth,
  onNavigateToTab
}) => {

  // Current Month name mapping in Indonesian
  const monthNamesID = useMemo(() => ({
    '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
    '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
    '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
  }), []);

  // Compute stat card metrics
  const totalStudents = students.length;

  const totalMeetingsThisMonth = useMemo(() => {
    return pertemuans.filter(p => p.tanggal.startsWith(selectedMonth)).length;
  }, [pertemuans, selectedMonth]);

  // Percentage of students with records entered for chosen month
  const recordCompletenessPercent = useMemo(() => {
    if (totalStudents === 0) return 0;
    const recordedIds = new Set(
      catatans.filter(c => c.bulan === selectedMonth).map(c => c.studentId)
    );
    return Math.round((recordedIds.size / totalStudents) * 100);
  }, [students, catatans, selectedMonth, totalStudents]);

  const studentsWithSpecialNotesCount = useMemo(() => {
    return students.filter(s => s.catatanKhusus && s.catatanKhusus.trim() !== '').length;
  }, [students]);

  // Compute chart monthly trend dynamically for last 5-6 months
  const monthlyMeetingTrendData = useMemo(() => {
    const trend: { [key: string]: number } = {};
    const monthsToShow = 5;

    // We generate the last few months ending with the selectedMonth
    const [yearStr, monthStr] = selectedMonth.split('-');
    const year = parseInt(yearStr);
    const month = parseInt(monthStr);

    for (let i = monthsToShow - 1; i >= 0; i--) {
      let dMonth = month - i;
      let dYear = year;
      if (dMonth <= 0) {
        dMonth += 12;
        dYear -= 1;
      }
      const padMonth = String(dMonth).padStart(2, '0');
      const monthID = `${dYear}-${padMonth}`;
      const name = `${monthNamesID[padMonth as keyof typeof monthNamesID]} ${String(dYear).slice(-2)}`;
      trend[monthID] = 0;
      
      // Keep track of chronological order
      pertemuans.forEach(p => {
        if (p.tanggal.startsWith(monthID)) {
          trend[monthID]++;
        }
      });
    }

    return Object.entries(trend).map(([mID, count]) => {
      const parts = mID.split('-');
      const pMonth = parts[1];
      const pYear = parts[0].slice(-2);
      const shortName = `${monthNamesID[pMonth as keyof typeof monthNamesID].slice(0, 3)} '${pYear}`;
      return {
        monthName: shortName,
        count
      };
    });
  }, [pertemuans, selectedMonth, monthNamesID]);

  // Top 5 newest students
  const newestStudents = useMemo(() => {
    return [...students].slice(-5).reverse();
  }, [students]);

  // Students who lack monthly records for chosen month
  const studentsWithoutNotes = useMemo(() => {
    const recordedIds = new Set(
      catatans.filter(c => c.bulan === selectedMonth).map(c => c.studentId)
    );
    return students.filter(s => !recordedIds.has(s.id));
  }, [students, catatans, selectedMonth]);

  return (
    <div className="space-y-6">
      {/* Welcome banner segment with Glassmorphism */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/15 border border-white/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-black text-2xl md:text-3xl text-slate-800 dark:text-white leading-tight">
            Selamat Datang di Portal WaliCare
          </h2>
          <p className="text-sm text-slate-605 dark:text-slate-350 max-w-xl mt-1 font-medium">
            Kelola data bimbingan kelas, rekap pendampingan karakter, dan progres akademik siswa dengan platform cerdas berstandar SOP Wali Kelas SMANITB.
          </p>
        </div>
        
        {/* Month Picker dropdown directly visible in banner */}
        <div className="flex flex-col gap-1.5 bg-white/40 dark:bg-slate-900/40 border border-slate-300/30 p-3 rounded-xl">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Bulan Analisis Aktif
          </label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-sm font-bold bg-transparent border-none outline-none text-primary dark:text-accent font-mono cursor-pointer"
          />
        </div>
      </div>

      {/* Grid statistics metrics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="p-5 rounded-2xl bg-white/20 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 flex items-center gap-4 hover:scale-[1.01] transition-transform shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary dark:text-accent flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Total Siswa Bina</span>
            <span className="text-2xl font-bold font-mono text-slate-800 dark:text-white block">{totalStudents}</span>
          </div>
        </div>

        {/* Meetings this month */}
        <div className="p-5 rounded-2xl bg-white/20 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 flex items-center gap-4 hover:scale-[1.01] transition-transform shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center">
            <CalendarRange className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Pertemuan Bulan Ini</span>
            <span className="text-2xl font-bold font-mono text-slate-800 dark:text-white block">{totalMeetingsThisMonth}</span>
          </div>
        </div>

        {/* Records completeness index */}
        <div className="p-5 rounded-2xl bg-white/20 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 flex items-center gap-4 hover:scale-[1.01] transition-transform shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Kelengkapan Catatan</span>
            <span className="text-2xl font-bold font-mono text-slate-800 dark:text-white block">
              {recordCompletenessPercent}%
            </span>
          </div>
        </div>

        {/* Special student tracking */}
        <div className="p-5 rounded-2xl bg-white/20 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 flex items-center gap-4 hover:scale-[1.01] transition-transform shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">Siswa Catatan Khusus</span>
            <span className="text-2xl font-bold font-mono text-slate-800 dark:text-white block">{studentsWithSpecialNotesCount}</span>
          </div>
        </div>
      </div>

      {/* Main dashboard visual panels splitting Trend and alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Trends and recent changes */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Trend chart panel */}
          <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Statistik Keaktifan Pendampingan
                </h3>
                <p className="text-xs text-slate-400">Total pertemuan konseling per bulan bimbingan.</p>
              </div>
            </div>
            
            <div className="pt-2">
              <MonthlyBarChart data={monthlyMeetingTrendData} />
            </div>
          </div>

          {/* Newest students listing */}
          <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-secondary" /> Murid Terbaru Ditambahkan
                </h3>
                <p className="text-xs text-slate-400">5 murid terkini yang didaftarkan ke sistem jajaran kelas.</p>
              </div>
              <button 
                onClick={() => onNavigateToTab('students')}
                className="text-xs font-bold text-primary dark:text-accent hover:underline flex items-center gap-1 cursor-pointer"
              >
                Semua Murid <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {newestStudents.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">Belum ada data siswa.</div>
              ) : (
                newestStudents.map(student => (
                  <div key={student.id} className="py-3 flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <StudentAvatar nama={student.nama} gender={student.gender} foto={student.foto} size="sm" />
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary dark:group-hover:text-accent transition-colors">
                          {student.nama}
                        </h4>
                        <p className="text-xs text-slate-400 font-mono">
                          NIS {student.nis} • Kelas {student.kelas}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => onNavigateToTab('records', student.id)}
                      className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      title="Tulis Catatan Perkembangan"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Notes</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: High impact notifications for Homeroom completeness checklist */}
        <div className="lg:col-span-5">
          <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 shadow-sm space-y-4 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-orange-500" /> Checklist Laporan Bulanan
                </h3>
                <p className="text-xs text-slate-400">
                  Siswa yang <strong>belum memiliki catatan</strong> bulan {monthNamesID[selectedMonth.split('-')[1] as keyof typeof monthNamesID] || ''} ini.
                </p>
              </div>

              {/* Warnings List scrollable */}
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {totalStudents === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center p-4 rounded-xl border border-orange-500/20 bg-orange-500/5 text-orange-500 text-xs font-semibold gap-2">
                    <Users className="w-8 h-8 text-orange-400" />
                    <span>Belum ada data siswa. Silakan klik tab "Siswa" untuk mendaftarkan murid Anda.</span>
                  </div>
                ) : studentsWithoutNotes.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-semibold gap-2">
                    <CheckSquare className="w-8 h-8 text-emerald-400" />
                    <span>Sempurna! Semua siswa bina memiliki catatan komprehensif bulan ini.</span>
                  </div>
                ) : (
                  studentsWithoutNotes.map(student => (
                    <div 
                      key={student.id} 
                      className="p-3 rounded-xl border border-rose-500/15 bg-rose-500/5 dark:bg-rose-500/10 flex items-center justify-between hover:bg-rose-500/10 transition-colors animate-fade-in"
                    >
                      <div className="flex items-center gap-3">
                        <StudentAvatar nama={student.nama} gender={student.gender} foto={student.foto} size="sm" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {student.nama}
                          </h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                            NIS {student.nis} • {student.kelas}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => onNavigateToTab('records', student.id)}
                        className="p-1.5 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        Tulis <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Total summary info */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/5 text-xs text-center font-semibold text-slate-550 dark:text-slate-400">
              {totalStudents - studentsWithoutNotes.length} dari {totalStudents} Siswa Terpenuhi Laporannya
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

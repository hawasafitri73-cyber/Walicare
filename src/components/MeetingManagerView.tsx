/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Calendar, 
  Filter, 
  User, 
  Sparkles, 
  X, 
  Trash2, 
  AlertTriangle, 
  CheckCircle, 
  Megaphone,
  BookOpen
} from 'lucide-react';
import { Student, Pertemuan } from '../types';
import { StudentAvatar } from './StudentAvatar';

interface MeetingManagerViewProps {
  students: Student[];
  pertemuans: Pertemuan[];
  selectedMonth: string; // YYYY-MM
  onAddPertemuan: (pertemuan: Pertemuan) => void;
  onDeletePertemuan: (id: string) => void;
  onAddToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const MeetingManagerView: React.FC<MeetingManagerViewProps> = ({
  students,
  pertemuans,
  selectedMonth,
  onAddPertemuan,
  onDeletePertemuan,
  onAddToast
}) => {
  const [filterStudentId, setFilterStudentId] = useState('');
  const [localMonth, setLocalMonth] = useState(selectedMonth);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form States for creates
  const [formStudentId, setFormStudentId] = useState('');
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [formTopik, setFormTopik] = useState('');
  const [formTindakLanjut, setFormTindakLanjut] = useState('');

  // Count meetings per student for current selected month to highlight "< 2x" rule
  const meetingCountMap = useMemo(() => {
    const counts: { [studentId: string]: number } = {};
    
    // Seed counts
    students.forEach(s => {
      counts[s.id] = 0;
    });

    // Count meetings in active localMonth
    pertemuans.forEach(p => {
      if (p.tanggal.startsWith(localMonth)) {
        counts[p.studentId] = (counts[p.studentId] || 0) + 1;
      }
    });

    return counts;
  }, [students, pertemuans, localMonth]);

  // Filter & Sort actual meeting list
  const filteredMeetings = useMemo(() => {
    let result = [...pertemuans];

    // Filter by Month
    if (localMonth) {
      result = result.filter(p => p.tanggal.startsWith(localMonth));
    }

    // Filter by Selected Student
    if (filterStudentId) {
      result = result.filter(p => p.studentId === filterStudentId);
    }

    // Sort newest date first
    result.sort((a, b) => b.tanggal.localeCompare(a.tanggal));

    return result;
  }, [pertemuans, localMonth, filterStudentId]);

  // Form submit callback
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStudentId) {
      onAddToast('Silakan pilih murid terlebih dahulu', 'error');
      return;
    }
    if (!formTanggal) {
      onAddToast('Tanggal pertemuan wajib ditetapkan', 'error');
      return;
    }
    if (!formTopik.trim()) {
      onAddToast('Topik pertemuan wajib diisi', 'error');
      return;
    }

    const payload: Pertemuan = {
      id: 'p-' + Date.now(),
      studentId: formStudentId,
      tanggal: formTanggal,
      topik: formTopik.trim(),
      tindakLanjut: formTindakLanjut.trim() || 'Melanjutkan koordinasi berkala sekolah.',
      createdAt: new Date().toISOString()
    };

    onAddPertemuan(payload);
    onAddToast('Berhasil merekam pertemuan bimbingan baru!', 'success');
    setShowAddModal(false);
    
    // Reset values
    setFormStudentId('');
    setFormTopik('');
    setFormTindakLanjut('');
  };

  // Convert date to reader format Indonesian
  const formatTanggalID = (dateStr: string) => {
    try {
      const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateStr).toLocaleDateString('id-ID', options);
    } catch {
      return dateStr;
    }
  };

  const getMonthNameID = (ym: string) => {
    const parts = ym.split('-');
    const idx = parts[1];
    const months = {
      '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
      '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
      '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
    };
    return `${months[idx as keyof typeof months] || idx} ${parts[0]}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Controls Row */}
      <div className="p-4 rounded-xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Filters */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Month selector filter */}
          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-slate-500">Bulan:</span>
            <input
              type="month"
              value={localMonth}
              onChange={(e) => setLocalMonth(e.target.value)}
              className="text-xs font-bold p-2 rounded-lg border border-slate-300/40 dark:border-white/10 dark:bg-slate-800 dark:text-white cursor-pointer"
            />
          </div>

          {/* Student list dropdown filter */}
          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <User className="w-4 h-4 text-secondary" />
            <span className="text-xs font-bold text-slate-500">Murid:</span>
            <select
              value={filterStudentId}
              onChange={(e) => setFilterStudentId(e.target.value)}
              className="text-xs p-2.5 rounded-lg border border-slate-300/40 dark:border-white/10 dark:bg-slate-800 dark:text-white focus:outline-none w-full sm:w-48"
            >
              <option value="">Semua Murid</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.nama}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Quick buttons */}
        <button
          onClick={() => {
            if (students.length === 0) {
              onAddToast('Harap daftarkan siswa terlebih dahulu sebelum membuat pertemuan!', 'error');
              return;
            }
            setShowAddModal(true);
          }}
          className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-primary to-secondary text-white shadow shadow-primary/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Catat Pertemuan Baru
        </button>

      </div>

      {/* Advisory SOP Card explanation */}
      <div className="p-4 rounded-xl bg-primary/5 dark:bg-white/5 border border-primary/10 dark:border-white/5 flex items-start gap-3">
        <Megaphone className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-semibold">
          <strong>SOP Pendampingan Penting:</strong> Setiap murid idealnya menerima pendampingan tatap muka minimal <strong>2 kali sebulan</strong> guna evaluasi karakter & bimbingan belajar. Sistem menyoroti card dengan warna border <span className="text-rose-500 font-bold">Merah Transparan</span> apabila siswa bersangkutan belum memenuhi batas bimbingan 2x di bulan terfilter.
        </div>
      </div>

      {/* Grid of Card-based meets */}
      {filteredMeetings.length === 0 ? (
        <div className="p-16 text-center text-slate-400 font-semibold border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl bg-white/5">
          Tidak ada rekap pertemuan yang terdaftar pada filter {getMonthNameID(localMonth)} ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-scale-up">
          {filteredMeetings.map(meet => {
            const studentObj = students.find(s => s.id === meet.studentId);
            const meetCount = meetingCountMap[meet.studentId] || 0;
            const isBelowStandard = meetCount < 2; // Below 2x monthly SOP limit!

            return (
              <div
                key={meet.id}
                className={`
                  p-5 rounded-2xl border-2 backdrop-blur-md shadow-sm flex flex-col justify-between gap-4 transition-all duration-300 hover:scale-[1.02] relative group overflow-hidden
                  ${isBelowStandard
                    ? 'border-rose-500/30 bg-rose-500/5 dark:bg-rose-500/10 shadow-lg shadow-rose-500/5'
                    : 'border-white/20 dark:border-white/5 bg-white/10 dark:bg-slate-900/40 hover:border-emerald-500/30'
                  }
                `}
              >
                {/* SOP standard Indicator Badge */}
                <div className="absolute top-0 right-0">
                  <span className={`text-[9px] font-extrabold uppercase px-3 py-1 rounded-bl-xl tracking-wider inline-flex items-center gap-1 ${
                    isBelowStandard 
                      ? 'bg-rose-500/20 text-rose-600 dark:text-rose-450 font-black animate-pulse' 
                      : 'bg-emerald-500/20 text-emerald-500'
                  }`}>
                    {isBelowStandard ? (
                      <>
                        <AlertTriangle className="w-2.5 h-2.5 animate-bounce" /> Under limit: {meetCount}x / m
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-2.5 h-2.5" /> SOP OK: {meetCount}x
                      </>
                    )}
                  </span>
                </div>

                {/* Card Content spacing */}
                <div className="space-y-3.5">
                  
                  {/* Student profile row */}
                  <div className="flex items-center gap-3">
                    <StudentAvatar
                      nama={studentObj?.nama || 'Nama Tidak Ditemukan'}
                      gender={studentObj?.gender}
                      foto={studentObj?.foto}
                      size="sm"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-850 dark:text-white line-clamp-1">
                        {studentObj?.nama || 'Siswa Terhapus'}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono">
                        Kelas {studentObj?.kelas || '-'} • NIS {studentObj?.nis || '-'}
                      </p>
                    </div>
                  </div>

                  {/* Meeting date badge */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary dark:text-accent font-mono text-[11px] font-bold">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatTanggalID(meet.tanggal)}
                  </div>

                  {/* Topics and assessments summary */}
                  <div className="space-y-2 pt-1 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Topik Pembahasan</span>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">
                        {meet.topik}
                      </p>
                    </div>

                    <div className="space-y-0.5 border-t border-slate-200/40 dark:border-white/5 pt-1.5">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Tindak Lanjut SOP</span>
                      <p className="text-slate-650 dark:text-slate-300 italic font-medium leading-relaxed">
                        {meet.tindakLanjut}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Card bottom bar (Actions, dates) */}
                <div className="flex items-center justify-between border-t border-slate-200/40 dark:border-white/10 pt-3 mt-1">
                  <span className="text-[9px] font-mono text-slate-400">
                    Sistem: {new Date(meet.createdAt).toLocaleDateString('id-ID')}
                  </span>

                  <button
                    onClick={() => {
                      if (window.confirm('Hapus seluruh rekap pertemuan ini dari jurnal?')) {
                        onDeletePertemuan(meet.id);
                        onAddToast('Pertemuan bimbingan berhasil dihapus', 'info');
                      }
                    }}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-250 dark:bg-white/5 dark:hover:bg-white/10 text-rose-500 transition-colors opacity-75 hover:opacity-100 cursor-pointer"
                    title="Hapus Rekap ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add meetings modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in no-print">
          <div 
            className="w-full max-w-lg rounded-2xl glass-panel p-6 shadow-2xl relative border border-white/20 dark:border-white/5 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-300/30 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">
                  Catat Jurnal Pertemuan Bimbingan
                </h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 pt-4 text-xs">
              
              {/* Select Student choice */}
              <div className="space-y-1 bg-white/5 p-3 rounded-lg border border-slate-200 dark:border-white/5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Murid Sasaran Bimbingan *</label>
                <select
                  value={formStudentId}
                  onChange={(e) => setFormStudentId(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-300/40 dark:border-white/10 dark:bg-slate-800 dark:text-white focus:outline-none mt-1"
                >
                  <option value="">-- Pilih Siswa --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.nama} ({s.kelas})</option>
                  ))}
                </select>
              </div>

              {/* Day Date entry */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tanggal Tatap Muka *</label>
                <input
                  type="date"
                  value={formTanggal}
                  onChange={(e) => setFormTanggal(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl glass-input outline-none cursor-pointer"
                />
              </div>

              {/* Topic text */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Topik Pembahasan / Konseling *</label>
                <textarea
                  placeholder="Mengapa pendampingan dilakukan? Apa kendala bimbingan yang diangkat?"
                  value={formTopik}
                  onChange={(e) => setFormTopik(e.target.value)}
                  rows={3}
                  className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
                />
              </div>

              {/* Followup text textarea */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tindak Lanjut & Rekomendasi</label>
                <textarea
                  placeholder="Komitmen siswa berikutnya, panggilan orang tua, penentuan tutor bimbingan sebaya dll..."
                  value={formTindakLanjut}
                  onChange={(e) => setFormTindakLanjut(e.target.value)}
                  rows={2}
                  className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-300/30">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Simpan Jurnal Pertemuan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

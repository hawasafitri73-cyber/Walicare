/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Calendar, 
  CalendarClock, 
  Plus, 
  Trash2, 
  Edit, 
  Smile, 
  Meh, 
  Frown, 
  Check, 
  TrendingUp, 
  User, 
  Sparkles 
} from 'lucide-react';
import { Student, CatatanPerkembangan, AspectScore } from '../types';
import { StudentAvatar } from './StudentAvatar';

interface RecordManagerViewProps {
  students: Student[];
  catatans: CatatanPerkembangan[];
  preselectedStudentId?: string;
  onAddCatatan: (catatan: CatatanPerkembangan) => void;
  onUpdateCatatan: (catatan: CatatanPerkembangan) => void;
  onDeleteCatatan: (id: string) => void;
  onAddToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const RecordManagerView: React.FC<RecordManagerViewProps> = ({
  students,
  catatans,
  preselectedStudentId,
  onAddCatatan,
  onUpdateCatatan,
  onDeleteCatatan,
  onAddToast
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentSearch, setStudentSearch] = useState('');
  const [isOpenStudentDropdown, setIsOpenStudentDropdown] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState<CatatanPerkembangan | null>(null);

  // Month select
  const [formMonth, setFormMonth] = useState('2026-06');

  // 5 Aspect States: text + rating (1, 2, 3)
  const [textAkademik, setTextAkademik] = useState('');
  const [ratingAkademik, setRatingAkademik] = useState<1 | 2 | 3>(3);

  const [textKarakter, setTextKarakter] = useState('');
  const [ratingKarakter, setRatingKarakter] = useState<1 | 2 | 3>(3);

  const [textKeterampilan, setTextKeterampilan] = useState('');
  const [ratingKeterampilan, setRatingKeterampilan] = useState<1 | 2 | 3>(3);

  const [textSosial, setTextSosial] = useState('');
  const [ratingSosial, setRatingSosial] = useState<1 | 2 | 3>(3);

  const [textKesehatan, setTextKesehatan] = useState('');
  const [ratingKesehatan, setRatingKesehatan] = useState<1 | 2 | 3>(3);

  const [isSaving, setIsSaving] = useState(false);

  // Auto select preselectedStudentId if passed from Dashboard
  useEffect(() => {
    if (preselectedStudentId) {
      setSelectedStudentId(preselectedStudentId);
    } else if (students.length > 0 && !selectedStudentId) {
      setSelectedStudentId(students[0].id); // default to first student
    }
  }, [preselectedStudentId, students]);

  // Selected Student Object
  const selectedStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId);
  }, [students, selectedStudentId]);

  // Search filtered students for dropdown
  const filteredStudentsForDdl = useMemo(() => {
    if (!studentSearch.trim()) return students;
    const q = studentSearch.toLowerCase();
    return students.filter(s => s.nama.toLowerCase().includes(q) || s.nis.includes(q));
  }, [students, studentSearch]);

  // Chronologically filter historical notes for currently selected student
  const historicalNotes = useMemo(() => {
    return catatans
      .filter(c => c.studentId === selectedStudentId)
      .sort((a, b) => b.bulan.localeCompare(a.bulan)); // newest first
  }, [catatans, selectedStudentId]);

  // Indonesian Month Format converter
  const formatBulanID = (yearMonth: string) => {
    const [year, month] = yearMonth.split('-');
    const months = {
      '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
      '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
      '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
    };
    return `${months[month as keyof typeof months] || month} ${year}`;
  };

  // Reset Assessment Form inputs
  const resetForm = () => {
    setIsEditingNote(null);
    setTextAkademik('');
    setRatingAkademik(3);
    setTextKarakter('');
    setRatingKarakter(3);
    setTextKeterampilan('');
    setRatingKeterampilan(3);
    setTextSosial('');
    setRatingSosial(3);
    setTextKesehatan('');
    setRatingKesehatan(3);
  };

  // Switch form to Edit existing assessment month
  const handleEditNote = (note: CatatanPerkembangan) => {
    setIsEditingNote(note);
    setFormMonth(note.bulan);
    
    setTextAkademik(note.akademik.text);
    setRatingAkademik(note.akademik.rating);

    setTextKarakter(note.karakter.text);
    setRatingKarakter(note.karakter.rating);

    setTextKeterampilan(note.keterampilan.text);
    setRatingKeterampilan(note.keterampilan.rating);

    setTextSosial(note.sosial.text);
    setRatingSosial(note.sosial.rating);

    setTextKesehatan(note.kesehatan.text);
    setRatingKesehatan(note.kesehatan.rating);

    // Scroll slightly to the form
    document.getElementById('assessment-form-card')?.scrollIntoView({ behavior: 'smooth' });
    onAddToast(`Memuat catatan untuk bulan ${formatBulanID(note.bulan)} untuk diedit.`, 'info');
  };

  const handleSubmitAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) {
      onAddToast('Silakan pilih siswa terlebih dahulu', 'error');
      return;
    }

    // Verify if that student already has a record for that selected month (non-editing creates)
    if (!isEditingNote) {
      const alreadyHas = catatans.some(c => c.studentId === selectedStudentId && c.bulan === formMonth);
      if (alreadyHas) {
        onAddToast(`Siswa sudah memiliki catatan perkembangan untuk bulan ${formatBulanID(formMonth)}! Silakan edit data lama jika ingin mengubah.`, 'error');
        return;
      }
    }

    setIsSaving(true);
    
    // Simulate slight save animation
    setTimeout(() => {
      const payload: CatatanPerkembangan = {
        id: isEditingNote ? isEditingNote.id : 'c-' + Date.now(),
        studentId: selectedStudentId,
        bulan: formMonth,
        akademik: { text: textAkademik.trim() || 'Perkembangan akademik mengikuti standar kurikulum.', rating: ratingAkademik },
        karakter: { text: textKarakter.trim() || 'Pembinaan moral dan karakter menunjukkan kemantapan bimbingan.', rating: ratingKarakter },
        keterampilan: { text: textKeterampilan.trim() || 'Kompetensi aktif diasah lewat kolaborasi kelas.', rating: ratingKeterampilan },
        sosial: { text: textSosial.trim() || 'Kemampuan sosialisasi berteman berjalan kondusif.', rating: ratingSosial },
        kesehatan: { text: textKesehatan.trim() || 'Kehadiran prima, tingkat kebugaran memuaskan.', rating: ratingKesehatan },
        createdAt: isEditingNote ? isEditingNote.createdAt : new Date().toISOString()
      };

      if (isEditingNote) {
        onUpdateCatatan(payload);
        onAddToast(`Berhasil memperbarui catatan perkembangan siswa ${selectedStudent?.nama}`, 'success');
      } else {
        onAddCatatan(payload);
        onAddToast(`Berhasil menyimpan catatan perkembangan baru bulan ${formatBulanID(formMonth)}`, 'success');
      }

      setIsSaving(false);
      resetForm();
    }, 450);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Left panel: Search filter, selected student avatar details, and history timeline */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Dynamic & Searchable student dropdown widget */}
        <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 space-y-3 shadow-sm relative">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-primary" /> Pilih Murid Bimbingan
          </label>

          <div className="relative">
            <div 
              onClick={() => setIsOpenStudentDropdown(!isOpenStudentDropdown)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/35 dark:bg-slate-950/20 border border-slate-300/40 dark:border-white/10 cursor-pointer select-none"
            >
              {selectedStudent ? (
                <div className="flex items-center gap-2">
                  <StudentAvatar nama={selectedStudent.nama} gender={selectedStudent.gender} foto={selectedStudent.foto} size="xs" />
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-white block line-clamp-1">{selectedStudent.nama}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">NIS {selectedStudent.nis}</span>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-medium text-slate-400">Pilih siswa...</span>
              )}
              <span className="text-slate-400 text-xs">▼</span>
            </div>

            {/* Ddl Popover dropdown */}
            {isOpenStudentDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-slate-300/40 dark:border-white/10 bg-white dark:bg-slate-900 shadow-2xl z-20 max-h-60 overflow-y-auto p-2 space-y-2 animate-scale-up">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Ketik nama untuk menyaring..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-950 border-none outline-none dark:text-white"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>

                <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-white/5">
                  {filteredStudentsForDdl.length === 0 ? (
                    <div className="text-[11px] text-slate-400 py-4 text-center">Hasil tidak ditemukan</div>
                  ) : (
                    filteredStudentsForDdl.map(s => (
                      <div
                        key={s.id}
                        onClick={() => {
                          setSelectedStudentId(s.id);
                          setIsOpenStudentDropdown(false);
                          setStudentSearch('');
                          resetForm();
                        }}
                        className={`flex items-center gap-2.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                          selectedStudentId === s.id
                            ? 'bg-primary/10 text-primary dark:text-accent'
                            : 'hover:bg-slate-150/40 dark:hover:bg-white/5 text-slate-700 dark:text-slate-350'
                        }`}
                      >
                        <StudentAvatar nama={s.nama} gender={s.gender} foto={s.foto} size="xs" />
                        <div>
                          <p className="line-clamp-1">{s.nama}</p>
                          <p className="text-[9px] text-slate-400 font-mono">NIS {s.nis} • {s.kelas}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Selected student summary detail box */}
          {selectedStudent && (
            <div className="p-3.5 bg-slate-100/50 dark:bg-white/5 rounded-xl border border-white/10 flex flex-col gap-2 pt-4">
              <div className="flex items-center gap-3">
                <StudentAvatar nama={selectedStudent.nama} gender={selectedStudent.gender} foto={selectedStudent.foto} size="md" />
                <div>
                  <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{selectedStudent.nama}</h4>
                  <p className="text-xs text-slate-400 font-mono">Kelas {selectedStudent.kelas} • NIS {selectedStudent.nis}</p>
                </div>
              </div>
              {selectedStudent.catatanKhusus && (
                <div className="mt-2 text-[11px] bg-amber-500/10 dark:bg-amber-500/5 p-2 rounded-lg border border-amber-500/20 text-amber-600 dark:text-amber-400">
                  <strong>Catatan Khusus Wali Kelas:</strong> {selectedStudent.catatanKhusus}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Historical entries timeline */}
        <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 space-y-4 shadow-sm">
          <div>
            <h3 className="font-display font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-secondary" /> Riwayat Catatan Bulanan
            </h3>
            <p className="text-xs text-slate-400">Timeline penilaian aspek siswa ini.</p>
          </div>

          <div className="relative pl-3 space-y-5 timeline-line">
            {historicalNotes.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl">
                Belum ada rekam catatan tersimpan untuk siswa ini.
              </div>
            ) : (
              historicalNotes.map(note => (
                <div key={note.id} className="relative space-y-2 group">
                  {/* Circle dot representation */}
                  <span className="absolute -left-5 top-1.5 w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20 dark:ring-accent/10" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white bg-slate-100/50 dark:bg-white/15 px-2.5 py-1 rounded-lg">
                      {formatBulanID(note.bulan)}
                    </span>
                    
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEditNote(note)}
                        className="p-1 rounded bg-slate-30 hover:bg-slate-100 dark:hover:bg-white/10 text-teal-500 transition-colors cursor-pointer"
                        title="Edit Catatan"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Hapus catatan perkembangan bulan ${formatBulanID(note.bulan)} milik ${selectedStudent?.nama}?`)) {
                            onDeleteCatatan(note.id);
                            onAddToast(`Berhasil menghapus catatan bulan ${formatBulanID(note.bulan)}`, 'info');
                            if (isEditingNote && isEditingNote.id === note.id) {
                              resetForm();
                            }
                          }
                        }}
                        className="p-1 rounded bg-slate-30 hover:bg-slate-100 dark:hover:bg-white/10 text-rose-500 transition-colors cursor-pointer"
                        title="Hapus Catatan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Summary grid ratings */}
                  <div className="grid grid-cols-5 gap-1 pt-1">
                    {[
                      { aspect: 'Akademik', sym: 'AK', val: note.akademik.rating },
                      { aspect: 'Karakter', sym: 'KA', val: note.karakter.rating },
                      { aspect: 'Keterampilan', sym: 'KT', val: note.keterampilan.rating },
                      { aspect: 'Sosial', sym: 'SO', val: note.sosial.rating },
                      { aspect: 'Kesehatan', sym: 'KE', val: note.kesehatan.rating }
                    ].map((asp, i) => (
                      <div 
                        key={i} 
                        className="py-1 px-1 rounded bg-white/5 text-center border border-white/5 flex flex-col items-center justify-center"
                        title={`${asp.aspect}: ${asp.val === 3 ? '😊 Baik' : asp.val === 2 ? '😐 Cukup' : '😞 Perlu Diperhatikan'}`}
                      >
                        <span className="text-[8px] font-bold text-slate-500 uppercase">{asp.sym}</span>
                        <span className="text-xs leading-none mt-0.5">{asp.val === 3 ? '😊' : asp.val === 2 ? '😐' : '😞'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Right panel: Assessment assessment dynamic inputs for 5 Aspects */}
      <div className="lg:col-span-8 animate-fade-in" id="assessment-form-card">
        <div className="p-6 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 space-y-6 shadow-sm">
          
          <div className="flex items-center justify-between border-b border-slate-300/30 pb-4 flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-850 dark:text-white">
                  {isEditingNote ? 'Perbarui Asesmen Bulanan' : 'Form Penilaian Siswa Bulanan (SOP)'}
                </h3>
                <p className="text-xs text-slate-400">Penilaian komprehensif bagi {selectedStudent?.nama || 'Siswa Pilihan'}.</p>
              </div>
            </div>

            {/* Assessment month picker inside assessment header */}
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold text-slate-450 dark:text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Bulan:
              </p>
              <input
                type="month"
                value={formMonth}
                onChange={(e) => setFormMonth(e.target.value)}
                disabled={!!isEditingNote}
                className="text-xs font-bold bg-white/30 dark:bg-slate-950/40 border border-slate-300 dark:border-slate-800 p-2 rounded-lg outline-none text-slate-800 dark:text-white cursor-pointer disabled:opacity-50"
              />
            </div>
          </div>

          <form onSubmit={handleSubmitAssessment} className="space-y-6">
            
            {/* Aspect 1: Akademik */}
            <div className="space-y-2 bg-white/5 dark:bg-slate-950/10 p-4 rounded-xl border border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-primary text-white text-[10px] flex items-center justify-center font-bold">1</span>
                  Aspek Akademik (Pendampingan)
                </h4>
                
                {/* Emoji Rating Bar */}
                <div className="flex gap-1 bg-white/20 dark:bg-slate-950/20 p-1 rounded-lg">
                  {[
                    { val: 1, label: 'Perlu Perhatian', emoji: '😞', color: 'text-rose-500' },
                    { val: 2, label: 'Cukup', emoji: '😐', color: 'text-amber-500' },
                    { val: 3, label: 'Sangat Baik', emoji: '😊', color: 'text-emerald-500' }
                  ].map(score => (
                    <button
                      key={score.val}
                      type="button"
                      onClick={() => setRatingAkademik(score.val as 1 | 2 | 3)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        ratingAkademik === score.val
                          ? 'bg-primary text-white scale-[1.05]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title={score.label}
                    >
                      <span>{score.emoji}</span>
                      <span className="hidden md:inline text-[10px]">{score.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Rincian pendampingan akademik: kesulitan mata pelajaran, partisipasi tugas, fokus kelas..."
                value={textAkademik}
                onChange={(e) => setTextAkademik(e.target.value)}
                rows={2}
                className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
              />
            </div>

            {/* Aspect 2: Karakter */}
            <div className="space-y-2 bg-white/5 dark:bg-slate-950/10 p-4 rounded-xl border border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-secondary text-white text-[10px] flex items-center justify-center font-bold">2</span>
                  Pembinaan Karakter & Kejujuran (Sila Moral)
                </h4>
                
                <div className="flex gap-1 bg-white/20 dark:bg-slate-950/20 p-1 rounded-lg">
                  {[
                    { val: 1, emoji: '😞', label: 'Kurang' },
                    { val: 2, emoji: '😐', label: 'Cukup' },
                    { val: 3, emoji: '😊', label: 'Baik' }
                  ].map(score => (
                    <button
                      key={score.val}
                      type="button"
                      onClick={() => setRatingKarakter(score.val as 1 | 2 | 3)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        ratingKarakter === score.val
                          ? 'bg-secondary text-white scale-[1.05]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title={score.label}
                    >
                      <span>{score.emoji}</span>
                      <span className="hidden md:inline text-[10px]">{score.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Rincian akhlak siswa: kesopanan, perundungan, kepatuhan pilar kejujuran kelas..."
                value={textKarakter}
                onChange={(e) => setTextKarakter(e.target.value)}
                rows={2}
                className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
              />
            </div>

            {/* Aspect 3: Keterampilan / Soft Skill */}
            <div className="space-y-2 bg-white/5 dark:bg-slate-950/10 p-4 rounded-xl border border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">3</span>
                  Pengembangan Kompetensi & Keterampilan
                </h4>
                
                <div className="flex gap-1 bg-white/20 dark:bg-slate-950/20 p-1 rounded-lg">
                  {[
                    { val: 1, emoji: '😞', label: 'Kurang' },
                    { val: 2, emoji: '😐', label: 'Cukup' },
                    { val: 3, emoji: '😊', label: 'Hebat' }
                  ].map(score => (
                    <button
                      key={score.val}
                      type="button"
                      onClick={() => setRatingKeterampilan(score.val as 1 | 2 | 3)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        ratingKeterampilan === score.val
                          ? 'bg-emerald-500 text-white scale-[1.05]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title={score.label}
                    >
                      <span>{score.emoji}</span>
                      <span className="hidden md:inline text-[10px]">{score.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Prestasi non-akademik, keaktifan organisasi kelas, minat teknologi, bakat olahraga..."
                value={textKeterampilan}
                onChange={(e) => setTextKeterampilan(e.target.value)}
                rows={2}
                className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
              />
            </div>

            {/* Aspect 4: Sosial */}
            <div className="space-y-2 bg-white/5 dark:bg-slate-950/10 p-4 rounded-xl border border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-500 text-white text-[10px] flex items-center justify-center font-bold">4</span>
                  Pendampingan Berkelanjutan (Fokus Sosial)
                </h4>
                
                <div className="flex gap-1 bg-white/20 dark:bg-slate-950/20 p-1 rounded-lg">
                  {[
                    { val: 1, emoji: '😞', label: 'Rendah' },
                    { val: 2, emoji: '😐', label: 'Sedang' },
                    { val: 3, emoji: '😊', label: 'Tinggi' }
                  ].map(score => (
                    <button
                      key={score.val}
                      type="button"
                      onClick={() => setRatingSosial(score.val as 1 | 2 | 3)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        ratingSosial === score.val
                          ? 'bg-indigo-500 text-white scale-[1.05]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title={score.label}
                    >
                      <span>{score.emoji}</span>
                      <span className="hidden md:inline text-[10px]">{score.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Rincian relasi sosial siswa: toleransi beragama, solidaritas antar rekan..."
                value={textSosial}
                onChange={(e) => setTextSosial(e.target.value)}
                rows={2}
                className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
              />
            </div>

            {/* Aspect 5: Kesehatan & Absensi */}
            <div className="space-y-2 bg-white/5 dark:bg-slate-955/10 p-4 rounded-xl border border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">5</span>
                  Kehadiran, Absensi & Kondisi Kesehatan
                </h4>
                
                <div className="flex gap-1 bg-white/20 dark:bg-slate-950/20 p-1 rounded-lg">
                  {[
                    { val: 1, emoji: '😞', label: 'Banyak Alasan' },
                    { val: 2, emoji: '😐', label: 'Cukup Sehat' },
                    { val: 3, emoji: '😊', label: 'Sangat Fit' }
                  ].map(score => (
                    <button
                      key={score.val}
                      type="button"
                      onClick={() => setRatingKesehatan(score.val as 1 | 2 | 3)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        ratingKesehatan === score.val
                          ? 'bg-amber-500 text-white scale-[1.05]'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      title={score.label}
                    >
                      <span>{score.emoji}</span>
                      <span className="hidden md:inline text-[10px]">{score.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Rincian rekap sakit/izin/tanpa keterangan, catatan kebersihan seragam, bugar fisik..."
                value={textKesehatan}
                onChange={(e) => setTextKesehatan(e.target.value)}
                rows={2}
                className="w-full text-xs p-3 rounded-xl glass-input outline-none resize-none"
              />
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-300/30">
              {isEditingNote ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                >
                  Batalkan Edit
                </button>
              ) : (
                <div />
              )}
              
              <button
                type="submit"
                disabled={isSaving || !selectedStudentId}
                className="px-6 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer shadow-lg shadow-primary/10 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 animate-spin-slow" />
                {isSaving 
                  ? 'Menyimpan asesmen...' 
                  : isEditingNote 
                    ? 'Simpan Perubahan Asesmen' 
                    : 'Simpan Rekam Perkembangan Aspek'}
              </button>
            </div>

          </form>

        </div>
      </div>

    </div>
  );
};

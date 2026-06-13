/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Trash2, 
  Edit3, 
  UserPlus, 
  FileSpreadsheet,
  FilePlus,
  X,
  Sparkles,
  Phone,
  Bookmark
} from 'lucide-react';
import { Student } from '../types';
import { StudentAvatar } from './StudentAvatar';
import { ExcelImport } from './ExcelImport';

interface StudentManagerViewProps {
  students: Student[];
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onImportStudents: (imported: Student[]) => void;
  onAddToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const StudentManagerView: React.FC<StudentManagerViewProps> = ({
  students,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onImportStudents,
  onAddToast
}) => {
  const [subTab, setSubTab] = useState<'list' | 'import'>('list');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [sortBy, setSortBy] = useState<'nama' | 'nis'>('nama');
  
  // Modal controllers
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formNis, setFormNis] = useState('');
  const [formKelas, setFormKelas] = useState('');
  const [formGender, setFormGender] = useState<'L' | 'P'>('L');
  const [formKontak, setFormKontak] = useState('');
  const [formCatatan, setFormCatatan] = useState('');
  const [formFoto, setFormFoto] = useState('');
  const [compressedSizeKb, setCompressedSizeKb] = useState<number | null>(null);

  // Validation States
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Unique Classes list for filter dropdown
  const availableClasses = useMemo(() => {
    const classes = new Set(students.map(s => s.kelas).filter(Boolean));
    return Array.from(classes).sort();
  }, [students]);

  // Handle Photo Picker & compression to <200kb
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      onAddToast('Ukuran file awal terlalu besar (maks 2MB)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas for compression down to max width 350px
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 300;
        let scale = MAX_WIDTH / img.width;
        scale = scale > 1 ? 1 : scale; // don't upscale

        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          // Compress utilizing lower JPEG quality 0.7
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024); // approx base64 size

          if (sizeKb > 200) {
            onAddToast(`Foto berhasil dikompresi tapi melompati limit: ${sizeKb}KB. Mencoba kompresi ulang...`, 'info');
            const dataUrlCompressedMore = canvas.toDataURL('image/jpeg', 0.4);
            setFormFoto(dataUrlCompressedMore);
            setCompressedSizeKb(Math.round((dataUrlCompressedMore.length * 3) / 4 / 1024));
          } else {
            setFormFoto(dataUrl);
            setCompressedSizeKb(sizeKb);
            onAddToast('Foto berhasil ditambahkan dan dikompresi (<200KB)!', 'success');
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Open modal for creates
  const openCreateModal = () => {
    setEditingStudent(null);
    setFormName('');
    setFormNis('');
    setFormKelas(students[0]?.kelas || 'Kelas 22');
    setFormGender('L');
    setFormKontak('');
    setFormCatatan('');
    setFormFoto('');
    setCompressedSizeKb(null);
    setFormErrors({});
    setShowModal(true);
  };

  // Open modal for edits
  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormName(student.nama);
    setFormNis(student.nis);
    setFormKelas(student.kelas);
    setFormGender(student.gender);
    setFormKontak(student.kontak);
    setFormCatatan(student.catatanKhusus);
    setFormFoto(student.foto);
    setCompressedSizeKb(null);
    setFormErrors({});
    setShowModal(true);
  };

  // Realtime validate form inputs
  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formName.trim()) {
      errors.nama = 'Nama lengkap siswa wajib diisi';
    } else if (formName.trim().length < 3) {
      errors.nama = 'Nama lengkap minimal 3 karakter';
    }

    if (!formNis.trim()) {
      errors.nis = 'NIS wajib diisi';
    } else if (!/^\d+$/.test(formNis.trim())) {
      errors.nis = 'NIS hanya boleh mengandung angka';
    }

    if (!formKelas.trim()) {
      errors.kelas = 'Pilih kelas siswa';
    }

    if (formKontak.trim() && !/^[0-9+\-()\s]{9,15}$/.test(formKontak.trim())) {
      errors.kontak = 'Kontak telepon tidak valid (9-15 digit)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      onAddToast('Mohon cek kembali form input Anda!', 'error');
      return;
    }

    const payload: Student = {
      id: editingStudent ? editingStudent.id : 'm-' + Date.now(),
      nama: formName.trim().toUpperCase(),
      nis: formNis.trim(),
      kelas: formKelas.trim(),
      gender: formGender,
      kontak: formKontak.trim(),
      catatanKhusus: formCatatan.trim(),
      foto: formFoto
    };

    if (editingStudent) {
      onUpdateStudent(payload);
      onAddToast(`Berhasil memperbarui data ${payload.nama}`, 'success');
    } else {
      onAddStudent(payload);
      onAddToast(`Berhasil menambahkan murid ${payload.nama}`, 'success');
    }

    setShowModal(false);
  };

  // Filtering + Sorting records
  const filteredStudents = useMemo(() => {
    let result = [...students];

    // Search query match
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        s => s.nama.toLowerCase().includes(q) || s.nis.includes(q)
      );
    }

    // Class filter match
    if (classFilter) {
      result = result.filter(s => s.kelas === classFilter);
    }

    // Sort order definition
    result.sort((a, b) => {
      if (sortBy === 'nama') {
        return a.nama.localeCompare(b.nama);
      } else {
        return a.nis.localeCompare(b.nis);
      }
    });

    return result;
  }, [students, search, classFilter, sortBy]);

  return (
    <div className="space-y-6 relative">
      
      {/* Sub menu tabs (List View vs Excel Batch Import) */}
      <div className="flex items-center justify-between border-b border-slate-350/20 pb-1.5 gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setSubTab('list')}
            className={`cursor-pointer px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              subTab === 'list'
                ? 'bg-primary/10 text-primary dark:text-accent border border-primary/25'
                : 'text-slate-650 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-white/5'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Daftar Roster Siswa
          </button>
          <button
            onClick={() => setSubTab('import')}
            className={`cursor-pointer px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              subTab === 'import'
                ? 'bg-primary/10 text-primary dark:text-accent border border-primary/25'
                : 'text-slate-650 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-white/5'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" /> Import Excel/CSV
          </button>
        </div>

        {subTab === 'list' && (
          <button
            onClick={openCreateModal}
            className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 transition-opacity cursor-pointer shadow"
          >
            <Plus className="w-4 h-4" /> Tambah Siswa Baru
          </button>
        )}
      </div>

      {subTab === 'import' ? (
        <div className="animate-scale-up">
          <ExcelImport 
            onImportComplete={(imported) => {
              onImportStudents(imported);
              setSubTab('list');
            }}
            onAddToast={onAddToast}
          />
        </div>
      ) : (
        <div className="space-y-4 animate-scale-up">
          {/* Controls Panel (Search, Class Filter, Sorting) */}
          <div className="p-4 rounded-xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 flex flex-col md:flex-row items-center gap-4">
            
            {/* Search Input bar */}
            <div className="relative w-full md:flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama murid atau NIS..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl glass-input outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Filter and sorting widgets */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="w-full sm:w-40 text-xs p-2.5 rounded-lg border border-slate-300/40 dark:border-white/10 dark:bg-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="">Semua Kelas</option>
                  {availableClasses.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                  {/* defaults if empty */}
                  {availableClasses.length === 0 && (
                    <>
                      <option value="X-MIPA-1">X-MIPA-1</option>
                      <option value="XI-MIPA-1">XI-MIPA-1</option>
                      <option value="XII-MIPA-1">XII-MIPA-1</option>
                    </>
                  )}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500">Urutkan:</span>
                <button
                  type="button"
                  onClick={() => setSortBy('nama')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    sortBy === 'nama'
                      ? 'bg-slate-200 dark:bg-white/10 text-primary dark:text-accent'
                      : 'text-slate-500hover:bg-slate-100/50'
                  }`}
                >
                  Nama
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('nis')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    sortBy === 'nis'
                      ? 'bg-slate-200 dark:bg-white/10 text-primary dark:text-accent'
                      : 'text-slate-500 hover:bg-slate-100/50'
                  }`}
                >
                  NIS
                </button>
              </div>
            </div>

          </div>

          {/* Student Grid Table list */}
          <div className="border border-slate-350/20 rounded-2xl overflow-hidden glass-panel">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-200/50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-350 font-bold uppercase tracking-wider text-xs">
                  <tr>
                    <th className="p-4 w-12 text-center">No</th>
                    <th className="p-4">Foto & Nama</th>
                    <th className="p-4">NIS</th>
                    <th className="p-4">Kelas</th>
                    <th className="p-4 text-center">Gender</th>
                    <th className="p-4">Kontak Telepon</th>
                    <th className="p-4 max-w-xs">Catatan Khusus SOP</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/30 dark:divide-white/5 text-slate-700 dark:text-slate-250">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-slate-450 dark:text-slate-500 font-semibold">
                        Tidak ditemukan murid yang mencocokkan kriteria tersebut.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, index) => (
                      <tr key={student.id} className="hover:bg-white/5 transition-colors group">
                        <td className="p-4 text-center font-mono text-xs font-semibold">
                          {index + 1}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <StudentAvatar nama={student.nama} gender={student.gender} foto={student.foto} size="sm" />
                            <div>
                              <span className="font-bold text-slate-850 dark:text-white group-hover:text-primary dark:group-hover:text-accent transition-colors block">
                                {student.nama}
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">Siswa Wali Bina</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono font-medium text-xs">
                          {student.nis}
                        </td>
                        <td className="p-4 font-semibold text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-[#92A8D1]/15 text-slate-800 dark:text-[#b1c4e7] border border-[#92A8D1]/30">
                            {student.kelas}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                            student.gender === 'L' 
                              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300 border-sky-200/50' 
                              : 'bg-pink-50 text-pink-700 dark:bg-pink-950/30 dark:text-pink-300 border-pink-200/50'
                          }`}>
                            {student.gender === 'L' ? 'Laki-Laki' : 'Perempuan'}
                          </span>
                        </td>
                        <td className="p-4 text-xs font-mono text-slate-550 dark:text-slate-400">
                          {student.kontak ? (
                            <span className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3" /> {student.kontak}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Tidak ada</span>
                          )}
                        </td>
                        <td className="p-4 text-xs max-w-xs truncate font-medium text-slate-600 dark:text-slate-400" title={student.catatanKhusus}>
                          {student.catatanKhusus ? (
                            <span className="flex items-center gap-1.5">
                              <Bookmark className="w-3 h-3 text-amber-500 flex-shrink-0" /> {student.catatanKhusus}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Tidak ada</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100">
                            <button
                              onClick={() => openEditModal(student)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-teal-500 transition-colors cursor-pointer"
                              title="Edit Biodata Siswa"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus seluruh data siswa ${student.nama} dari sistem? Semua riwayat catatan perkembangan siswa juga akan terhapus!`)) {
                                  onDeleteStudent(student.id);
                                  onAddToast(`Berhasil menghapus murid ${student.nama}`, 'info');
                                }
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-rose-500 transition-colors cursor-pointer"
                              title="Hapus Siswa ini"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Quick FAB for adds */}
      {subTab === 'list' && (
        <button
          onClick={openCreateModal}
          className="sm:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-primary to-secondary text-white shadow-xl flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform z-30"
          title="Tambah Siswa Baru"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* CRUD Add/Edit Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in no-print">
          <div 
            className="w-full max-w-xl rounded-2xl glass-panel p-6 shadow-2xl relative border border-white/20 dark:border-white/5 animate-scale-up overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-300/30 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">
                  {editingStudent ? 'Edit Biodata Siswa Wali' : 'Daftarkan Siswa Roster Baru'}
                </h3>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
              
              {/* Image Picker with base64 conversion */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/5 dark:bg-slate-900/20 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <StudentAvatar nama={formName || 'Siswa'} gender={formGender} foto={formFoto} size="xl" />
                
                <div className="space-y-1.5 text-center sm:text-left flex-1 w-full">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block">Maksimal resolusi 300px (kompresi otomatis)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                    id="modal-avatar-file"
                  />
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <button
                      type="button"
                      onClick={() => document.getElementById('modal-avatar-file')?.click()}
                      className="px-3.5 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors cursor-pointer"
                    >
                      Pilih & Unggah Foto
                    </button>
                    {formFoto && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormFoto('');
                          setCompressedSizeKb(null);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                  {compressedSizeKb && (
                    <span className="text-[10px] text-emerald-500 font-mono block">
                      ✔ Ukuran file setelah enkripsi: {compressedSizeKb} KB (SOP OK)
                    </span>
                  )}
                </div>
              </div>

              {/* Grid 2 Column inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full name input */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Nama Lengkap Siswa *</label>
                  <input
                    type="text"
                    placeholder="Contoh: Aditya Pratama"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className={`w-full text-sm p-3 rounded-xl glass-input outline-none ${formErrors.nama ? 'border-rose-500 ring-rose-500/20' : ''}`}
                  />
                  {formErrors.nama && <span className="text-rose-500 text-[10px] font-bold block">{formErrors.nama}</span>}
                </div>

                {/* NIS input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350">NIS / Nomor Induk *</label>
                  <input
                    type="text"
                    placeholder="Masukkan angka NIS"
                    value={formNis}
                    onChange={(e) => setFormNis(e.target.value)}
                    className={`w-full text-sm p-3 rounded-xl glass-input outline-none ${formErrors.nis ? 'border-rose-500 ring-rose-500/20' : ''}`}
                  />
                  {formErrors.nis && <span className="text-rose-500 text-[10px] font-bold block">{formErrors.nis}</span>}
                </div>

                {/* Class input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Kelas Bimbingan *</label>
                  <input
                    type="text"
                    placeholder="Contoh: Kelas 22, 22, X-MIPA-1..."
                    value={formKelas}
                    onChange={(e) => setFormKelas(e.target.value)}
                    className={`w-full text-sm p-3 rounded-xl glass-input outline-none ${formErrors.kelas ? 'border-rose-500 ring-rose-500/20' : ''}`}
                  />
                  {formErrors.kelas && <span className="text-rose-500 text-[10px] font-bold block">{formErrors.kelas}</span>}
                </div>

                {/* Gender selector */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Jenis Kelamin</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormGender('L')}
                      className={`flex-1 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        formGender === 'L'
                          ? 'bg-sky-400/10 border-sky-400 text-sky-500'
                          : 'border-slate-300 dark:border-white/10 dark:text-slate-300'
                      }`}
                    >
                      Laki-Laki
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormGender('P')}
                      className={`flex-1 p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        formGender === 'P'
                          ? 'bg-pink-400/10 border-pink-400 text-pink-500'
                          : 'border-slate-300 dark:border-white/10 dark:text-slate-300'
                      }`}
                    >
                      Perempuan
                    </button>
                  </div>
                </div>

                {/* Contact phone */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Kontak Telepon Murid/Wali</label>
                  <input
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={formKontak}
                    onChange={(e) => setFormKontak(e.target.value)}
                    className={`w-full text-sm p-3 rounded-xl glass-input outline-none ${formErrors.kontak ? 'border-rose-500 ring-rose-500/20' : ''}`}
                  />
                  {formErrors.kontak && <span className="text-rose-500 text-[10px] font-bold block">{formErrors.kontak}</span>}
                </div>
              </div>

              {/* Special Notes textarea */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350">Catatan Khusus SOP (Opsional)</label>
                <textarea
                  placeholder="Isi catatan kesehatan, kendala krusial, ketrampilan khusus bimbingan..."
                  value={formCatatan}
                  onChange={(e) => setFormCatatan(e.target.value)}
                  rows={2}
                  className="w-full text-sm p-3 rounded-xl glass-input outline-none resize-none"
                />
              </div>

              {/* Buttons and actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-300/30">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {editingStudent ? 'Simpan Perubahan' : 'Tambahkan Siswa'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

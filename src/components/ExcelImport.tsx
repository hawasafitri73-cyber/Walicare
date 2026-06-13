/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Eye, ArrowRight, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Student } from '../types';

interface ExcelImportProps {
  onImportComplete: (newStudents: Student[]) => void;
  onAddToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface SpreadsheetRow {
  [key: string]: any;
}

export const ExcelImport: React.FC<ExcelImportProps> = ({ onImportComplete, onAddToast }) => {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawData, setRawData] = useState<SpreadsheetRow[]>([]);
  const [mapping, setMapping] = useState<{ [key in keyof Partial<Student>]: string }>({
    nama: '',
    nis: '',
    kelas: '',
    gender: '',
    kontak: '',
    catatanKhusus: ''
  });
  const [previewData, setPreviewData] = useState<Partial<Student>[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetImport = () => {
    setFile(null);
    setHeaders([]);
    setRawData([]);
    setMapping({
      nama: '',
      nis: '',
      kelas: '',
      gender: '',
      kontak: '',
      catatanKhusus: ''
    });
    setPreviewData([]);
    setProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  // Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const selectedFile = e.dataTransfer.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (fileToProcess: File) => {
    const filename = fileToProcess.name.toLowerCase();
    if (!filename.endsWith('.xlsx') && !filename.endsWith('.xls') && !filename.endsWith('.csv')) {
      onAddToast('Format file tidak didukung! Pastikan file berupa .xlsx, .xls, atau .csv', 'error');
      return;
    }

    setFile(fileToProcess);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Parse raw JSON including all column headers
        const json = XLSX.utils.sheet_to_json<SpreadsheetRow>(worksheet, { header: 1 });
        if (json.length === 0) {
          onAddToast('File kosong atau rusak!', 'error');
          resetImport();
          return;
        }

        const rawHeaders = (json[0] as string[]).map(h => String(h || '').trim());
        const dataRows = XLSX.utils.sheet_to_json<SpreadsheetRow>(worksheet);

        setHeaders(rawHeaders);
        setRawData(dataRows);
        
        // Intelligent auto-mapping based on column header matching
        const initialMapping: typeof mapping = {
          nama: '',
          nis: '',
          kelas: '',
          gender: '',
          kontak: '',
          catatanKhusus: ''
        };

        const searchTerms = {
          nama: ['nama', 'nama siswa', 'nama murid', 'name', 'student'],
          nis: ['nis', 'nisn', 'nomor induk', 'id'],
          kelas: ['kelas', 'class', 'grup'],
          gender: ['jk', 'jenis kelamin', 'gender', 'sex', 'kelamin'],
          kontak: ['kontak', 'no hp', 'telepon', 'phone', 'hp'],
          catatanKhusus: ['catatan', 'keterangan', 'catatan khusus', 'notes', 'memo']
        };

        rawHeaders.forEach(header => {
          const lowerHeader = header.toLowerCase();
          
          Object.entries(searchTerms).forEach(([key, terms]) => {
            if (terms.some(term => lowerHeader.includes(term))) {
              initialMapping[key as keyof typeof mapping] = header;
            }
          });
        });

        setMapping(initialMapping);
        onAddToast('File spreadsheet berhasil dimuat. Silakan periksa mapping kolom.', 'success');
      } catch (err) {
        console.error(err);
        onAddToast('Gagal memproses file spreadsheet.', 'error');
        resetImport();
      }
    };

    reader.readAsBinaryString(fileToProcess);
  };

  // Dynamic preview update based on mapping selection
  const updatePreview = (currMapping: typeof mapping) => {
    if (rawData.length === 0) return;

    const mapped = rawData.map(row => {
      const namaVal = String(row[currMapping.nama || ''] || '').trim();
      const nisVal = String(row[currMapping.nis || ''] || '').trim();
      const kelasVal = String(row[currMapping.kelas || ''] || '').trim();
      const rawGender = String(row[currMapping.gender || ''] || '').trim().toUpperCase();
      const kontakVal = String(row[currMapping.kontak || ''] || '').trim();
      const catatanVal = String(row[currMapping.catatanKhusus || ''] || '').trim();

      // Normalize gender to 'L' or 'P'
      let gender: 'L' | 'P' = 'L';
      if (rawGender.startsWith('P') || rawGender.includes('FEMALE') || rawGender.includes('PEREMPUAN') || rawGender === 'P') {
        gender = 'P';
      }

      return {
        nama: namaVal,
        nis: nisVal,
        kelas: kelasVal,
        gender,
        kontak: kontakVal,
        catatanKhusus: catatanVal
      };
    }).filter(s => s.nama); // ensure they have a name

    setPreviewData(mapped);
  };

  const handleMappingChange = (field: keyof typeof mapping, val: string) => {
    const updated = { ...mapping, [field]: val };
    setMapping(updated);
    updatePreview(updated);
  };

  // Trigger preview generation
  const handleGeneratePreview = () => {
    if (!mapping.nama) {
      onAddToast('Kolom Nama wajib dimasukkan untuk mapping!', 'error');
      return;
    }
    updatePreview(mapping);
  };

  const handleImportExecute = () => {
    if (previewData.length === 0) {
      onAddToast('Tidak ada data siap diimport. Petakan kolom dan buat preview terlebih dahulu.', 'error');
      return;
    }

    setProgress(10);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p === null) return null;
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const finalStudents: Student[] = previewData.map((pS, idx) => ({
              id: 'm-import-' + Date.now() + '-' + idx,
              nama: pS.nama || 'Tanpa Nama',
              nis: pS.nis || 'NIS-' + idx,
              kelas: pS.kelas || 'Kelas X',
              gender: pS.gender || 'L',
              kontak: pS.kontak || '',
              catatanKhusus: pS.catatanKhusus || '',
              foto: ''
            }));

            onImportComplete(finalStudents);
            onAddToast(`Berhasil mengimport ${finalStudents.length} murid baru!`, 'success');
            resetImport();
          }, 400);
          return 100;
        }
        return p + 20;
      });
    }, 100);
  };

  return (
    <div className="space-y-6">
      {/* Upload Box area */}
      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-4
            ${isDragging
              ? 'border-primary bg-primary/10 shadow-lg scale-[1.01]' 
              : 'border-slate-300 dark:border-slate-700 bg-white/5 hover:border-primary/50 dark:hover:border-accent/50 hover:bg-white/10'
            }
          `}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />
          <div className="w-16 h-16 rounded-2xl bg-primary/10 dark:bg-accent/10 flex items-center justify-center text-primary dark:text-accent shadow-md">
            <Upload className="w-8 h-8 animate-bounce" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">
              Upload File Spreadsheet Murid
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Tarik & lepas file Excel/CSV siswa di sini, atau klik untuk memilih file dari komputer Anda.
            </p>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-2">
              Mendukung file .xlsx, .xls, .csv hingga maksimal 2MB
            </p>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 space-y-6 animate-scale-up">
          {/* File Card info */}
          <div className="flex items-center justify-between p-4 bg-primary/5 dark:bg-white/5 rounded-xl border border-primary/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate max-w-xs md:max-w-md">
                  {file.name}
                </p>
                <p className="text-xs text-slate-400 font-mono">
                  {(file.size / 1024).toFixed(1)} KB • {rawData.length} baris terdeteksi
                </p>
              </div>
            </div>
            
            <button
              onClick={resetImport}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors cursor-pointer"
            >
              Batalkan
            </button>
          </div>

          {/* Table mapping configuration */}
          <div className="space-y-4">
            <div>
              <h4 className="font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-primary" /> Pengaturan Mapping Kolom
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Petakan kolom dari file Excel Anda dengan field target aplikasi kami.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.keys(mapping).map((field) => {
                const isRequired = field === 'nama';
                return (
                  <div key={field} className="space-y-1 bg-white/5 dark:bg-slate-900/20 p-3 rounded-xl border border-slate-300/30 dark:border-white/5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 capitalize flex items-center justify-between">
                      <span>{field.replace(/([A-Z])/g, ' $1')}</span>
                      {isRequired && <span className="text-[10px] bg-rose-500/10 text-rose-500 px-1.5 py-0.5 rounded">Wajib</span>}
                    </label>
                    <select
                      value={mapping[field as keyof typeof mapping]}
                      onChange={(e) => handleMappingChange(field as keyof typeof mapping, e.target.value)}
                      className="w-full text-xs font-medium p-2.5 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/10 dark:text-white focus:outline-none"
                    >
                      <option value="">-- Abaikan / Kosong --</option>
                      {headers.map((h, idx) => (
                        <option key={idx} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleGeneratePreview}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/10 cursor-pointer"
              >
                <Eye className="w-4 h-4" /> Generate Preview Data
              </button>
            </div>
          </div>

          {/* Import Preview Area */}
          {previewData.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary" /> Preview Data ({previewData.length} Murid)
                </h4>
                <p className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Valid & Siap Diimport
                </p>
              </div>

              {/* Scrollable preview table */}
              <div className="border border-slate-300/40 dark:border-white/5 rounded-xl overflow-hidden max-h-60 overflow-y-auto bg-white/5 dark:bg-black/20">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-200/50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-350 uppercase tracking-wider font-bold">
                    <tr>
                      <th className="p-3">Nama</th>
                      <th className="p-3 text-center">JK</th>
                      <th className="p-3">NIS</th>
                      <th className="p-3">Kelas</th>
                      <th className="p-3">Kontak</th>
                      <th className="p-3">Catatan Khusus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-slate-700 dark:text-slate-300">
                    {previewData.map((row, index) => (
                      <tr key={index} className="hover:bg-white/5">
                        <td className="p-3 font-semibold dark:text-white">{row.nama}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${row.gender === 'L' ? 'bg-sky-400/10 text-sky-500' : 'bg-pink-400/10 text-pink-500'}`}>
                            {row.gender}
                          </span>
                        </td>
                        <td className="p-3 font-mono">{row.nis || '-'}</td>
                        <td className="p-3 font-medium">{row.kelas || '-'}</td>
                        <td className="p-3 font-mono">{row.kontak || '-'}</td>
                        <td className="p-3 truncate max-w-xs">{row.catatanKhusus || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Progress and Execute Buttons */}
              {progress !== null ? (
                <div className="space-y-2 pt-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>Mengeksekusi import database...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={handleImportExecute}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md shadow-emerald-500/20 transform hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    Simpan & Import Roster Ini <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

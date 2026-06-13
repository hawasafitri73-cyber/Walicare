/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Edit3, 
  PenTool, 
  Upload, 
  Award,
  BookOpen,
  Layout,
  Layers,
  CheckCircle2,
  Calendar,
  Briefcase,
  User,
  MapPin,
  Flame,
  ArrowRight
} from 'lucide-react';
import { Student, CatatanPerkembangan, GeneralSettings, Pertemuan } from '../types';

interface ReportViewProps {
  students: Student[];
  catatans: CatatanPerkembangan[];
  pertemuans: Pertemuan[];
  settings: GeneralSettings;
  onUpdateSettings: (settings: GeneralSettings) => void;
  onAddToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

type TabType = 'all' | 'cover' | 'sop1' | 'sop2' | 'lampiranA' | 'lampiranB' | 'lampiranC' | 'lampiranD';

export const ReportView: React.FC<ReportViewProps> = ({
  students,
  catatans,
  pertemuans,
  settings,
  onUpdateSettings,
  onAddToast
}) => {
  // Retrieve the first detected class, defaulting to 'Kelas 22' or 'X-MIPA-1'
  const classesList = useMemo(() => {
    const list = new Set(students.map(s => s.kelas).filter(Boolean));
    return list.size > 0 ? Array.from(list).sort() : ['Kelas 22'];
  }, [students]);

  const [filterClass, setFilterClass] = useState<string>(() => {
    return classesList.includes('Kelas 22') ? 'Kelas 22' : classesList[0];
  });

  const [activePreviewTab, setActivePreviewTab] = useState<TabType>('all');
  const [activeLampiranBStudentId, setActiveLampiranBStudentId] = useState<string>('');

  // Signature Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasCanvasSignature, setHasCanvasSignature] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Editable settings states
  const [namaSekolah, setNamaSekolah] = useState(settings.namaSekolah || 'SMA Negeri 03 Bombana');
  const [tahunAjaran, setTahunAjaran] = useState(settings.tahunAjaran || '2025/2026');
  const [jenjang, setJenjang] = useState<'SMP' | 'SMA' | 'SMK'>(settings.jenjang || 'SMA');
  const [namaGuru, setNamaGuru] = useState(settings.namaGuru || 'Hawa Safitri, S.Pd.');
  const [nipGuru, setNipGuru] = useState(settings.nipGuru || '');
  const [temuanUmum, setTemuanUmum] = useState(settings.temuanUmum || '');
  const [rekomendasi, setRekomendasi] = useState(settings.rekomendasi || '');
  const [teacherPhoto, setTeacherPhoto] = useState(settings.fotoGuru || '');
  const [tandaTangan, setTandaTangan] = useState(settings.tandaTangan || '');
  const [customCover, setCustomCover] = useState(settings.fotoCover || '');

  const [showCanvasPad, setShowCanvasPad] = useState(false);

  // Sync inputs with settings updates
  useEffect(() => {
    if (settings) {
      if (settings.namaSekolah) setNamaSekolah(settings.namaSekolah);
      if (settings.tahunAjaran) setTahunAjaran(settings.tahunAjaran);
      if (settings.jenjang) setJenjang(settings.jenjang);
      if (settings.namaGuru) setNamaGuru(settings.namaGuru);
      // Allow empty string to sync as well
      setNipGuru(settings.nipGuru !== undefined ? settings.nipGuru : '');
      if (settings.temuanUmum) setTemuanUmum(settings.temuanUmum);
      if (settings.rekomendasi) setRekomendasi(settings.rekomendasi);
      if (settings.fotoGuru) setTeacherPhoto(settings.fotoGuru);
      if (settings.tandaTangan) setTandaTangan(settings.tandaTangan);
      if (settings.fotoCover !== undefined) setCustomCover(settings.fotoCover || '');
    }
  }, [settings]);

  // Students belonging to the current filtered class
  const classStudents = useMemo(() => {
    return students.filter(s => s.kelas === filterClass);
  }, [students, filterClass]);

  // Select first student as active for Lampiran B preview in screen mode
  useEffect(() => {
    if (classStudents.length > 0 && !activeLampiranBStudentId) {
      setActiveLampiranBStudentId('all');
    }
  }, [classStudents, activeLampiranBStudentId]);

  // Get Catatan Perkembangan map for quick retrieval
  const studentCatatanMap = useMemo(() => {
    const map: { [studentId: string]: CatatanPerkembangan } = {};
    catatans.forEach(c => {
      // Keep the most recent record per student
      const existing = map[c.studentId];
      if (!existing || c.bulan.localeCompare(existing.bulan) > 0) {
        map[c.studentId] = c;
      }
    });
    return map;
  }, [catatans]);

  // Get Pertemuan entries for the filtered class students
  const classMeetings = useMemo(() => {
    const studentIds = new Set(classStudents.map(s => s.id));
    return pertemuans
      .filter(p => studentIds.has(p.studentId))
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [pertemuans, classStudents]);

  // Dynamic monthly aggregates for Lampiran D
  const monthlyRecapData = useMemo(() => {
    const counts: { [monthKey: string]: { count: number; format: string; presence: string } } = {};
    
    classMeetings.forEach(m => {
      // Extract YYYY-MM
      const monthPart = m.tanggal.substring(0, 7);
      if (!counts[monthPart]) {
        counts[monthPart] = { count: 0, format: 'Individu', presence: '100%' };
      }
      counts[monthPart].count += 1;
    });

    // If empty, seed current bimbingan months for display elegance
    const months = Object.keys(counts).sort();
    if (months.length === 0) {
      return [
        { monthFull: 'Juni 2026', count: classMeetings.length || 2, format: 'Individu', presence: '100%' },
        { monthFull: 'Mei 2026', count: 0, format: 'Individu', presence: '100%' }
      ];
    }

    const monthNamesId: { [key: string]: string } = {
      '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
      '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
      '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
    };

    return months.map(m => {
      const [year, month] = m.split('-');
      const monthFull = `${monthNamesId[month] || month} ${year}`;
      return {
        monthFull,
        count: counts[m].count,
        format: counts[m].count > 3 ? 'Individu / Kelompok' : 'Individu',
        presence: '100%'
      };
    });
  }, [classMeetings]);

  const handleSaveSettings = () => {
    const updated: GeneralSettings = {
      namaSekolah,
      tahunAjaran,
      jenjang,
      namaGuru,
      nipGuru,
      fotoGuru: teacherPhoto,
      tandaTangan,
      fotoCover: customCover,
      temuanUmum,
      rekomendasi
    };
    onUpdateSettings(updated);
    onAddToast('Konfigurasi Dossier resmi berhasil diperbarui!', 'success');
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onAddToast('Ukuran file cover maksimal 2MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setCustomCover(event.target?.result as string);
      onAddToast('Cover custom berhasil diunggah! Ingat untuk menyimpan konfigurasi.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleCoverRemove = () => {
    setCustomCover('');
    onAddToast('Cover custom dihapus, kembali ke template standar. Ingat untuk menyimpan konfigurasi.', 'info');
  };

  // Canvas Hand Drawing setup
  useEffect(() => {
    if (showCanvasPad) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.strokeStyle = '#1e3a8a'; // Sharp elegant blue ink
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        }
      }
    }
  }, [showCanvasPad]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = ('clientX' in e) ? e.clientX - rect.left : e.touches[0].clientX - rect.left;
    const y = ('clientY' in e) ? e.clientY - rect.top : e.touches[0].clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasCanvasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('clientX' in e) ? e.clientX - rect.left : e.touches[0].clientX - rect.left;
    const y = ('clientY' in e) ? e.clientY - rect.top : e.touches[0].clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasCanvasSignature(false);
    }
  };

  const saveCanvasSignature = () => {
    const canvas = canvasRef.current;
    if (canvas && hasCanvasSignature) {
      const dataUrl = canvas.toDataURL('image/png');
      setTandaTangan(dataUrl);
      setShowCanvasPad(false);
      onAddToast('Tanda tangan digital berhasil dimasukkan!', 'success');
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 150 * 1024) {
      onAddToast('Ukuran file tanda tangan maksimal 150KB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setTandaTangan(event.target?.result as string);
      onAddToast('Tanda tangan berhasil diunggah!', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleTeacherPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setTeacherPhoto(event.target?.result as string);
      onAddToast('Selesai mengatur foto profil Guru Wali!', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadWord = () => {
    // Generate styled HTML document compatible with MS Word
    const today = getTodayString();
    const kota = namaSekolah.toLowerCase().includes('bombana') ? 'Rumbia' : 'Jakarta';
    
    // We compose a full document with standard styles
    let htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Laporan Guru Wali Kelas - ${namaSekolah}</title>
        <style>
          @page {
            size: 21.5cm 33.0cm; /* F4 paper dimensions in cm */
            margin: 2.0cm 2.0cm 2.5cm 2.0cm;
          }
          body {
            font-family: 'Arial', 'Helvetica Neue', sans-serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #333333;
          }
          h1 {
            font-size: 24pt;
            font-weight: bold;
            color: #1e3a8a;
            margin-bottom: 5px;
          }
          h2 {
            font-size: 16pt;
            font-weight: bold;
            color: #2c3e50;
            margin-top: 20px;
            margin-bottom: 10px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
          }
          h3 {
            font-size: 13pt;
            font-weight: bold;
            color: #475569;
            margin-top: 15px;
            margin-bottom: 8px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 15px;
          }
          th {
            background-color: #f1f5f9;
            color: #1e293b;
            font-weight: bold;
            text-align: left;
            padding: 8px;
            border: 1px solid #cbd5e1;
            font-size: 10pt;
          }
          td {
            padding: 8px;
            border: 1px solid #cbd5e1;
            font-size: 10pt;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .badge {
            background-color: #f1f5f9;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 9pt;
          }
          .section-block {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          .page-break {
            page-break-after: always;
          }
          .signature-container {
            margin-top: 40px;
            text-align: right;
            page-break-inside: avoid;
          }
          .signature-box {
            display: inline-block;
            width: 250px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <!-- PAGE 1: COVER -->
        <div style="text-align: center; padding-top: 150px;" class="page-break">
          <div style="font-size: 28pt; font-weight: bold; color: #1e3a8a; text-transform: uppercase;">LAPORAN GURU WALI</div>
          <div style="font-size: 16pt; font-weight: bold; color: #475569; margin-top: 20px;">TAHUN PELAJARAN ${tahunAjaran}</div>
          <div style="font-size: 14pt; margin-top: 50px;">Rombongan Belajar: <b>${filterClass}</b></div>
          <div style="font-size: 16pt; font-weight: bold; color: #1e3a8a; margin-top: 10px;">${namaSekolah}</div>
          <div style="font-size: 11pt; color: #64748b; margin-top: 5px;">Jenjang: ${jenjang}</div>
          
          <div style="margin-top: 150px; font-size: 11pt; text-align: center;">
            <p>Disusun Oleh:</p>
            <p style="font-size: 14pt; font-weight: bold; text-decoration: underline; margin-top: 5px;">${formatSignatureName(namaGuru)}</p>
            ${nipGuru && nipGuru.trim() !== '' && nipGuru.trim() !== '-' ? `<p style="font-size: 10pt; color: #64748b; margin-top: 2px;">NIP. ${nipGuru}</p>` : ''}
          </div>
        </div>

        <!-- PAGE 2: STANDAR GURU WALI (I-IV) -->
        <div class="page-break">
          <h2>I. Standar Operasional Prosedur Guru Wali Kelas (SOP)</h2>
          
          <h3>1. Hubungan Formal Sosial</h3>
          <p>Guru wali memposisikan diri sebagai konselor asisten yang membina hubungan kekeluargaan, mengamati, dan mengayomi seluruh murid dalam rombongan belajar demi menciptakan lingkungan yang adaptif dan suportif.</p>
          
          <h3>2. Monitoring & Bimbingan Emosional</h3>
          <p>Mengadakan pemantauan berkala dan intervensi emosional melalui dialog tatap muka terarah demi mereduksi gejala stress akademik dan mendeteksi penurunan minat belajar murid.</p>

          <h3>3. Tata Kelola Dokumentasi Dossier</h3>
          <p>Mencatat rekap bimbingan di berkas Dossier digital secara rapi untuk menjadi rujukan resmi sekolah, orang tua, dan instansi bimbingan lanjutan jika dibutuhkan.</p>

          <h3>4. Pelaporan Tindak Lanjut</h3>
          <p>Melakukan analisis berkala hasil observasi dan memberikan rekomendasi tindak lanjut kepada tim bimbingan konseling dan pimpinan tingkat satuan pendidikan.</p>
        </div>

        <!-- PAGE 3: DAFTAR MURID -->
        <div class="page-break">
          <h2>II. Lampiran A: Daftar Anggota Rombongan Belajar</h2>
          <p>Berikut adalah seluruh murid terdaftar dalam rombongan bimbingan kelas <b>${filterClass}</b>:</p>
          <table>
            <thead>
              <tr>
                <th width="5%" class="text-center font-bold">No</th>
                <th width="20%" class="font-bold">NISN</th>
                <th width="50%" class="font-bold">Nama Lengkap</th>
                <th width="25%" class="text-center font-bold">L/P</th>
              </tr>
            </thead>
            <tbody>
               ${classStudents.map((s, idx) => `
                <tr>
                  <td class="text-center">${idx + 1}</td>
                  <td>${s.nis}</td>
                  <td class="font-bold">${s.nama}</td>
                  <td class="text-center">${s.gender}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- PAGE 4: CATATAN BULANAN -->
        <div class="page-break">
          <h2>III. Lampiran B: Catatan Perkembangan Karakter & Akademik Murid</h2>
          <p>Rincian perkembangan bulanan murid berdasarkan observasi wali bimbingan:</p>
          ${classStudents.map((s) => {
            const c = studentCatatanMap[s.id] || {
              sosialEmosional: 'Baik',
              akademik: 'Sangat Baik',
              minatBakat: 'Konsisten',
              kesehatan: { sakit: 0, izin: 0, tanpaKeterangan: 0 }
            };
            return `
              <div class="section-block" style="border: 1px solid #cbd5e1; padding: 12px; margin-bottom: 20px;">
                <h3 style="margin-top: 0; color: #1e3a8a; border-bottom: 1px dashed #cbd5e1; padding-bottom: 4px;">${s.nama} (${s.nis})</h3>
                <p><b>Sosial & Emosional:</b> ${c.sosialEmosional}</p>
                <p><b>Perkembangan Akademik:</b> ${c.akademik}</p>
                <p><b>Minat & Bakat:</b> ${c.minatBakat}</p>
                <p><b>Kehadiran:</b> Sakit: ${c.kesehatan?.sakit || 0} hari | Izin: ${c.kesehatan?.izin || 0} hari | Alpa: ${c.kesehatan?.tanpaKeterangan || 0} hari</p>
              </div>
            `;
          }).join('')}
        </div>

        <!-- PAGE 5: REKAP PERTEMUAN -->
        <div class="page-break">
          <h2>IV. Lampiran C: Log Bukti Pertemuan Bimbingan</h2>
          <p>Rekam riwayat bimbingan individu maupun kelompok:</p>
          <table>
            <thead>
              <tr>
                <th width="15%" class="font-bold">Tanggal</th>
                <th width="25%" class="font-bold">Nama Murid</th>
                <th width="30%" class="font-bold">Topik Bahasan</th>
                <th width="30%" class="font-bold">Tindak Lanjut</th>
              </tr>
            </thead>
            <tbody>
              ${classMeetings.map((m) => {
                const s = students.find(stud => stud.id === m.studentId);
                return `
                  <tr>
                    <td>${m.tanggal}</td>
                    <td class="font-bold">${s ? s.nama : 'Murid'}</td>
                    <td>${m.topik}</td>
                    <td>${m.tindakLanjut}</td>
                  </tr>
                `;
              }).join('')}
              ${classMeetings.length === 0 ? `<tr><td colspan="4" class="text-center" style="color: #64748b; font-style: italic;">Belum ada pertemuan bimbingan yang tercatat.</td></tr>` : ''}
            </tbody>
          </table>
        </div>

        <!-- PAGE 6: REKOMENDASI WALI KELAS -->
        <div>
          <h2>V. Lampiran D: Evaluasi Menyeluruh & Rekomendasi Terpadu</h2>
          
          <div class="section-block">
            <h3>1. Temuan Umum Wali Kelas:</h3>
            <p style="background-color: #f8fafc; padding: 10px; border-left: 4px solid #92a8d1; font-style: italic;">
              ${temuanUmum || 'Seluruh murid di rombongan belajar menunjukkan keaktifan bimbingan mandiri dengan tingkat kepatuhan karakter yang luar biasa.'}
            </p>
          </div>

          <div class="section-block">
            <h3>2. Rekomendasi Tindak Lanjut:</h3>
            <p style="background-color: #f8fafc; padding: 10px; border-left: 4px solid #f7cac9; font-style: italic;">
              ${rekomendasi || 'Melanjutkan pembinaan kelompok belajar berbasis solidaritas dan monitoring berkala menjelang akhir semester.'}
            </p>
          </div>

          <!-- SIGNATURES -->
          <div class="signature-container">
            <div class="signature-box">
              <p>${kota}, ${today}</p>
              <p style="font-weight: bold; margin-bottom: 50px;">Mengetahui, Guru Wali Kelas</p>
              
              <p style="font-weight: bold; text-decoration: underline;">${formatSignatureName(namaGuru)}</p>
              ${nipGuru && nipGuru.trim() !== '' && nipGuru.trim() !== '-' ? `<p style="font-size: 9pt; color: #64748b; margin: 0;">NIP. ${nipGuru}</p>` : ''}
            </div>
          </div>
        </div>

      </body>
      </html>
    `;
    
    // Create element to download
    const blob = new Blob(['\ufeff' + htmlContent], {
      type: 'application/msword;charset=utf-8'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Guru_Wali_SOP_${filterClass.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    onAddToast('Berkas Word (.doc) berhasil diunduh! Dokumen optimal dibuka di Microsoft Word dengan Layout F4.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  // Helper to format teacher name nicely with correct case for academic title
  const formatSignatureName = (name: string) => {
    if (!name) return '';
    let result = name;
    const commaIndex = name.indexOf(',');
    if (commaIndex !== -1) {
      const mainName = name.substring(0, commaIndex).toUpperCase();
      const title = name.substring(commaIndex);
      result = mainName + title;
    } else {
      const spdIndex = name.toLowerCase().indexOf('s.pd');
      if (spdIndex !== -1) {
        const mainName = name.substring(0, spdIndex).toUpperCase();
        const title = name.substring(spdIndex);
        result = mainName + title;
      } else {
        result = name.toUpperCase();
      }
    }
    return result
      .replace(/S\.PD\b/g, 'S.Pd')
      .replace(/S\.Pd\b/g, 'S.Pd')
      .replace(/s\.pd\b/g, 'S.Pd')
      .replace(/S\.PD\./g, 'S.Pd.')
      .replace(/S\.Pd\./g, 'S.Pd.')
      .replace(/s\.pd\./g, 'S.Pd.');
  };

  // Helper date format
  const getTodayString = () => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('id-ID', options);
  };

  return (
    <div className="space-y-8 no-print-bg">
      {/* Dynamic PRINT STYLES rules injected */}
      <style>{`
        @media print {
          @page {
            size: 215mm 330mm; /* Standard F4 Folio Dimensions */
            margin: 10mm 15mm;
          }
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-area {
            width: 100% !important;
            max-width: none !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }
          .print-page {
            width: 185mm !important; /* Perfect print width for F4 with margins */
            min-height: 295mm !important; /* Proportional print height for F4 */
            height: auto !important;
            page-break-after: always !important;
            page-break-inside: avoid !important;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 auto !important;
            padding: 15mm 15mm 18mm 15mm !important;
            position: relative !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Top Banner Control bar for Reports */}
      <div className="p-4 rounded-2xl bg-white border border-[#92A8D1]/30 flex flex-col md:flex-row items-center justify-between gap-4 no-print shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#92A8D1]/20 flex items-center justify-center text-slate-800">
              <FileText className="w-4 h-4 text-[#92A8D1]" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 block leading-tight">Grup Rombel</span>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer border-b border-transparent focus:border-[#92A8D1] py-0.5"
              >
                {classesList.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block" />

          {/* Tab Selector Button Group */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'all', label: 'Buku Dokumen Lengkap (1-7)' },
              { id: 'cover', label: '1. Cover' },
              { id: 'sop1', label: '2. SOP (I-IV)' },
              { id: 'sop2', label: '3. SOP (V-VIII)' },
              { id: 'lampiranA', label: '4. Lamp. A (Siswa)' },
              { id: 'lampiranB', label: '5. Lamp. B (Profil)' },
              { id: 'lampiranC', label: '6. Lamp. C (Bimbingan)' },
              { id: 'lampiranD', label: '7. Lamp. D (Semester)' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActivePreviewTab(tab.id as TabType)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activePreviewTab === tab.id 
                    ? 'bg-white text-slate-800 shadow-sm border border-slate-200' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadWord}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-md transition-colors cursor-pointer"
          >
            <span className="font-bold">📘 Unduh Word (.doc)</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#92A8D1] hover:bg-[#7F97C4] text-white shadow-md transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak / Ekspor PDF Resmi
          </button>
        </div>
      </div>

      {/* Grid: Editor Panel left (no-print) & Live Document Preview (printable) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Editor Settings Form (xl:col-span-4) */}
        <div className="xl:col-span-4 space-y-6 no-print">
          <div className="p-6 rounded-2xl bg-white border border-[#92A8D1]/30 space-y-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#92A8D1]" />
                <h3 className="font-display font-black text-slate-800 text-base">
                  Isian Pengaturan Laporan
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">Data di bawah ini akan tercetak dinamis ke dalam kop, isi SOP, serta lembar bimbingan resmi.</p>
            </div>

            <div className="space-y-4 text-xs">
              
              {/* School metadata */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Satuan Pendidikan</label>
                  <input
                    type="text"
                    value={namaSekolah}
                    onChange={(e) => setNamaSekolah(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#92A8D1] bg-slate-50 font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Tahun Ajaran</label>
                  <input
                    type="text"
                    value={tahunAjaran}
                    onChange={(e) => setTahunAjaran(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#92A8D1] bg-slate-50 font-bold"
                  />
                </div>
              </div>

              {/* Jenjang Select */}
              <div className="space-y-1">
                <label className="font-bold text-slate-600">Jenjang Pendidikan</label>
                <div className="flex gap-2">
                  {['SMP', 'SMA', 'SMK'].map(j => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => setJenjang(j as 'SMP' | 'SMA' | 'SMK')}
                      className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        jenjang === j 
                          ? 'bg-[#92A8D1]/10 border-[#92A8D1] text-slate-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                </div>
              </div>

              {/* Teacher credentials */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">Nama Guru Wali</label>
                  <input
                    type="text"
                    value={namaGuru}
                    onChange={(e) => setNamaGuru(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#92A8D1] bg-slate-50 font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-600">NIP Guru Wali</label>
                  <input
                    type="text"
                    value={nipGuru}
                    onChange={(e) => setNipGuru(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#92A8D1] bg-slate-50 font-bold"
                  />
                </div>
              </div>

              {/* Upload Foto Guru, TTD, & Custom Cover uploads */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                {/* 1. Foto Profil */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Foto Profil Wali Kelas</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => document.getElementById('teacher-photo-loader')?.click()}
                      className="p-2 px-4 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-2 cursor-pointer text-xs bg-white text-center font-bold transition-all"
                    >
                      <Upload className="w-4 h-4 text-[#92A8D1]" />
                      <span>Unggah Foto Profil Guru</span>
                    </button>
                    {teacherPhoto && (
                      <div className="flex items-center gap-2">
                        <img src={teacherPhoto} alt="Profil" className="w-8 h-8 rounded-full border border-slate-200 object-cover" />
                        <button 
                          type="button" 
                          onClick={() => setTeacherPhoto('')} 
                          className="text-[10px] text-red-500 hover:underline font-bold"
                        >
                          Hapus Foto
                        </button>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      id="teacher-photo-loader"
                      className="hidden"
                      onChange={handleTeacherPhotoUpload}
                    />
                  </div>
                </div>

                {/* 2. Tanda Tangan */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Tanda Tangan Resmi (TTD)</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => document.getElementById('sig-photo-loader')?.click()}
                      className="p-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700 flex flex-col items-center justify-center gap-1 cursor-pointer text-xs bg-white text-center font-bold transition-all"
                    >
                      <Upload className="w-4 h-4 text-[#92A8D1]" />
                      <span className="font-bold">Unggah Foto TTD (Scan/Gambar)</span>
                    </button>
                    <input 
                      type="file" 
                      accept="image/*" 
                      id="sig-photo-loader"
                      className="hidden" 
                      onChange={handleSignatureUpload} 
                    />

                    <button
                      type="button"
                      onClick={() => setShowCanvasPad(true)}
                      className="p-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700 flex flex-col items-center justify-center gap-1 cursor-pointer text-xs bg-white text-center font-bold transition-all"
                    >
                      <PenTool className="w-4 h-4 text-[#F4B3C2]" />
                      <span>Gambar TTD Digital</span>
                    </button>
                  </div>
                  {tandaTangan && (
                    <div className="p-2 border border-slate-150 rounded-lg flex items-center justify-between bg-slate-50/50 mt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-emerald-600 bg-emerald-55 px-2 py-0.5 rounded-full font-bold">✓ TTD Aktif</span>
                        <img src={tandaTangan} alt="Preview TTD" className="h-6 object-contain mix-blend-multiply" />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setTandaTangan('')} 
                        className="text-[10px] text-red-500 hover:underline font-semibold"
                      >
                        Hapus TTD
                      </button>
                    </div>
                  )}
                </div>

                {/* 3. Custom Cover */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-600 block uppercase tracking-wider">Custom Background Cover</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => document.getElementById('cover-photo-loader')?.click()}
                      className="p-2 px-4 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-2 cursor-pointer text-xs bg-white text-center font-bold transition-all"
                    >
                      <Upload className="w-4 h-4 text-[#92A8D1]" />
                      <span>Unggah Gambar Cover</span>
                    </button>
                    {customCover && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-emerald-600 bg-emerald-55 px-2 py-0.5 rounded-full font-bold">✓ Cover Aktif</span>
                        <button 
                          type="button" 
                          onClick={handleCoverRemove} 
                          className="text-[10px] text-red-500 hover:underline font-bold"
                        >
                          Kembalikan Default
                        </button>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      id="cover-photo-loader"
                      className="hidden"
                      onChange={handleCoverUpload}
                    />
                  </div>
                </div>
              </div>

              {/* Canvas signature popup modal inside configurator for easier usage */}
              {showCanvasPad && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 relative">
                  <div className="flex items-center justify-between border-b pb-1.5">
                    <span className="font-bold text-slate-700 text-xs">Papan Tanda Tangan Digital</span>
                    <button onClick={() => setShowCanvasPad(false)} className="text-xs text-rose-500 font-bold cursor-pointer">Batal</button>
                  </div>
                  
                  <canvas
                    ref={canvasRef}
                    width={220}
                    height={100}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-24 bg-white rounded-lg border border-slate-300 cursor-crosshair touch-none shadow-inner"
                  />
                  <div className="flex justify-end gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="px-2.5 py-1.5 bg-slate-200 text-slate-650 font-bold rounded cursor-pointer"
                    >
                      Bersihkan
                    </button>
                    <button
                      type="button"
                      onClick={saveCanvasSignature}
                      className="px-2.5 py-1.5 bg-[#92A8D1] text-white font-bold rounded cursor-pointer animate-pulse-slow"
                    >
                      Terapkan TTD
                    </button>
                  </div>
                </div>
              )}

              {/* Editable summary Rich text fields */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">2. Ringkasan Temuan Umum (Dihimpun Ke Laporan D)</label>
                  <textarea
                    value={temuanUmum}
                    onChange={(e) => setTemuanUmum(e.target.value)}
                    rows={3}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 resize-none focus:outline-none focus:ring-1 focus:ring-[#92A8D1] font-semibold text-slate-700 bg-slate-50"
                    placeholder="Contoh: Secara umum perkembangan rombel sangat luar biasa, murid bimbingan responsif..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 block">3. Rekomendasi Tindak Lanjut (Dihimpun Ke Laporan D)</label>
                  <textarea
                    value={rekomendasi}
                    onChange={(e) => setRekomendasi(e.target.value)}
                    rows={3}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 resize-none focus:outline-none focus:ring-1 focus:ring-[#92A8D1] font-semibold text-slate-700 bg-slate-50"
                    placeholder="Contoh: Mengagendakan tutor sebaya, menjalin silaturahmi berkala dengan wali..."
                  />
                </div>
              </div>

              {/* Save Configuration Trigger */}
              <button
                type="button"
                onClick={handleSaveSettings}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-md mt-4 transition-colors cursor-pointer"
              >
                Simpan & Update Blueprint
              </button>

            </div>
          </div>
        </div>

        {/* Live Document Preview Panel (xl:col-span-8) */}
        <div className="xl:col-span-8 space-y-8 print-area">
          {/* Active Preview Info Banner */}
          <div className="no-print p-4 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-850 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#92A8D1] flex-shrink-0 animate-bounce" />
            <div>
              <p className="font-bold">Mode Preview: Laporan Berstandar SOP Guru Wali Kelas</p>
              <p className="text-slate-500 font-medium">Buku laporan ini secara otomatis mendeteksi total <span className="font-bold text-slate-800">{classStudents.length}</span> siswa di <span className="font-bold text-slate-800">{filterClass}</span>. Saat dicetak, layout akan tersusun rapi per halaman secara otomatis.</p>
            </div>
          </div>

          {/* ============================================== */}
          {/* PAGE 1: COVER PAGE                             */}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'cover') && (
            <div className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 overflow-hidden flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm">
              {/* Custom Cover Canvas Background */}
              {customCover ? (
                <div className="absolute inset-0 z-0 pointer-events-none">
                  <img src={customCover} alt="Custom Cover Background" className="w-full h-full object-cover" />
                  {/* Smooth backdrop for typographic contrast */}
                  <div className="absolute inset-0 bg-white/75 backdrop-blur-[0.5px]" />
                </div>
              ) : (
                <>
                  {/* Decorative Diagonal Pastel Seventeen Ribbons */}
                  <div className="absolute top-0 right-0 w-48 h-48 bg-[#92A8D1] rotate-45 transform translate-x-12 -translate-y-12 opacity-90 select-none pointer-events-none" />
                  <div className="absolute top-12 right-0 w-32 h-32 bg-[#F7CAC9] rotate-45 transform translate-x-12 -translate-y-8 opacity-90 select-none pointer-events-none" />
                  
                  <div className="absolute bottom-0 left-0 w-64 h-24 bg-gradient-to-r from-[#92A8D1]/40 to-[#F7CAC9]/40 transform -skew-y-6 select-none pointer-events-none" />
                </>
              )}

              {/* Title Section */}
              <div className="pt-12 space-y-6">
                <div className="space-y-2">
                  <div className="w-16 h-2 bg-gradient-to-r from-[#92A8D1] to-[#F4B3C2] rounded" />
                  <h1 className="font-display font-black text-slate-850 uppercase text-5xl md:text-[54px] tracking-tight leading-[1.05]">
                    Laporan<br/>
                    Guru Wali
                  </h1>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-mono tracking-[0.25em] text-slate-500 uppercase font-bold">
                    TAHUN PELAJARAN
                  </p>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                    {tahunAjaran}
                  </h3>
                </div>
              </div>

              {/* Central Circle Collage of Active Students */}
              <div className="flex justify-center items-center py-8 relative">
                <div className="w-72 h-72 rounded-full border-4 border-double border-slate-200 flex items-center justify-center bg-slate-50/50 relative overflow-hidden shadow-inner">
                  {/* Overlay text */}
                  <div className="text-center z-10 p-6">
                    <p className="text-[10px] font-mono tracking-widest text-[#92A8D1] uppercase font-bold">Kategori Rombel</p>
                    <h4 className="text-3xl font-black text-slate-800 uppercase mt-1">
                      {filterClass}
                    </h4>
                    <p className="text-xs text-slate-500 font-bold uppercase mt-2">
                      {namaSekolah}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white shadow-sm border border-slate-100">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">
                        {classStudents.length} Peserta Didik
                      </span>
                    </div>
                  </div>
                  
                  {/* Ambient graphic soft watercolor pattern */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#F7CAC9]/40 via-transparent to-[#92A8D1]/40 opacity-70" />
                </div>
              </div>

              {/* Under-signing Identity */}
              <div className="border-t border-slate-250/50 pt-8 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-black">
                    Disusun Oleh :
                  </p>
                  <h5 className="font-display font-black text-base text-slate-800 leading-tight mt-1">
                    {formatSignatureName(namaGuru)}
                  </h5>
                  {nipGuru && nipGuru.trim() !== '' && nipGuru.trim() !== '-' && (
                    <p className="text-xs text-slate-500 font-mono mt-0.5">NIP. {nipGuru}</p>
                  )}
                </div>

                {/* Elegant subtle brand label */}
                <span className="text-[10px] font-mono tracking-widest text-[#92A8D1] font-bold border-l-2 border-[#92A8D1] pl-2 uppercase">
                  SOP-GW-{jenjang}
                </span>
              </div>
            </div>
          )}

          {/* ============================================== */}
          {/* PAGE 2: STANDAR OPERASIONAL PROSEDUR (I-IV)   */}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'sop1') && (
            <div className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm leading-relaxed">
              {/* Document Header Bar */}
              <div className="flex items-center justify-between border-b pb-4 mb-4 select-none">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-widest">
                  Laporan Guru Wali • SOP Pendampingan
                </span>
                <span className="text-[10px] font-mono text-slate-400 font-bold">
                  SOP-GW-01
                </span>
              </div>

              <div>
                <h2 className="font-display font-black text-center text-xl text-slate-900 uppercase tracking-wider mb-2">
                  STANDAR OPERASIONAL PROSEDUR (SOP)<br/>
                  GURU WALI
                </h2>
                
                {/* Meta details */}
                <div className="max-w-md mx-auto bg-slate-50 border p-3 rounded-lg text-xs space-y-1 my-4">
                  <div className="grid grid-cols-12">
                    <span className="col-span-4 font-bold text-slate-500">Satuan Pendidikan</span>
                    <span className="col-span-8 font-extrabold text-slate-800">: {namaSekolah}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-4 font-bold text-slate-500">Jenjang</span>
                    <span className="col-span-8 font-extrabold text-[#92A8D1]">: {jenjang}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-4 font-bold text-slate-500">Tahun Ajaran</span>
                    <span className="col-span-8 font-extrabold text-slate-800">: {tahunAjaran}</span>
                  </div>
                </div>

                {/* Section I */}
                <div className="space-y-2 mt-6">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    I. Dasar Hukum
                  </h3>
                  <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-1 font-medium">
                    <li>Permendikdasmen No. 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru.</li>
                    <li>Pasal 9 ayat (1–5): Penugasan dan ruang lingkup tugas Guru Wali Kelas.</li>
                    <li>Pasal 14: Ekuivalensi tugas Guru Wali setara 2 Jam Pelajaran (JP) per minggu.</li>
                    <li>Pasal 17 dan 18: Penetapan, pelaksanaan, dan penghitungan beban kerja bimbingan resmi.</li>
                  </ol>
                </div>

                {/* Section II */}
                <div className="space-y-2 mt-6">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    II. Pengertian
                  </h3>
                  <p className="text-xs text-slate-700 font-medium">
                    <span className="font-bold">Guru Wali</span> adalah guru mata pelajaran yang diberi tugas dinamis untuk mendampingi kompetensi perkembangan akademik, akhlak karakter, keterampilan, sosial bimbingan, dan kompetensi bugar murid dari saat masuk hingga lulus pada satuan pendidikan yang sama.
                  </p>
                </div>

                {/* Section III */}
                <div className="space-y-2 mt-6">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    III. Tujuan
                  </h3>
                  <p className="text-xs text-slate-650 font-bold italic mb-1">Adapun tujuan mulia bimbingan guru wali kelas yaitu :</p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 font-medium">
                    <li>Menjamin pelaksanaan asuhan pendampingan murid bimbingan secara menyeluruh dan berkesinambungan.</li>
                    <li>Meningkatkan keterlibatan guru dalam pendidikan akhlak rukun dan pengembangan potensi mandiri murid.</li>
                    <li>Memberikan dukungan sistematis terpadu terhadap pertumbuhan akademik dan non-akademik peserta didik bimbingan.</li>
                  </ul>
                </div>

                {/* Section IV */}
                <div className="space-y-2 mt-6 font-medium">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    IV. Ruang Lingkup Tugas
                  </h3>
                  <p className="text-xs text-slate-500 font-bold mb-1">Berdasarkan Regulasi Pasal 9 ayat (2), Guru Wali melaksanakan tugas operasional meliputi:</p>
                  <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-2">
                    <li><strong>Pendampingan Akademik</strong><br/>Membantu murid dalam merancang strategi perencanaan & refleksi belajar mandiri siswa kelas.</li>
                    <li><strong>Pengembangan Kompetensi dan Keterampilan</strong><br/>Mendorong minat bakat tumbuh kembang serta asupan soft skills fungsional.</li>
                    <li><strong>Pembinaan Karakter</strong><br/>Menanamkan integritas moral kedisiplinan, kejujuran berrasio, tanggung jawab sosial, dan rasa empati.</li>
                    <li><strong>Pendampingan Berkelanjutan</strong><br/>Menjadi suporter pendamping murid dari awal hingga garis akhir kelulusan masa belajarnya.</li>
                  </ol>
                </div>
              </div>

              {/* Page Footer */}
              <div className="flex items-center justify-between border-t pt-2 text-[9px] text-slate-400 select-none">
                <span>Dokumen Standar Operasional Prosedur</span>
                <span>Halaman 2</span>
              </div>
            </div>
          )}

          {/* ============================================== */}
          {/* PAGE 3: STANDAR OPERASIONAL PROSEDUR (V-VIII)  */}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'sop2') && (
            <div className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm leading-relaxed">
              <div className="flex items-center justify-between border-b pb-4 mb-4 select-none">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-widest">
                  Laporan Guru Wali • SOP Pendampingan
                </span>
                <span className="text-[10px] font-mono text-slate-400 font-bold">
                  SOP-GW-02
                </span>
              </div>

              <div className="space-y-5">
                {/* Section V */}
                <div className="space-y-3">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    V. Prosedur Pelaksanaan
                  </h3>
                  
                  <div className="space-y-1 pl-1">
                    <p className="text-xs font-bold text-slate-800">1. Penunjukan Guru Wali</p>
                    <ul className="list-disc pl-5 text-xs text-slate-600 space-y-0.5 font-medium">
                      <li>Dilakukan langsung oleh Kepala Sekolah secara definitif (Pasal 18 ayat 1).</li>
                      <li>Dihitung berdasar rasio murid dengan guru bimbingan mata pelajaran (Pasal 18 ayat 2).</li>
                    </ul>
                  </div>

                  <div className="space-y-2 mt-2">
                    <p className="text-xs font-bold text-slate-800">2. Pelaksanaan Tugas & Indikator Roster</p>
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <table className="w-full text-[10px] text-slate-700 text-left">
                        <thead className="bg-[#92A8D1]/10 text-slate-800 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-2 text-center w-8">No</th>
                            <th className="p-2 w-32 border-l">Kegiatan</th>
                            <th className="p-2 border-l">Penjelasan Kerja</th>
                            <th className="p-2 border-l w-28">Waktu/Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium leading-relaxed">
                          <tr>
                            <td className="p-2 text-center font-bold">1</td>
                            <td className="p-2 font-bold border-l">Identifikasi Murid</td>
                            <td className="p-2 border-l text-slate-600">Memahami asal-usul, potensi khusus, sosiologi keluarga, dan tantangan belajarnya.</td>
                            <td className="p-2 border-l text-slate-900 font-semibold bg-[#92A8D1]/5">Awal Tahun Roster</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-center font-bold">2</td>
                            <td className="p-2 font-bold border-l">Penyusunan Rencana</td>
                            <td className="p-2 border-l text-slate-600">Pemberian porsi asuhan bimbingan terarah, selaras dengan profil masing-masing anak.</td>
                            <td className="p-2 border-l text-slate-900 font-semibold bg-[#F7CAC9]/5">Tiap Semester</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-center font-bold">3</td>
                            <td className="p-2 font-bold border-l">Pertemuan Berkala</td>
                            <td className="p-2 border-l text-slate-600">Sesi konseling mandiri privat atau diskusi kelompok melingkar bersama wali roster.</td>
                            <td className="p-2 border-l text-slate-900 font-semibold bg-[#92A8D1]/5">MIN 2x Sebulan</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-center font-bold">4</td>
                            <td className="p-2 font-bold border-l">Kolaborasi BK</td>
                            <td className="p-2 border-l text-slate-600">Rembuk bersama jajaran Guru BK & wali kelas untuk memetakan penanganan siswa klinis.</td>
                            <td className="p-2 border-l text-slate-900 font-semibold bg-[#F7CAC9]/5">Kondisional / SOP</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-center font-bold">5</td>
                            <td className="p-2 font-bold border-l">Laporan Bulanan</td>
                            <td className="p-2 border-l text-slate-600">Pemberitahuan rangkuman asuhan bimbingan berkala mingguan-bulanan kepada komite.</td>
                            <td className="p-2 border-l text-slate-900 font-semibold bg-[#92A8D1]/5">Akhir Bulan</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-center font-bold">6</td>
                            <td className="p-2 font-bold border-l">Arsip & Refleksi</td>
                            <td className="p-2 border-l text-slate-600">Mengunggah dokumentasi, jurnal pertemuan, serta koreksi kemajuan pribadi.</td>
                            <td className="p-2 border-l text-slate-900 font-semibold bg-[#F7CAC9]/5">Berkelanjutan</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Section VI */}
                <div className="space-y-1.5 pt-1">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    VI. Evaluasi dan Pelaporan
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 font-medium">
                    <li>Guru Wali Kelas menyusun rekap evaluasi dossier siswa semesteran yang meliputi: (a) rekap pertemuan kegiatan bimbingan, (b) asupan dossier perkembangan aspek, (c) usulan tindak lanjut wali kelas.</li>
                    <li>Sistem pelaporan dikirim terpadu kepada Wakil Kepala Sekolah Bidang Kesiswaan serta unit Kurikulum untuk rujukan Kenaikan Kelas.</li>
                  </ul>
                </div>

                {/* Section VII */}
                <div className="space-y-1 pt-1">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    VII. Ekuivalensi Beban Kerja
                  </h3>
                  <p className="text-xs text-slate-700 font-medium">
                    Tugas Guru Wali Kelas secara sah <span className="underline font-bold text-slate-900">setara ekuivalen dengan 2 Jam Tatap Muka (2 JP/minggu)</span> merujuk pada regulasi ketetapan Permendikdasmen No. 11 Tahun 2025 Lampiran A.
                  </p>
                </div>

                {/* Section VIII */}
                <div className="space-y-1 pt-1">
                  <h3 className="font-display font-black text-slate-850 text-xs uppercase tracking-wider border-b pb-0.5">
                    VIII. Penutup
                  </h3>
                  <p className="text-xs text-slate-650 italic font-semibold">
                    Ketentuan SOP resmi ini diterbitkan sebagai panduan operasional bimbingan untuk mewujudkan pola asuh yang terstruktur, inklusif, humanis, serta berdampak nyata bagi seluruh siswa binaan murid secara adil dan berkelanjutan.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-2 text-[9px] text-slate-400 select-none">
                <span>Dokumen Standar Operasional Prosedur</span>
                <span>Halaman 3</span>
              </div>
            </div>
          )}

          {/* ============================================== */}
          {/* PAGE 4: LAMPIRAN A - IDENTITAS MURID DAMPINGAN */}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'lampiranA') && (
            <div className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm">
              <div className="flex items-center justify-between border-b pb-4 mb-4 select-none">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-widest">
                  Lampiran A • Laporan Guru Wali
                </span>
                <span className="text-[10px] font-mono text-[#92A8D1] font-bold">
                  Format Identitas Dampingan
                </span>
              </div>

              <div className="flex-1 space-y-4">
                <div className="text-center">
                  <h2 className="font-display font-black text-base text-slate-850 uppercase tracking-widest leading-normal">
                    LAMPIRAN A: FORMAT IDENTITAS MURID DAMPINGAN
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">Rombel Kelas Binaan: <span className="font-bold text-slate-800">{filterClass}</span> • {namaSekolah}</p>
                </div>

                {/* Students Identity Table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden mt-6">
                  <table className="w-full text-[10px] text-slate-700 text-left">
                    <thead className="bg-[#92A8D1]/10 text-slate-800 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-2 text-center w-8">No</th>
                        <th className="p-2 w-44 border-l">Nama Lengkap Murid</th>
                        <th className="p-2 text-center w-16 border-l">NIS/NISN</th>
                        <th className="p-2 text-center w-16 border-l">Kelas</th>
                        <th className="p-2 text-center w-10 border-l">JK</th>
                        <th className="p-2 w-28 border-l">Kontak Ortu</th>
                        <th className="p-2 border-l">Catatan Khusus Bimbingan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 font-semibold leading-normal">
                      {classStudents.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 italic">Tidak ada data bimbingan siswa di kelas ini.</td>
                        </tr>
                      ) : (
                        classStudents.map((student, index) => (
                          <tr key={student.id} className="hover:bg-slate-50">
                            <td className="p-2 text-center font-bold text-slate-500">{index + 1}</td>
                            <td className="p-2 font-black uppercase text-slate-900 border-l">{student.nama}</td>
                            <td className="p-2 text-center font-mono text-slate-600 border-l">{student.nis}</td>
                            <td className="p-2 text-center text-slate-800 border-l">{student.kelas}</td>
                            <td className="p-2 text-center border-l font-black text-slate-900">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                                student.gender === 'L' ? 'bg-sky-50 text-sky-700' : 'bg-pink-50 text-pink-700'
                              }`}>
                                {student.gender}
                              </span>
                            </td>
                            <td className="p-2 font-mono text-slate-600 border-l">{student.kontak || '-'}</td>
                            <td className="p-2 italic text-slate-600 whitespace-pre-line border-l">{student.catatanKhusus || 'Dalam asuhan bimbingan umum.'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-2 text-[9px] text-slate-400 select-none">
                <span>Rombongan Belajar Kelas: {filterClass}</span>
                <span>Halaman 4</span>
              </div>
            </div>
          )}

          {/* ============================================== */}
          {/* PAGE 5: LAMPIRAN B - CATATAN PERKEMBANGAN SISWA*/}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'lampiranB') && (
            <div className="space-y-6 print-area">
              
              {/* If activePreviewTab is interactive 'lampiranB', show student selector inside preview (no-print) */}
              {activePreviewTab === 'lampiranB' && (
                <div className="no-print p-4 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between gap-4 max-w-xl mx-auto">
                  <span className="text-xs font-bold text-slate-700">Pilih Siswa untuk Ditinjau:</span>
                  <select
                    value={activeLampiranBStudentId}
                    onChange={(e) => setActiveLampiranBStudentId(e.target.value)}
                    className="text-xs font-bold text-slate-800 p-2 border rounded-lg bg-white outline-none cursor-pointer flex-1"
                  >
                    <option value="all">✨ Semua Siswa ({classStudents.length} Orang)</option>
                    {classStudents.map(s => (
                      <option key={s.id} value={s.id}>{s.nama} ({s.nis})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Loop and print Lampiran B for ALL students if printing/all, or just the active selected one */}
              {classStudents
                .filter(s => activePreviewTab === 'all' || activeLampiranBStudentId === 'all' || s.id === activeLampiranBStudentId)
                .map((student, idx) => {
                  const assessment = studentCatatanMap[student.id];

                  return (
                    <div 
                      key={student.id} 
                      className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm"
                    >
                      {/* Ribbon Header */}
                      <div className="flex items-center justify-between border-b pb-4 mb-4 select-none">
                        <span className="text-[10px] font-mono text-slate-400 uppercase font-black tracking-widest">
                          Lampiran B • Catatan Asuhan Individu
                        </span>
                        <span className="text-[10px] font-mono text-[#F4B3C2] font-black uppercase">
                          SOP-GW-LMPB-{idx + 1}
                        </span>
                      </div>

                      <div className="flex-1 space-y-4">
                        <div className="text-center">
                          <h2 className="font-display font-black text-base text-slate-850 uppercase tracking-wider">
                            LAMPIRAN B: FORMAT CATATAN PERKEMBANGAN MURID
                          </h2>
                          <div className="w-10 h-0.5 bg-gradient-to-r from-[#92A8D1] to-[#F7CAC9] mx-auto mt-1" />
                        </div>

                        {/* Student Individual Meta info cards */}
                        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs mt-4">
                          <div className="space-y-1.5 font-semibold text-slate-700">
                            <div className="grid grid-cols-12">
                              <span className="col-span-5 text-slate-400 font-bold uppercase text-[9px]">Nama Murid</span>
                              <span className="col-span-7 font-black text-slate-900 uppercase text-xs">: {student.nama}</span>
                            </div>
                            <div className="grid grid-cols-12">
                              <span className="col-span-5 text-slate-400 font-bold uppercase text-[9px]">No Register NIS</span>
                              <span className="col-span-7 font-mono">: {student.nis}</span>
                            </div>
                            <div className="grid grid-cols-12">
                              <span className="col-span-5 text-slate-400 font-bold uppercase text-[9px]">Gender / JK</span>
                              <span className="col-span-7">: {student.gender === 'L' ? 'Laki-Laki' : 'Perempuan'}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 font-semibold text-slate-700 border-l pl-4 border-slate-200">
                            <div className="grid grid-cols-12">
                              <span className="col-span-5 text-slate-400 font-bold uppercase text-[9px]">Kelas / Rombel</span>
                              <span className="col-span-7 font-black text-slate-900">: {student.kelas}</span>
                            </div>
                            <div className="grid grid-cols-12">
                              <span className="col-span-5 text-slate-400 font-bold uppercase text-[9px]">Sesi Pemantauan</span>
                              <span className="col-span-7 text-[#92A8D1] font-bold">: {assessment ? assessment.bulan : 'Juni 2026'}</span>
                            </div>
                            <div className="grid grid-cols-12">
                              <span className="col-span-5 text-slate-400 font-bold uppercase text-[9px]">Guru Wali</span>
                              <span className="col-span-7 font-extrabold text-slate-800">: {formatSignatureName(namaGuru)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Main Assessment Aspects table */}
                        <div className="border border-slate-200 rounded-lg overflow-hidden mt-6">
                          <table className="w-full text-[10px] text-slate-700 text-left">
                            <thead className="bg-[#92A8D1]/10 text-slate-800 font-bold border-b border-slate-200">
                              <tr>
                                <th className="p-2.5 w-32">Aspek Pemantauan</th>
                                <th className="p-2.5 border-l">Deskripsi Perkembangan Murid</th>
                                <th className="p-2.5 border-l w-48">Rencana Tindak Lanjut yang Dilakukan</th>
                                <th className="p-2.5 border-l w-20 text-center">Status Presisi</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150 font-semibold leading-relaxed">
                              {/* 1. Akademik */}
                              <tr>
                                <td className="p-2.5 font-bold text-slate-800 bg-slate-50/50">Akademik</td>
                                <td className="p-2.5 border-l italic text-slate-600">
                                  {assessment?.akademik.text || 'Konsentrasi belajar sangat bagus, penyerapan materi stabil sesuai target.'}
                                </td>
                                <td className="p-2.5 border-l text-slate-700 font-semibold">
                                  {assessment?.akademik.rating === 3 
                                    ? 'Mempertahankan konsistensi prestasi dan bimbingan pengayaan.' 
                                    : assessment?.akademik.rating === 2 
                                      ? 'Menjadwalkan pendampingan materi linear sore.' 
                                      : 'Pemberian tutor sebaya terpadu secara intensif.'}
                                </td>
                                <td className="p-2.5 border-l text-center font-bold text-[#92A8D1]">SOP Tercapai</td>
                              </tr>
                              {/* 2. Karakter */}
                              <tr>
                                <td className="p-2.5 font-bold text-slate-800 bg-slate-50/50">Karakter</td>
                                <td className="p-2.5 border-l italic text-slate-600">
                                  {assessment?.karakter.text || 'Sopan santun sangat membanggakan, menaati regulasi sekolah dengan jujur.'}
                                </td>
                                <td className="p-2.5 border-l text-slate-700 font-semibold">
                                  {assessment?.karakter.rating === 3 
                                    ? 'Apresiasi sapaan sopan pagi hari.' 
                                    : 'Penguatan komitmen moral kelas bimbingan secara santun.'}
                                </td>
                                <td className="p-2.5 border-l text-center font-bold text-[#F4B3C2]">SOP Tercapai</td>
                              </tr>
                              {/* 3. Sosial-Emosional */}
                              <tr>
                                <td className="p-2.5 font-bold text-slate-800 bg-slate-50/50">Sosial-Emosional</td>
                                <td className="p-2.5 border-l italic text-slate-600">
                                  {assessment?.sosial.text || 'Menunjukkan jiwa karsa sosial tinggi, kompak berdiskusi sebaya.'}
                                </td>
                                <td className="p-2.5 border-l text-slate-700 font-semibold">
                                  Pelibatan dalam kerja komunal dan kepemimpinan rombel santun.
                                </td>
                                <td className="p-2.5 border-l text-center font-bold text-[#92A8D1]">SOP Tercapai</td>
                              </tr>
                              {/* 4. Kedisiplinan */}
                              <tr>
                                <td className="p-2.5 font-bold text-slate-800 bg-slate-50/50">Kedisiplinan</td>
                                <td className="p-2.5 border-l italic text-slate-600">
                                  {assessment?.kesehatan.text || 'Kehadiran bimbingan konsisten 100%, berpakaian atribut lengkap dan bersemangat.'}
                                </td>
                                <td className="p-2.5 border-l text-slate-700 font-semibold">
                                  Melakukan rekap kehadiran mingguan secara mandiri.
                                </td>
                                <td className="p-2.5 border-l text-center font-bold text-[#F4B3C2]">SOP Tercapai</td>
                              </tr>
                              {/* 5. Potensi & Minat */}
                              <tr>
                                <td className="p-2.5 font-bold text-slate-800 bg-slate-50/50">Potensi & Minat</td>
                                <td className="p-2.5 border-l italic text-slate-600">
                                  {assessment?.keterampilan.text || 'Ketertarikan sangat bagus pada asupan praktikum komputer kriya / kepramukaan.'}
                                </td>
                                <td className="p-2.5 border-l text-slate-700 font-semibold">
                                  Rekomendasi tindak lanjut partisipasi di kejuaraan ekskul sekolah.
                                </td>
                                <td className="p-2.5 border-l text-center font-bold text-[#92A8D1]">SOP Tercapai</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Layout Signatures inside Lampiran B */}
                      <div className="pt-6 border-t border-slate-100 flex justify-between items-end text-[10px] text-slate-800">
                        <div>
                          <p className="italic text-slate-400">Arsip Lembar Rombel Roster Ke-{(idx + 1)}</p>
                        </div>
                        <div className="text-center space-y-1">
                          <p className="font-bold">Guru Wali Kelas</p>
                          <div className="w-24 h-10 border border-dashed border-slate-200 rounded flex items-center justify-center bg-slate-50/50 my-1 overflow-hidden">
                            {tandaTangan ? (
                              <img src={tandaTangan} alt="TTD" className="h-full object-contain mix-blend-multiply" />
                            ) : (
                              <span className="text-[8px] text-slate-350 italic">TTD Resmi</span>
                            )}
                          </div>
                          <p className="font-bold underline text-[9px] text-slate-900 leading-none">{formatSignatureName(namaGuru)}</p>
                          {nipGuru && nipGuru.trim() !== '' && nipGuru.trim() !== '-' && (
                            <p className="text-[8px] text-slate-500">NIP. {nipGuru}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t pt-2 text-[9px] text-slate-400 select-none mt-2">
                        <span>Laporan Dossier: {student.nama}</span>
                        <span>Halaman 5</span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* ============================================== */}
          {/* PAGE 6: LAMPIRAN C - REKAP PERTEMUAN           */}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'lampiranC') && (
            <div className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm">
              <div className="flex items-center justify-between border-b pb-4 mb-4 select-none">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-widest">
                  Lampiran C • Jurnal Pertemuan
                </span>
                <span className="text-[10px] font-mono text-[#92A8D1] font-bold">
                  SOP-GW-LMPC
                </span>
              </div>

              <div className="flex-1 space-y-4">
                <div className="text-center">
                  <h2 className="font-display font-black text-base text-slate-850 uppercase tracking-widest leading-normal">
                    LAMPIRAN C: FORMAT REKAP PERTEMUAN DENGAN MURID
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">Riwayat Tatap Muka Semester Ganjil/Genap • Rombel {filterClass}</p>
                </div>

                {/* Meetings table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden mt-6">
                  <table className="w-full text-[10px] text-slate-700 text-left">
                    <thead className="bg-[#92A8D1]/10 text-slate-800 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5 text-center w-8">No</th>
                        <th className="p-2.5 w-24 border-l">Tanggal</th>
                        <th className="p-2.5 w-36 border-l">Nama Murid Sasaran</th>
                        <th className="p-2.5 border-l">Topik Pembahasan / Masalah Dibahas</th>
                        <th className="p-2.5 border-l w-48">Tindak Lanjut & Rekomendasi Guru Wali</th>
                        <th className="p-2.5 border-l w-16 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 font-semibold leading-relaxed">
                      {classMeetings.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-slate-400 italic">Belum ada agenda pertemuan konseling/bimbingan tatap muka yang dicatat.</td>
                        </tr>
                      ) : (
                        classMeetings.map((p, index) => {
                          const student = students.find(s => s.id === p.studentId);
                          return (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="p-2 text-center font-bold text-slate-500">{index + 1}</td>
                              <td className="p-2 border-l font-mono text-slate-800">{p.tanggal}</td>
                              <td className="p-2 border-l font-black uppercase text-slate-900">{student ? student.nama : 'Murid Dihapus'}</td>
                              <td className="p-2 border-l text-slate-700 italic">{p.topik}</td>
                              <td className="p-2 border-l text-slate-800">{p.tindakLanjut}</td>
                              <td className="p-2 border-l text-center font-bold text-[#92A8D1]">Selesai</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-2 text-[9px] text-slate-400 select-none">
                <span>Rangkuman Jurnal Pembinaan Roster Kelas</span>
                <span>Halaman 6</span>
              </div>
            </div>
          )}

          {/* ============================================== */}
          {/* PAGE 7 & 8: LAMPIRAN D - REKAP SEMESTER & TTD  */}
          {/* ============================================== */}
          {(activePreviewTab === 'all' || activePreviewTab === 'lampiranD') && (
            <div className="print-page w-full bg-white text-slate-900 shadow-xl border border-slate-200 relative p-12 flex flex-col justify-between min-h-[960px] max-w-[850px] mx-auto rounded-sm leading-relaxed">
              <div className="flex items-center justify-between border-b pb-4 mb-4 select-none">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-widest">
                  Lampiran D • Laporan Akhir Semester
                </span>
                <span className="text-[10px] font-mono text-[#F4B3C2] font-semibold">
                  SOP-GW-LMPD
                </span>
              </div>

              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="font-display font-black text-base text-slate-850 uppercase tracking-widest">
                    LAMPIRAN D: FORMAT PELAPORAN SEMESTER GURU WALI
                  </h2>
                  <div className="w-10 h-0.5 bg-gradient-to-r from-[#92A8D1] to-[#F7CAC9] mx-auto mt-1" />
                </div>

                {/* Meta Header */}
                <div className="max-w-md mx-auto bg-slate-50 border p-3 rounded-lg text-xs space-y-1">
                  <div className="grid grid-cols-12">
                    <span className="col-span-5 font-bold text-slate-500">Nama Guru Wali</span>
                    <span className="col-span-7 font-black text-slate-900">: {formatSignatureName(namaGuru)}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-5 font-bold text-slate-500">Kelas / Murid Dampingan</span>
                    <span className="col-span-7 font-bold text-slate-700">: {filterClass} ({classStudents.length} Siswa)</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-5 font-bold text-slate-500">Semester / Akademik</span>
                    <span className="col-span-7 font-bold text-slate-700">: Ganjil/Genap • TA {tahunAjaran}</span>
                  </div>
                </div>

                {/* Sub-section 1: Rekapitulasi bulanan */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    1. Rekapitulasi Bulanan Agenda Pertemuan
                  </p>
                  
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-[10px] text-slate-700 text-left">
                      <thead className="bg-[#92A8D1]/10 text-slate-800 font-bold border-b border-slate-200">
                        <tr>
                          <th className="p-2 text-center w-12">No</th>
                          <th className="p-2 border-l">Bulan Bimbingan</th>
                          <th className="p-2 text-center w-36 border-l">Jumlah Sesi Tatap Muka</th>
                          <th className="p-2 border-l w-48">Format Konseling (Aksi)</th>
                          <th className="p-2 text-center w-28 border-l">Kehadiran (Rerata)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 font-semibold leading-normal">
                        {monthlyRecapData.map((item, index) => (
                          <tr key={index} className="hover:bg-slate-50">
                            <td className="p-2 text-center font-bold text-slate-500">{index + 1}</td>
                            <td className="p-2 border-l font-bold text-slate-900">{item.monthFull}</td>
                            <td className="p-2 text-center border-l font-mono bg-slate-50/50 font-black">{item.count} Kali Sesi</td>
                            <td className="p-2 border-l text-slate-700 font-medium">{item.format}</td>
                            <td className="p-2 text-center border-l text-emerald-600 font-bold">{item.presence}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Sub-section 2 & 3: Temuan dan Rekomendasi */}
                <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900 uppercase tracking-widest text-[9px] border-b pb-0.5">2. Ringkasan Temuan Umum</p>
                    <p className="bg-slate-50 p-3 rounded-lg border italic font-semibold text-slate-600 leading-relaxed whitespace-pre-line text-[10px]">
                      {temuanUmum || 'Rombongan belajar solid, rasa karsa kekerabatan antar siswa sangat rukun, tidak ditemukan kecemasan moral bimbingan klinis.'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900 uppercase tracking-widest text-[9px] border-b pb-0.5">3. Rekomendasi Tindak Lanjut</p>
                    <p className="bg-slate-50 p-3 rounded-lg border italic font-semibold text-slate-600 leading-relaxed whitespace-pre-line text-[10px]">
                      {rekomendasi || 'Melanjutkan bina karsa kelompok tutor sebaya, mengadakan silaturahmi berkala tatap muka wali bimbingan, membiasakan evaluasi akademik.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Page 7 / 8: Signature elements */}
              <div className="mt-8 pt-6 border-t flex justify-end text-xs text-slate-800">
                <div className="text-center space-y-1.5 w-60">
                  <p className="font-medium">
                    {namaSekolah.toLowerCase().includes('bombana') ? 'Rumbia' : 'Jakarta'}, {getTodayString()}
                  </p>
                  <p className="font-bold">Mengetahui, Guru Wali Kelas</p>
                  
                  {/* Physical Signature rendering */}
                  <div className="w-40 h-16 border rounded-lg flex items-center justify-center p-1.5 mx-auto bg-slate-50/50 shadow-inner overflow-hidden relative">
                    {tandaTangan ? (
                      <img src={tandaTangan} alt="Tanda Tangan Guru Wali" className="w-full h-full object-contain mix-blend-multiply" />
                    ) : (
                      <span className="text-[9px] text-slate-350 italic font-mono">Belum bertanda tangan</span>
                    )}
                  </div>

                  <div className="pt-2">
                    <h5 className="font-display font-black text-[11px] text-slate-950 underline leading-none">
                      {formatSignatureName(namaGuru)}
                    </h5>
                    {nipGuru && nipGuru.trim() !== '' && nipGuru.trim() !== '-' && (
                      <span className="text-[9px] text-slate-500 font-mono tracking-wider font-bold block mt-1">NIP. {nipGuru}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-2 text-[9px] text-slate-400 select-none">
                <span>Rekomendasi Resmi Pelaporan Rombel</span>
                <span>Halaman 7</span>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

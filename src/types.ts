/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  nama: string;
  nis: string;
  kelas: string;
  gender: 'L' | 'P';
  kontak: string;
  catatanKhusus: string;
  foto: string; // Base64 data URL or empty string for placeholder
}

export interface AspectScore {
  text: string;
  rating: 1 | 2 | 3; // 3: 😊 (Baik/Sangat Baik), 2: 😐 (Cukup), 1: 😞 (Perlu Perhatian)
}

export interface CatatanPerkembangan {
  id: string;
  studentId: string;
  bulan: string; // Format: "YYYY-MM" (e.g. "2026-06")
  akademik: AspectScore;
  karakter: AspectScore; // Pembinaan Karakter
  keterampilan: AspectScore; // Pengembangan kompetensi
  sosial: AspectScore; // Pendampingan sosial/sikap
  kesehatan: AspectScore; // Kehadiran & Kesehatan
  createdAt: string;
}

export interface Pertemuan {
  id: string;
  studentId: string;
  tanggal: string; // YYYY-MM-DD
  topik: string;
  tindakLanjut: string;
  createdAt: string;
}

export interface GeneralSettings {
  namaSekolah: string;
  tahunAjaran: string;
  jenjang: 'SMP' | 'SMA' | 'SMK';
  namaGuru: string;
  nipGuru: string;
  fotoGuru: string;
  tandaTangan: string; // base64 or empty
  fotoCover?: string; // custom base64 cover image or raw background
  temuanUmum: string;
  rekomendasi: string;
}

export interface BackupData {
  students: Student[];
  catatans: CatatanPerkembangan[];
  pertemuans: Pertemuan[];
  settings: GeneralSettings;
  version: string;
}

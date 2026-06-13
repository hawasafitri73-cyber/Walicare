/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, CatatanPerkembangan, Pertemuan, GeneralSettings } from './types';

export const INITIAL_STUDENTS: Student[] = [];

export const INITIAL_CATATANS: CatatanPerkembangan[] = [];

export const INITIAL_PERTEMUANS: Pertemuan[] = [];

export const INITIAL_SETTINGS: GeneralSettings = {
  namaSekolah: 'SMA NEGERI 03 BOMBANA',
  tahunAjaran: '2025/2026',
  jenjang: 'SMA',
  namaGuru: 'Hawa Safitri, S.Pd.',
  nipGuru: '',
  fotoGuru: '',
  tandaTangan: '',
  temuanUmum: 'Secara keseluruhan, perkembangan siswa di Rombel Kelas 22 menunjukkan solidaritas tinggi dan kepatuhan karakter yang luar biasa. Seluruh 14 murid memiliki partisipasi bimbingan mandiri yang membanggakan.',
  rekomendasi: '1. Mempertahankan kebiasaan baik penugasan kelompok belajar berbasis solidaritas.\n2. Mengadakan monitoring emosional mingguan menjelang evaluasi akhir semester.\n3. Memberikan penghargaan kecil (Apresiasi Roster) bagi kelompok terdisiplin.'
};

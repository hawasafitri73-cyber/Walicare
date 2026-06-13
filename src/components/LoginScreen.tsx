/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, 
  CreditCard, 
  GraduationCap, 
  LogIn, 
  Sparkles,
  School,
  Lock,
  ArrowRight
} from 'lucide-react';

interface LoginScreenProps {
  onLogin: (namaGuru: string, nipGuru: string, kelasBinaan: string) => void;
}

const DAFTAR_GURU_SMANTIB = [
  'Yakob Simson Barthimeus, S.Pd.,M.Pd.,MM',
  'Asban, S.Pd.,M.Pd',
  'Asis Lawa, S.Pd.,M.Geo',
  'Martini Muslimin, S.Pd.,M.Si',
  'Rasidin, S.Pd',
  'Wahyuni Pua Aru, S.Pd.,M.Pd',
  'Agus Nada, S.Pd.Fis',
  'Ummy Kalsum, S.S.,M.Hum',
  'Makmur, S.Pd',
  'Meriyanto Randa, S.Pd',
  'Dra. Hj. Jumina',
  'Yasniarsih, S.Pd.,M.Pd',
  'Dra. Sinarni',
  'Masyrikin, S.Pd',
  'Drs. Arfani, M.MPd',
  'Samsidar, S.Pd',
  'Nurhikmah, S.Pd',
  'Rahmawati A.,S.Pd.,M.Pd',
  'Yahya, S.Pd',
  'A. Hamriana Rapik, S.Pd.,M.Pd',
  'Sumarni, S.Pd.,M.Pd',
  'Hasmawati Harfin, S.Pd',
  'Feri Angriawan, S.Pd.,M.Hum',
  'Dahlia Tangka, S.Pd',
  'Rahayana Djaila, S.T.,M.Si',
  'Drs. Yunus',
  'Sitti Hardinati, S.Pd',
  'Muhibudin, S.Pd.,M.Geo',
  'Hartati, S.Pd',
  'Jumriani Hatta, S.Pd',
  'Fitriani, S.Pd',
  'Aryanto, S.Pd',
  'Marwati, S.Pd',
  'Karaeng Nur Riskillah, S.Pd',
  'Febi Friska Purnama, S.Pd',
  'Safaria, S.Pd',
  'Siska Damayanti Syukur, S.Pd',
  'Bahrudin, S.Pd',
  'Nola Oktavilia. N, S.Pd',
  'Eminarti, S.Pd',
  'Yuyun Sulistianti, S.Pd',
  'Dewi Fatmawati, S.Pd',
  'Dian Adelia Dinata, S.Pd',
  'Yusnidar, S.Pd',
  'Nuriani, S.Kom',
  'Kasmuddin',
  'Nana Mardiana, S.Pd',
  'Suci Rega Yasa, S.Pd',
  'Lisdayanti, S.Pd',
  'St. Inaya Fahmi, S.Pd',
  'Ihdina Fauzia Rahmi, S.Pd',
  'Muhammad Ikbal, S.Pd',
  'Hawa Safitri, S.Pd',
  'Fitrawan, S.Sos',
  'Darmawati, S.Pd',
  'Ikmal, S.Pd',
  'Erjiansyah, S.Pd',
  'Yesi Paska Lina, S.Pd',
  'Tri Faisal Febriansyah, S.Pd',
  'Rukmana Panaungi, S.Pd',
  'Putri Reski Adnan, S.Pd',
  'Ulfayanti, S.Pd',
  'Ira Riswana, S.Pd'
];

const MAP_GURU_KE_KELAS: Record<string, string> = {
  'Sumarni, S.Pd.,M.Pd': 'Kelas 01',
  'Darmawati, S.Pd': 'Kelas 02',
  'Yesi Paska Lina, S.Pd': 'Kelas 03',
  'Wahyuni Pua Aru, S.Pd.,M.Pd': 'Kelas 04',
  'Yahya, S.Pd': 'Kelas 05',
  'Tri Faisal Febriansyah, S.Pd': 'Kelas 06',
  'Martini Muslimin, S.Pd.,M.Si': 'Kelas 07',
  'Muhammad Ikbal, S.Pd': 'Kelas 08',
  'Asis Lawa, S.Pd.,M.Geo': 'Kelas 09',
  'Marwati, S.Pd': 'Kelas 10',
  'Rasidin, S.Pd': 'Kelas 11',
  'Dahlia Tangka, S.Pd': 'Kelas 12',
  'Dewi Fatmawati, S.Pd': 'Kelas 13',
  'Ira Riswana, S.Pd': 'Kelas 14',
  'Ihdina Fauzia Rahmi, S.Pd': 'Kelas 15',
  'Fitrawan, S.Sos': 'Kelas 16',
  'Rahayana Djaila, S.T.,M.Si': 'Kelas 17',
  'Nuriani, S.Kom': 'Kelas 18',
  'Sitti Hardinati, S.Pd': 'Kelas 19',
  'Bahrudin, S.Pd': 'Kelas 20',
  'Ikmal, S.Pd': 'Kelas 21',
  'Hawa Safitri, S.Pd': 'Kelas 22',
  'Suci Rega Yasa, S.Pd': 'Kelas 23',
  'Siska Damayanti Syukur, S.Pd': 'Kelas 24',
  'Makmur, S.Pd': 'Kelas 25',
  'Safaria, S.Pd': 'Kelas 26',
  'Eminarti, S.Pd': 'Kelas 27',
  'Rahmawati A.,S.Pd.,M.Pd': 'Kelas 28',
  'Yusnidar, S.Pd': 'Kelas 29',
  'Meriyanto Randa, S.Pd': 'Kelas 30',
  'Ummy Kalsum, S.S.,M.Hum': 'Kelas 31',
  'Yuyun Sulistianti, S.Pd': 'Kelas 32',
  'Karaeng Nur Riskillah, S.Pd': 'Kelas 33',
  'Hartati, S.Pd': 'Kelas 34',
  'Nola Oktavilia. N, S.Pd': 'Kelas 35',
  'Jumriani Hatta, S.Pd': 'Kelas 36',
  'Erjiansyah, S.Pd': 'Kelas 37',
  'Drs. Yunus': 'Kelas 38',
  'Lisdayanti, S.Pd': 'Kelas 39',
  'Nana Mardiana, S.Pd': 'Kelas 40',
  'Rukmana Panaungi, S.Pd': 'Kelas 41',
  'Nurhikmah, S.Pd': 'Kelas 42',
  'Yasniarsih, S.Pd.,M.Pd': 'Kelas 43',
  'Samsidar, S.Pd': 'Kelas 44',
  'Drs. Arfani, M.MPd': 'Kelas 45',
  'St. Inaya Fahmi, S.Pd': 'Kelas 46',
  'Dra. Sinarni': 'Kelas 47',
  'Agus Nada, S.Pd.Fis': 'Kelas 48',
  'Hasmawati Harfin, S.Pd': 'Kelas 49',
  'Asban, S.Pd.,M.Pd': 'Kelas 50',
  'Fitriani, S.Pd': 'Kelas 51',
  'Dian Adelia Dinata, S.Pd': 'Kelas 52',
  'A. Hamriana Rapik, S.Pd.,M.Pd': 'Kelas 53',
  'Febi Friska Purnama, S.Pd': 'Kelas 54',
  'Feri Angriawan, S.Pd.,M.Hum': 'Kelas 55',
  'Aryanto, S.Pd': 'Kelas 56',
  'Masyrikin, S.Pd': 'Kelas 57',
  'Muhibudin, S.Pd.,M.Geo': 'Kelas 58',
  'Putri Reski Adnan, S.Pd': 'Kelas 59',
};

const MAP_GURU_KE_NIP: Record<string, string> = {
  'Sumarni, S.Pd.,M.Pd': '198311142009032007',
  'Darmawati, S.Pd': '2535780681230013',
  'Yesi Paska Lina, S.Pd': '7737776677230202',
  'Wahyuni Pua Aru, S.Pd.,M.Pd': '198610202010012026',
  'Yahya, S.Pd': '197806232006041006',
  'Tri Faisal Febriansyah, S.Pd': '1538776677130192',
  'Martini Muslimin, S.Pd.,M.Si': '197701072005022002',
  'Muhammad Ikbal, S.Pd': '3434778679130052',
  'Asis Lawa, S.Pd.,M.Geo': '197808122010011019',
  'Marwati, S.Pd': '197502152022212002',
  'Rasidin, S.Pd': '197104092010011005',
  'Dahlia Tangka, S.Pd': '198210162008042002',
  'Dewi Fatmawati, S.Pd': '199812102024212016',
  'Ira Riswana, S.Pd': '4042780681230013',
  'Ihdina Fauzia Rahmi, S.Pd': '3434778679230112',
  'Fitrawan, S.Sos': '0556778679130032',
  'Rahayana Djaila, S.T.,M.Si': '197507222010012006',
  'Nuriani, S.Kom': '198509292024212025',
  'Sitti Hardinati, S.Pd': '198409132009032003',
  'Bahrudin, S.Pd': '198606012023211011',
  'Ikmal, S.Pd': '0041777678130163',
  'Hawa Safitri, S.Pd': '7553778679230053',
  'Suci Rega Yasa, S.Pd': '199701292025212120',
  'Siska Damayanti Syukur, S.Pd': '199706172023212016',
  'Makmur, S.Pd': '196801122005021003',
  'Safaria, S.Pd': '199007032023212036',
  'Eminarti, S.Pd': '199708232024212027',
  'Rahmawati A.,S.Pd.,M.Pd': '197805232005022003',
  'Yusnidar, S.Pd': '199503022024212040',
  'Meriyanto Randa, S.Pd': '197403172005022007',
  'Ummy Kalsum, S.S.,M.Hum': '196908202007012020',
  'Yuyun Sulistianti, S.Pd': '199701042024212028',
  'Karaeng Nur Riskillah, S.Pd': '199302102023212030',
  'Hartati, S.Pd': '197806102011012008',
  'Nola Oktavilia. N, S.Pd': '200012122024212005',
  'Jumriani Hatta, S.Pd': '197708132014102001',
  'Erjiansyah, S.Pd': '6954780681130012',
  'Drs. Yunus': '196912312005011091',
  'Lisdayanti, S.Pd': '199612022025212065',
  'Nana Mardiana, S.Pd': '4333775676230173',
  'Rukmana Panaungi, S.Pd': '8534779680230023',
  'Nurhikmah, S.Pd': '197712132006042011',
  'Yasniarsih, S.Pd.,M.Pd': '196704112005022002',
  'Samsidar, S.Pd': '198107172006042042',
  'Drs. Arfani, M.MPd': '196912312006041102',
  'St. Inaya Fahmi, S.Pd': '2455778679230023',
  'Dra. Sinarni': '196605112005022001',
  'Agus Nada, S.Pd.Fis': '196612311992031095',
  'Hasmawati Harfin, S.Pd': '198301312008032002',
  'Asban, S.Pd.,M.Pd': '198006172006041019',
  'Fitriani, S.Pd': '199208122022212008',
  'Dian Adelia Dinata, S.Pd': '199907032024212028',
  'A. Hamriana Rapik, S.Pd.,M.Pd': '198504222009032007',
  'Febi Friska Purnama, S.Pd': '200202262024212001',
  'Feri Angriawan, S.Pd.,M.Hum': '198707182011011009',
  'Aryanto, S.Pd': '198412042022211010',
  'Masyrikin, S.Pd': '196906072006041013',
  'Muhibudin, S.Pd.,M.Geo': '198405022010011021',
  'Putri Reski Adnan, S.Pd': '',
  'Ulfayanti, S.Pd': '',
};

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [nama, setNama] = useState('');
  const [nip, setNip] = useState('');
  const [kelas, setKelas] = useState('');
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleNamaChange = (val: string) => {
    setNama(val);
    if (!val.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const filtered = DAFTAR_GURU_SMANTIB.filter((guru) =>
      guru.toLowerCase().includes(val.toLowerCase())
    );
    setSuggestions(filtered);
    setShowSuggestions(true);

    // Also auto prefill kelas if typed perfectly
    if (MAP_GURU_KE_KELAS[val]) {
      setKelas(MAP_GURU_KE_KELAS[val]);
    }
    if (MAP_GURU_KE_NIP[val] !== undefined) {
      setNip(MAP_GURU_KE_NIP[val]);
    }
  };

  const handleSelectSuggestion = (guru: string) => {
    setNama(guru);
    setSuggestions([]);
    setShowSuggestions(false);
    
    // Auto-populate associated class
    if (MAP_GURU_KE_KELAS[guru]) {
      setKelas(MAP_GURU_KE_KELAS[guru]);
    }
    // Auto-populate NIP or NUPTK if exists
    if (MAP_GURU_KE_NIP[guru] !== undefined) {
      setNip(MAP_GURU_KE_NIP[guru]);
    } else {
      setNip('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setError('Nama Lengkap wajib diisi');
      return;
    }
    if (!kelas.trim()) {
      setError('Kelas Binaan wajib diisi');
      return;
    }
    setError('');
    onLogin(nama, nip || '-', kelas);
  };

  const handleDemoLogin = (role: 'hawa' | 'ahmad') => {
    if (role === 'hawa') {
      onLogin('Hawa Safitri, S.Pd', '7553778679230053', 'Kelas 22');
    } else {
      onLogin('Drs. Ahmad Subarjo, M.Pd.', '19850412 201012 1 002', 'XI-MIPA-1');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#F7CAC9]/30 via-slate-50/70 to-[#92A8D1]/30 dark:from-[#2e1d20] dark:via-slate-950 dark:to-[#1a2336] text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 relative antialiased overflow-hidden">
      
      {/* Background Ambient Orbs */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-15 w-80 h-80 rounded-full bg-secondary/10 blur-[130px] pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 transition-all">
        
        {/* App Greeting Banner */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center shadow-xl mx-auto mb-4 border border-white/40 dark:border-white/10 overflow-hidden relative group animate-pulse-slow">
            <img 
              src="https://i.ibb.co.com/TxBMd74H/X0-RS7-Qmz-400x400.jpg" 
              alt="Logo SMANTIB" 
              className="w-full h-full object-cover rounded-2xl transform group-hover:scale-105 transition-transform duration-300" 
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="font-display font-black text-4xl tracking-tight bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            WaliCare
          </h1>
          <p className="text-xs font-mono tracking-wider text-slate-500 dark:text-slate-400 uppercase mt-1">
            Portal Digital Wali Kelas SMA NEGERI 03 BOMBANA
          </p>
          <p id="system-desc" className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-sm mx-auto">
            Sistem bimbingan, rekap rekam jejak siswa, rekap penokohan karakter, dan cetak format SOP pendampingan rujukan SMA NEGERI 03 BOMBANA.
          </p>
        </div>

        {/* Glossy Login Card */}
        <div id="login-card" className="glass-panel p-8 rounded-2xl shadow-2xl border border-white/30 dark:border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200/50 dark:border-white/5 pb-4">
            <div className="p-2 rounded-lg bg-primary/10 text-primary dark:text-accent">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-800 dark:text-white">Masuk Sesi Guru</h2>
              <p className="text-xs text-slate-500">Ketik nama Anda untuk menampilkan rekomendasi otomatis dari database SMA NEGERI 03 BOMBANA.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold rounded-xl text-center">
                {error}
              </div>
            )}

            {/* Input Nama */}
            <div className="space-y-1.5 relative">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-primary" />
                Nama Lengkap & Gelar *
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => handleNamaChange(e.target.value)}
                onFocus={() => {
                  if (nama.trim()) setShowSuggestions(true);
                }}
                placeholder="Mulai ketik nama Anda (contoh: Hawa Safitri, S.Pd.)"
                className="w-full text-sm p-3 rounded-xl glass-input outline-none border border-slate-300/40 dark:border-white/10 dark:bg-slate-850 focus:ring-2 focus:ring-primary/25"
                required
                autoComplete="off"
              />

              {/* Suggestions dropdown dropdown list */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 left-0 right-0 top-full mt-1.5 max-h-56 overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-white/5">
                  {suggestions.map((guru) => (
                    <button
                      key={guru}
                      type="button"
                      onClick={() => handleSelectSuggestion(guru)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-primary/10 dark:hover:bg-primary/20 hover:text-primary dark:hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      <span className="truncate">{guru}</span>
                      {MAP_GURU_KE_KELAS[guru] && (
                        <span className="ml-2 px-2 py-0.5 text-[10px] font-black rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                          {MAP_GURU_KE_KELAS[guru]}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input NIP */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-secondary" />
                NIP (Nomor Induk Pegawai)
              </label>
              <input
                type="text"
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                placeholder="Contoh: 19920815 201803 2 004 (Ketik '-' jika tidak ada)"
                className="w-full text-sm p-3 rounded-xl glass-input outline-none border border-slate-300/40 dark:border-white/10 dark:bg-slate-850 focus:ring-2 focus:ring-primary/25"
              />
            </div>

            {/* Input Kelas Binaan */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-teal-500" />
                Rombel / Kelas Binaan *
              </label>
              <input
                type="text"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                placeholder="Contoh: Kelas 22 atau XI-MIPA-5"
                className="w-full text-sm p-3 rounded-xl glass-input outline-none border border-slate-300/40 dark:border-white/10 dark:bg-slate-850 focus:ring-2 focus:ring-primary/25"
                required
              />
            </div>

            <button
              type="submit"
              id="btn-login-submit"
              className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-primary to-secondary hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-primary/20"
            >
              <LogIn className="w-4 h-4" />
              Masuk ke Dashboard WaliCare
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </form>

          {/* Quick Demo Pre-seed Access */}
          <div className="pt-4 border-t border-dashed border-slate-200 dark:border-white/5 space-y-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">
              Akses Cepat Simulator Guru SMA NEGERI 03 BOMBANA
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('hawa')}
                className="p-3 rounded-xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-white/5 hover:border-primary/40 dark:hover:border-primary/40 text-left transition-all hover:scale-[1.02] cursor-pointer"
              >
                <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-slate-800 dark:text-white">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Hawa Safitri, S.Pd
                </div>
                <span className="text-[10px] text-slate-500 font-mono block">NUPTK: 75537786...</span>
                <span className="text-[10px] text-primary dark:text-accent font-bold mt-0.5 block">Kelas 22 (Demo SOP)</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('ahmad')}
                className="p-3 rounded-xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-white/5 hover:border-secondary/40 dark:hover:border-secondary/40 text-left transition-all hover:scale-[1.02] cursor-pointer"
              >
                <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-slate-800 dark:text-white">
                  <School className="w-3.5 h-3.5 text-sky-500" />
                  Ahmad Subarjo
                </div>
                <span className="text-[10px] text-slate-500 font-mono block">NIP: 19850412 ...</span>
                <span className="text-[10px] text-secondary dark:text-teal-400 font-bold mt-0.5 block">XI-MIPA-1 (Mulai Baru)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info lock */}
        <div className="text-center mt-6 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
          WaliCare SMA NEGERI 03 BOMBANA • Hak Cipta dilindungi undang-undang • Versi 1.2.0
        </div>
      </div>
    </div>
  );
};

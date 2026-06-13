/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, 
  Download, 
  Upload, 
  Trash2, 
  ShieldAlert, 
  CheckCircle, 
  RotateCcw,
  RefreshCw,
  Database,
  HelpCircle,
  FileDown
} from 'lucide-react';
import { BackupData, GeneralSettings } from '../types';

interface SettingsViewProps {
  settings: GeneralSettings;
  onUpdateSettings: (settings: GeneralSettings) => void;
  onRestoreBackup: (data: BackupData) => void;
  onResetData: () => void;
  onAddToast: (message: string, type: 'success' | 'error' | 'info') => void;
  studentsCount: number;
  catatansCount: number;
  pertemuansCount: number;
  triggerAutoSeed: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onRestoreBackup,
  onResetData,
  onAddToast,
  studentsCount,
  catatansCount,
  pertemuansCount,
  triggerAutoSeed
}) => {
  const [resetPin, setResetPin] = useState('');
  const [showPinError, setShowPinError] = useState(false);
  const [restoreProgress, setRestoreProgress] = useState<number | null>(null);

  // Generate backup JSON payload download in browser
  const handleExportJSON = () => {
    try {
      // Collect database from localStorage directly or via props
      const backup: BackupData = {
        students: JSON.parse(localStorage.getItem('guru_wali_students') || '[]'),
        catatans: JSON.parse(localStorage.getItem('guru_wali_catatans') || '[]'),
        pertemuans: JSON.parse(localStorage.getItem('guru_wali_pertemuans') || '[]'),
        settings: JSON.parse(localStorage.getItem('guru_wali_settings') || JSON.stringify(settings)),
        version: '1.1.0'
      };

      const jsonStr = JSON.stringify(backup, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_guru_wali_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      onAddToast('Database backup JSON berhasil diunduh!', 'success');
    } catch (err) {
      console.error(err);
      onAddToast('Gagal melakukan export backup.', 'error');
    }
  };

  // Import JSON backup payload
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const payload = JSON.parse(event.target?.result as string) as BackupData;
        
        // Verify key integrity
        if (!payload.students || !payload.catatans || !payload.pertemuans || !payload.settings) {
          onAddToast('File backup korup atau skema tidak valid!', 'error');
          return;
        }

        setRestoreProgress(25);
        
        // Staged progress bar simulation
        const interval = setInterval(() => {
          setRestoreProgress(p => {
            if (p === null) return null;
            if (p >= 100) {
              clearInterval(interval);
              setTimeout(() => {
                onRestoreBackup(payload);
                onAddToast('Sistem berhasil direstore dari file pencadangan luar!', 'success');
                setRestoreProgress(null);
                if (e.target) e.target.value = '';
              }, 300);
              return 100;
            }
            return p + 25;
          });
        }, 150);

      } catch (err) {
        console.error(err);
        onAddToast('Pemuatan file gagal. Pastikan format adalah JSON valid.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Perform full wipe out
  const handleWipeExecute = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPin.trim() === '1234' || resetPin.trim().toLowerCase() === 'admin') {
      onResetData();
      setResetPin('');
      setShowPinError(false);
      onAddToast('Seluruh database lokal berhasil dibersihkan (Wiped out)!', 'info');
    } else {
      setShowPinError(true);
      onAddToast('PIN konfirmasi salah! Gagal mengosongkan database.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Left Column: Statistika Data & JSON backup actions */}
      <div className="lg:col-span-6 space-y-6">
        
        {/* Statistics Summary */}
        <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            <h3 className="font-display font-bold text-slate-800 dark:text-slate-100">Statistik Penyimpanan Sistem</h3>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-100/55 dark:bg-white/5 border border-white/10">
              <span className="text-slate-450 block text-[10px] font-bold uppercase tracking-wider">Murid Roster</span>
              <span className="text-lg font-bold font-mono text-primary dark:text-accent block mt-1">{studentsCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/55 dark:bg-white/5 border border-white/10">
              <span className="text-slate-450 block text-[10px] font-bold uppercase tracking-wider">Catatan Aspek</span>
              <span className="text-lg font-bold font-mono text-secondary block mt-1">{catatansCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/55 dark:bg-white/5 border border-white/10">
              <span className="text-slate-450 block text-[10px] font-bold uppercase tracking-wider">Jurnal Merdeka</span>
              <span className="text-lg font-bold font-mono text-emerald-500 block mt-1">{pertemuansCount}</span>
            </div>
          </div>

          {/* Quick guide on Backup */}
          <p className="text-xs text-slate-500 leading-normal font-medium">
            Semua perubahan rincian bimbingan siswa diringkas dan direkap secara instan memanfaatkan database lokal sandbox (localStorage) Google Chrome / Firefox Anda. Tidak perlu khawatir koneksi internet terputus.
          </p>
        </div>

        {/* Database Export/Import Actions */}
        <div className="p-5 rounded-2xl bg-white/10 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 space-y-4 shadow-sm">
          <div>
            <h3 className="font-display font-bold text-slate-850 dark:text-slate-100">Cadangkan / Pulihkan Berkas</h3>
            <p className="text-xs text-slate-400">Pindahkan data antar komputer, amankan jaminan berkas sekolah.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            
            {/* Export JSON download button */}
            <button
              onClick={handleExportJSON}
              className="p-4 rounded-xl border border-dashed border-primary/20 hover:border-primary/50 bg-primary/5 text-primary dark:text-accent font-bold text-xs flex flex-col items-center justify-center gap-2 transform hover:-translate-y-0.5 transition-all cursor-pointer text-center"
            >
              <Download className="w-5 h-5 text-primary" />
              <span>Unduh Backup JSON Database</span>
            </button>

            {/* Import file upload picker container */}
            <label
              className="p-4 rounded-xl border border-dashed border-emerald-500/20 hover:border-emerald-500/50 bg-emerald-500/5 text-emerald-500 font-bold text-xs flex flex-col items-center justify-center gap-2 transform hover:-translate-y-0.5 transition-all cursor-pointer text-center"
            >
              <Upload className="w-5 h-5 text-emerald-500" />
              <span>Unggah Berkas Pemulihan</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>

          </div>

          {/* Action progress rendering if importing */}
          {restoreProgress !== null && (
            <div className="space-y-1.5 pt-2 text-xs font-bold">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-450">
                <span>Mengeksekusi penyisipan backup...</span>
                <span>{restoreProgress}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-855 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-250"
                  style={{ width: `${restoreProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Seed dummy button */}
          <div className="pt-2 border-t border-slate-200/40 dark:border-white/5 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 font-medium">Butuh bimbingan contoh data?</span>
            <button
              onClick={() => {
                if(window.confirm('Muat ulang seluruh data contoh awal? Data aktif Anda saat ini akan ditimpah! Harap cadangkan terlebih dahulu if necessary.')) {
                  triggerAutoSeed();
                }
              }}
              className="px-3 py-1.5 rounded bg-primary/10 hover:bg-primary/20 text-primary dark:text-accent font-bold text-[11px] cursor-pointer"
            >
              Reset ke Contoh Data SOP
            </button>
          </div>

        </div>

      </div>

      {/* Right Column: Danger zone and confirmations */}
      <div className="lg:col-span-6">
        <div className="p-5 rounded-2xl border-2 border-rose-500/30 bg-rose-500/5 dark:bg-rose-500/10 space-y-4 shadow-sm shadow-rose-500/5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h3 className="font-display font-black text-rose-600 dark:text-rose-400">DANGER ZONE (Hapus Database)</h3>
          </div>
          
          <p className="text-xs text-rose-600 dark:text-rose-350 leading-relaxed font-semibold">
            Operasi pembersihan tidak dapat dibatalkan. Seluruh database murid, rekam catatan aspek bimbingan wali, rekap tatap muka dan tanda tangan digital Anda akan dihapus dari browser penyimpanan lokal ini.
          </p>

          <form onSubmit={handleWipeExecute} className="space-y-3 pt-2 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Masukkan Kode Verifikasi PIN:
              </label>
              <input
                type="text"
                placeholder="Ketik 'admin' atau '1234' untuk menyetujui"
                value={resetPin}
                onChange={(e) => {
                  setResetPin(e.target.value);
                  setShowPinError(false);
                }}
                className={`w-full p-3 rounded-xl bg-white border outline-none font-bold text-center dark:text-slate-900 ${
                  showPinError 
                    ? 'border-rose-500 ring-4 ring-rose-500/10' 
                    : 'border-slate-300'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={!resetPin}
              className="w-full py-3 rounded-xl bg-rose-650 hover:bg-rose-600 text-white font-bold text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <Trash2 className="w-4 h-4" />
              <span>Bersihkan Seluruh Database Permanen!</span>
            </button>
          </form>

          <div className="flex items-start gap-1.5 text-[10px] text-slate-400 italic font-mono">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
            <span>Saran: Lakukan pengunduhan "Backup JSON" di samping sebelum memaksa operasi penghapusan guna proteksi data.</span>
          </div>
        </div>
      </div>

    </div>
  );
};

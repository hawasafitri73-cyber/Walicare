import { Student } from './types';

// Real student lists indexed by Rombel (Kelas) name from the school files
export const INITIAL_STUDENTS_BY_CLASS: Record<string, Student[]> = {
  'Kelas 01': [
    { id: 'k1_1', nama: 'A. ZAKIYYAH ADILAH AFRAH', nis: '7160', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0104465550', foto: '' },
    { id: 'k1_2', nama: 'AL-GHY FACHRY', nis: '7161', kelas: 'Kelas 01', gender: 'L', kontak: '', catatanKhusus: 'NISN: 3100938785', foto: '' },
    { id: 'k1_3', nama: 'Amirah Tsariyyah Aska', nis: '7162', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0108143903', foto: '' },
    { id: 'k1_4', nama: 'ANDINI SAFITRI', nis: '7163', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0095694191', foto: '' },
    { id: 'k1_5', nama: 'ANNA ALTAH FUNISA', nis: '7164', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106427284', foto: '' },
    { id: 'k1_6', nama: 'ANNISAHRANI', nis: '7165', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0104105335', foto: '' },
    { id: 'k1_7', nama: 'ASHILA FIRDAYANTI.S', nis: '7167', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0102827669', foto: '' },
    { id: 'k1_8', nama: 'AUDIA SABINA PUTRI', nis: '7168', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0092425288', foto: '' },
    { id: 'k1_9', nama: 'AURIL ALMAHYRA', nis: '7169', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106486788', foto: '' },
    { id: 'k1_10', nama: 'CELSY AUTUSYAH', nis: '7170', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101607184', foto: '' },
    { id: 'k1_11', nama: 'CHRISTIAN JOE VYKASS', nis: '7171', kelas: 'Kelas 01', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0107947611', foto: '' },
    { id: 'k1_12', nama: 'DAVIN HANNIEL LIMANAUW', nis: '7172', kelas: 'Kelas 01', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0108739225', foto: '' },
    { id: 'k1_13', nama: 'DELI ALFIANI', nis: '7173', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0107517503', foto: '' },
    { id: 'k1_14', nama: 'DINA MIFTAVIRA APRILIA', nis: '7174', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101655785', foto: '' },
    { id: 'k1_15', nama: 'DWIMAYRA DIOLARISSA BAROKA', nis: '7175', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0104419316', foto: '' },
    { id: 'k1_16', nama: 'EGINA APRILIA. D', nis: '7176', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101014911', foto: '' },
    { id: 'k1_17', nama: 'FITRI', nis: '7550', kelas: 'Kelas 01', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0087095350', foto: '' }
  ],
  'Kelas 02': [
    { id: 'k2_1', nama: 'ELMI', nis: '7177', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106127653', foto: '' },
    { id: 'k2_2', nama: 'FARNI WULANDARI', nis: '7178', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0104703764', foto: '' },
    { id: 'k2_3', nama: 'FATIMAH SAFINATUNNAJA', nis: '7388', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101228992', foto: '' },
    { id: 'k2_4', nama: 'FIRSA ASNIDAR', nis: '7492', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101777738', foto: '' },
    { id: 'k2_5', nama: 'HASFIANANDA', nis: '7179', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101442850', foto: '' },
    { id: 'k2_6', nama: 'Kartika', nis: '7180', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 3105547053', foto: '' },
    { id: 'k2_7', nama: 'KHALIL FAITH HARITS', nis: '7181', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0101165762', foto: '' },
    { id: 'k2_8', nama: 'KURNIAGIL', nis: '7182', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0108880243', foto: '' },
    { id: 'k2_9', nama: 'MAURA DESWITA MAHARANI', nis: '7183', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0104360039', foto: '' },
    { id: 'k2_10', nama: 'MUH. FARHAN ISMAIL', nis: '7184', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0105298867', foto: '' },
    { id: 'k2_11', nama: 'MUH. PUTRA', nis: '7185', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0098515356', foto: '' },
    { id: 'k2_12', nama: 'MUH. RIZKY SAPUTRA', nis: '6686', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0089209341', foto: '' },
    { id: 'k2_13', nama: 'Muh. Zaki Tri Putra Zainal', nis: '7186', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0107960339', foto: '' },
    { id: 'k2_14', nama: 'MUH.FRENDHYKA MAHA PUTRA', nis: '7187', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0108256984', foto: '' },
    { id: 'k2_15', nama: 'muhammad rifat Ardi', nis: '7188', kelas: 'Kelas 02', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0106635614', foto: '' },
    { id: 'k2_16', nama: 'NABILA', nis: '7189', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0096955983', foto: '' },
    { id: 'k2_17', nama: 'NUR ANISA', nis: '7219', kelas: 'Kelas 02', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101650620', foto: '' }
  ],
  'Kelas 03': [
    { id: 'k3_1', nama: 'ADNAN SEIKH ALGAZALI', nis: '7196', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0101383962', foto: '' },
    { id: 'k3_2', nama: 'AFRAT INAYATULLAH', nis: '7197', kelas: 'Kelas 03', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0095165566', foto: '' },
    { id: 'k3_3', nama: 'Afwan Wanara', nis: '7198', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0107831689', foto: '' },
    { id: 'k3_4', nama: 'AIDIL ALFAYED KELIAN', nis: '7199', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0106675668', foto: '' },
    { id: 'k3_5', nama: 'AIRIN AFRIANI', nis: '7482', kelas: 'Kelas 03', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0103828100', foto: '' },
    { id: 'k3_6', nama: 'AKBAR SANDY', nis: '7200', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0097330180', foto: '' },
    { id: 'k3_7', nama: 'ALIYA FAIZAH ARYANTI', nis: '7201', kelas: 'Kelas 03', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0109339222', foto: '' },
    { id: 'k3_8', nama: 'ALVIN IRWAN SYAHPUTRA', nis: '7202', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0094504102', foto: '' },
    { id: 'k3_9', nama: 'ALYSSA USWATUN HASANA', nis: '7203', kelas: 'Kelas 03', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0107630570', foto: '' },
    { id: 'k3_10', nama: 'ANDI MUH. ALFIAN', nis: '7204', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0108831123', foto: '' },
    { id: 'k3_11', nama: 'MUHAMAD REZA', nis: '6688', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 3085513342', foto: '' },
    { id: 'k3_12', nama: 'NADHIR SYECH MAULANA', nis: '7190', kelas: 'Kelas 03', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0103472712', foto: '' },
    { id: 'k3_13', nama: 'NAILA SYAIKHAH RAFIU', nis: '7191', kelas: 'Kelas 03', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0096043686', foto: '' },
    { id: 'k3_14', nama: 'NAURAH ANASTASYA', nis: '7192', kelas: 'Kelas 03', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106354756', foto: '' }
  ],
  'Kelas 04': [
    { id: 'k4_1', nama: 'ALFADILAH', nis: '269', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101596087', foto: '' },
    { id: 'k4_2', nama: 'ANDIN SAPUTRI', nis: '7205', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0107169178', foto: '' },
    { id: 'k4_3', nama: 'APRILIA TRI UTAMI', nis: '7206', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0107913628', foto: '' },
    { id: 'k4_4', nama: 'ATHIFA RAHMA', nis: '7207', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0103746992', foto: '' },
    { id: 'k4_5', nama: 'AURELLYA INEZ QAULIKHA. K', nis: '7208', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0109324137', foto: '' },
    { id: 'k4_6', nama: 'AZZAHRA PUTRI GIVA SAREWA', nis: '7209', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106005416', foto: '' },
    { id: 'k4_7', nama: 'CHINTA ADZRA QISMIKA', nis: '7548', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0105918470', foto: '' },
    { id: 'k4_8', nama: 'DWITYA MAGFIRAH', nis: '7210', kelas: 'Kelas 04', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0107604892', foto: '' },
    { id: 'k4_9', nama: 'KEYLA ADERSA', nis: '7211', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0108647162', foto: '' },
    { id: 'k4_10', nama: 'KHAIRUL ASSHIDIK KURDIN', nis: '7212', kelas: 'Kelas 04', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0108261646', foto: '' },
    { id: 'k4_11', nama: 'MUH. DZUBYAN SYAFIQ ADILLAH', nis: '7215', kelas: 'Kelas 04', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0104110057', foto: '' },
    { id: 'k4_12', nama: 'MUH. FAUZAN AL - RAHMAT. S', nis: '7213', kelas: 'Kelas 04', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0107498623', foto: '' },
    { id: 'k4_13', nama: 'MUH. SHAFIQ MAARIF RAMADHAN', nis: '7214', kelas: 'Kelas 04', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0107617808', foto: '' },
    { id: 'k4_14', nama: 'NAJWA ALTOFUNNISA', nis: '7216', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0102367484', foto: '' },
    { id: 'k4_15', nama: 'NIA ADELIA', nis: '7218', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0094674247', foto: '' },
    { id: 'k4_16', nama: 'Nur Annisa', nis: '7367', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0096053138', foto: '' },
    { id: 'k4_17', nama: 'NUR AZIZAH PUTRI', nis: '7221', kelas: 'Kelas 04', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101381423', foto: '' }
  ],
  'Kelas 05': [
    { id: 'k5_1', nama: 'ADHYTIA ALFIANDY', nis: '7232', kelas: 'Kelas 05', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0104303738', foto: '' },
    { id: 'k5_2', nama: 'AIRAH', nis: '7268', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101367566', foto: '' },
    { id: 'k5_3', nama: 'ALIVIA PUTRI FIANDRA', nis: '7233', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0102474307', foto: '' },
    { id: 'k5_4', nama: 'ALZENA KAYLA JENY HIDAYAT', nis: '7542', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0102014525', foto: '' },
    { id: 'k5_5', nama: 'AMANDHA ADELINA', nis: '7312', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0103407178', foto: '' },
    { id: 'k5_6', nama: 'ANDI FITRAH', nis: '7237', kelas: 'Kelas 05', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0101212572', foto: '' },
    { id: 'k5_7', nama: 'FERDINAND ALFOLISRA AS LA ODE', nis: '7245', kelas: 'Kelas 05', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0105340403', foto: '' },
    { id: 'k5_8', nama: 'NUR MULIA MUNANDAR', nis: '7222', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0102365651', foto: '' },
    { id: 'k5_9', nama: 'NUR WAQIAH', nis: '7223', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106277356', foto: '' },
    { id: 'k5_10', nama: 'PUPUT SEFTIANI', nis: '7224', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0109368939', foto: '' },
    { id: 'k5_11', nama: 'Rabiatul Awalia', nis: '7225', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 3104363692', foto: '' },
    { id: 'k5_12', nama: 'RAMONA SASKIA', nis: '7226', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106863119', foto: '' },
    { id: 'k5_13', nama: 'RASYA ATHAAL FAIRUZ S.P.', nis: '7227', kelas: 'Kelas 05', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0102155836', foto: '' },
    { id: 'k5_14', nama: 'RATU REGINA PUTRI', nis: '7263', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0107681465', foto: '' },
    { id: 'k5_15', nama: 'SYALSA BILLAH ASIS', nis: '7228', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0105478687', foto: '' },
    { id: 'k5_16', nama: 'WA ODE NURHAYATI RAHMA', nis: '7230', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0105073940', foto: '' },
    { id: 'k5_17', nama: 'Zahwatul Mahdiyyah', nis: '7231', kelas: 'Kelas 05', gender: 'P', kontak: '', catatanKhusus: 'NISN: 3108271795', foto: '' }
  ],
  'Kelas 22': [
    { id: 'k22_1', nama: 'ADHELIA AYU PRATIWI', nis: '7511', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0108690157', foto: '' },
    { id: 'k22_2', nama: 'ARI RAMADAN', nis: '7512', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0104996334', foto: '' },
    { id: 'k22_3', nama: 'ARKAN BADRANI', nis: '7383', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0106326504', foto: '' },
    { id: 'k22_4', nama: 'ARUM AL ASTRID MULTIA', nis: '7513', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0098297157', foto: '' },
    { id: 'k22_5', nama: 'NIZAM AL FAJRIN', nis: '7501', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0104045885', foto: '' },
    { id: 'k22_6', nama: 'NURZAIDA', nis: '7502', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106569112', foto: '' },
    { id: 'k22_7', nama: 'RAHMADANI SAIF', nis: '7536', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106585003', foto: '' },
    { id: 'k22_8', nama: 'RAHMANIA KHOTIMA', nis: '7503', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0105115336', foto: '' },
    { id: 'k22_9', nama: 'RIKI', nis: '7504', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0108936872', foto: '' },
    { id: 'k22_10', nama: 'Rysca Hardiana', nis: '7505', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0102422192', foto: '' },
    { id: 'k22_11', nama: 'SALMAN', nis: '7506', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0102550560', foto: '' },
    { id: 'k22_12', nama: 'SITI FARAJIHAN RIZKY', nis: '7507', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0103270505', foto: '' },
    { id: 'k22_13', nama: 'SRI WAHYUNINGSIH', nis: '7508', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0106853894', foto: '' },
    { id: 'k22_14', nama: 'TIAS ANANTA PUTRI', nis: '7229', kelas: 'Kelas 22', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0104615658', foto: '' },
    { id: 'k22_15', nama: 'WINSAR SAPUTRA', nis: '7509', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0094048460', foto: '' },
    { id: 'k22_16', nama: 'ZULKIFLI', nis: '7510', kelas: 'Kelas 22', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0105303660', foto: '' }
  ],
  'Kelas 59': [
    { id: 'k59_1', nama: 'AFDAL AGUS', nis: '7564', kelas: 'Kelas 59', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0104082611', foto: '' },
    { id: 'k59_2', nama: 'AINI ZHAFIRAH', nis: '7562', kelas: 'Kelas 59', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0101491475', foto: '' },
    { id: 'k59_3', nama: 'DHYNDA QIRANI', nis: '7568', kelas: 'Kelas 59', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0094732508', foto: '' },
    { id: 'k59_4', nama: 'FADLI', nis: '7567', kelas: 'Kelas 59', gender: 'L', kontak: '', catatanKhusus: 'NISN: 0081114179', foto: '' },
    { id: 'k59_5', nama: 'NUR ILMY BASYIRAN AL AZIZ', nis: '7563', kelas: 'Kelas 59', gender: 'P', kontak: '', catatanKhusus: 'NISN: 0095668080', foto: '' }
  ]
};

// Falls back to a procedurally generated but realistic-looking Indonesian list of students if we don't have the exact data
export function getInitialStudentsForClass(className: string): Student[] {
  const normalized = className.trim();
  
  // If we have exact mapped data, return it!
  if (INITIAL_STUDENTS_BY_CLASS[normalized]) {
    return INITIAL_STUDENTS_BY_CLASS[normalized];
  }
  
  // Also try loose match (e.g. "Kelas 1" -> "Kelas 01")
  const pads = normalized.replace(/\d+/, (m) => m.padStart(2, '0'));
  if (INITIAL_STUDENTS_BY_CLASS[pads]) {
    return INITIAL_STUDENTS_BY_CLASS[pads];
  }

  // Generates dummy but elegant realistic names based on the Rombel
  const result: Student[] = [];
  const indonesianFirstNamesL = ['Muhammad', 'Andi', 'Ahmad', 'Aditya', 'Fajar', 'Rizky', 'Bagus', 'Hendra', 'Budi', 'Rian'];
  const indonesianFirstNamesP = ['Siti', 'Indah', 'Dewi', 'Putri', 'Ayu', 'Rini', 'Dina', 'Sari', 'Novi', 'Kartika'];
  const indonesianLastNames = ['Saputra', 'Wahyudi', 'Pratama', 'Hidayat', 'Kusuma', 'Lestari', 'Sari', 'Utami', 'Nugroho', 'Wijaya'];

  // Seed list containing 15-18 pupils
  const hash = className.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const size = 15 + (hash % 4); // 15 to 18 students

  for (let i = 1; i <= size; i++) {
    const isMale = (hash + i) % 2 === 0;
    const firstList = isMale ? indonesianFirstNamesL : indonesianFirstNamesP;
    const first = firstList[(hash * i) % firstList.length];
    const last = indonesianLastNames[(hash + i) % indonesianLastNames.length];
    
    const idNum = 7000 + (hash % 500) + i;
    const nisnNum = '010' + String(1000000 + (hash * 13 + i * 27) % 8999999);
    
    result.push({
      id: `generated_${normalized.replace(/\s+/g, '_')}_${i}`,
      nama: `${first} ${last}`.toUpperCase(),
      nis: String(idNum),
      kelas: normalized,
      gender: isMale ? 'L' : 'P',
      kontak: '',
      catatanKhusus: `NISN: ${nisnNum}`,
      foto: ''
    });
  }

  return result;
}

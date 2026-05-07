/* app-core */
/************************************************************
 * NOTES FRONTEND SPA - FULL LOCAL MODE + BACKEND READY
 * Mode contoh aktif untuk uji coba tanpa Kode.gs.
 ************************************************************/
const LOCAL_MODE = !(window.NOTES_CONFIG && window.NOTES_CONFIG.USE_GAS_BACKEND === true);

const KONFIG_FRONTEND = {
  logoGif: 'https://ik.imagekit.io/logojkdiy/App%20Web%20=%20Notes.png?updatedAt=1777993446768',
  appName: 'NOTES',
  footer: '© 2026 OJK DIY – NOTES System'
};

const state = {
  token: localStorage.getItem('notes_token') || '',
  user: null,
  role: '',
  cacheUsers: [],
  cacheRiwayat: [],
  cacheIzin: [],
  chartTren: null,
  halamanUserAktif: 'userHome',
  halamanAdminAktif: 'adminHome',
  kalenderUserBulan: new Date().getMonth() + 1,
  kalenderUserTahun: new Date().getFullYear(),
  kalenderAdminBulan: new Date().getMonth() + 1,
  kalenderAdminTahun: new Date().getFullYear(),
  confirmResolve: null,
  modeGelap: localStorage.getItem('notes_dark') === 'true'
};

const bulanNama = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

const hariNama = [
  'Min',
  'Sen',
  'Sel',
  'Rab',
  'Kam',
  'Jum',
  'Sab'
];

const DB = {
  users: [
    {
      userId: 'USR-ADMIN-001',
      nama: 'Admin OJK DIY',
      email: 'admin@notes.test',
      wa: '081100000001',
      password: 'admin123',
      role: 'admin',
      status: 'aktif',
      tanggalDaftar: '2026-01-01',
      tanggalAktif: '2026-01-01',
      fotoProfil: ''
    },
    {
      userId: 'USR-USER-001',
      nama: 'Andi Pratama',
      email: 'user@notes.test',
      wa: '081234567890',
      password: 'user123',
      role: 'user',
      status: 'aktif',
      tanggalDaftar: '2026-04-01',
      tanggalAktif: '2026-04-02',
      fotoProfil: ''
    },
    {
      userId: 'USR-USER-002',
      nama: 'Siti Rahmawati',
      email: 'siti@notes.test',
      wa: '081234567891',
      password: 'user123',
      role: 'user',
      status: 'aktif',
      tanggalDaftar: '2026-04-05',
      tanggalAktif: '2026-04-06',
      fotoProfil: ''
    },
    {
      userId: 'USR-USER-003',
      nama: 'Bima Santoso',
      email: 'bima@notes.test',
      wa: '081234567892',
      password: 'user123',
      role: 'user',
      status: 'pending',
      tanggalDaftar: '2026-05-03',
      tanggalAktif: '',
      fotoProfil: ''
    }
  ],
  laporan: [],
  izin: [],
  logGenerate: [],
  settings: {
    jamMulaiDefault: '08:00',
    jamSelesaiDefault: '17:00',
    batasLapor: '18:00',
    minimalUraian: 20,
    fiturBroadcast: true,
    fiturEditLaporan: true,
    labelInstansi: 'OJK DIY'
  }
};

function seedContohData() {
  const today = new Date();
  const sampleUraian = [
    'Membantu rekap data kegiatan edukasi keuangan dan memeriksa kelengkapan dokumen pendukung.',
    'Mengikuti briefing pagi, menyusun ringkasan materi, dan melakukan input data laporan harian.',
    'Membantu dokumentasi kegiatan internal serta menyusun daftar hadir peserta kegiatan.',
    'Melakukan pengecekan arsip digital dan klasifikasi dokumen sesuai kategori kegiatan.',
    'Membantu pembuatan draft laporan kegiatan dan validasi bukti dokumentasi.'
  ];
  for (let i = 0; i < 18; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    DB.laporan.push({
      laporanId: 'LAP-DMY-A-' + i,
      userId: 'USR-USER-001',
      nama: 'Andi Pratama',
      tanggal: iso(d),
      uraian: sampleUraian[i % sampleUraian.length],
      jamMulai: '08:00',
      jamSelesai: i % 3 === 0 ? '16:30' : '17:00',
      fotoUrl: 'https://drive.google.com/placeholder-foto-' + i,
      fotoFileId: 'FILE-DMY-' + i,
      statusEdit: i === 2,
      createdAt: iso(d) + 'T09:00:00'
    });
  }
  for (let i = 0; i < 12; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    DB.laporan.push({
      laporanId: 'LAP-DMY-S-' + i,
      userId: 'USR-USER-002',
      nama: 'Siti Rahmawati',
      tanggal: iso(d),
      uraian: sampleUraian[(i + 2) % sampleUraian.length],
      jamMulai: '08:15',
      jamSelesai: '16:45',
      fotoUrl: 'https://drive.google.com/placeholder-foto-siti-' + i,
      fotoFileId: 'FILE-DMY-S-' + i,
      statusEdit: false,
      createdAt: iso(d) + 'T09:30:00'
    });
  }
  DB.izin.push({
    izinId: 'IZN-DMY-001',
    userId: 'USR-USER-001',
    nama: 'Andi Pratama',
    tanggal: isoOffset(-4),
    jenis: 'Izin',
    keterangan: 'Mengikuti kegiatan akademik kampus yang tidak dapat ditinggalkan.',
    status: 'tercatat',
    pdfUrl: '#',
    createdAt: isoOffset(-4) + 'T08:00:00'
  });
  DB.izin.push({
    izinId: 'IZN-DMY-002',
    userId: 'USR-USER-002',
    nama: 'Siti Rahmawati',
    tanggal: isoOffset(-7),
    jenis: 'Sakit',
    keterangan: 'Istirahat karena kondisi kesehatan kurang baik.',
    status: 'tercatat',
    pdfUrl: '#',
    createdAt: isoOffset(-7) + 'T08:10:00'
  });
  DB.logGenerate.push({
    logId: 'GEN-DMY-001',
    adminId: 'USR-ADMIN-001',
    namaAdmin: 'Admin OJK DIY',
    filterUser: 'semua',
    tanggalMulai: isoOffset(-7),
    tanggalSelesai: isoOffset(0),
    format: 'PDF',
    fileUrl: '#',
    createdAt: isoOffset(0) + 'T10:00:00'
  });
}

seedContohData();

function el(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>'"]/g, function(s) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[s];
  });
}

function iso(d) {
  const date = new Date(d);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoOffset(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return iso(d);
}

function todayISO() {
  return iso(new Date());
}

function formatTanggal(t) {
  if (!t) return '-';
  const d = new Date(t);
  if (isNaN(d)) return escapeHtml(String(t));
  return `${String(d.getDate()).padStart(2, '0')} ${bulanNama[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTanggalPendek(t) {
  if (!t) return '-';
  const d = new Date(t);
  if (isNaN(d)) return escapeHtml(String(t));
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function inisial(nama) {
  return (nama || '?').trim().charAt(0).toUpperCase();
}

function buatId(prefix) {
  return prefix + '-' + Math.random().toString(36).slice(2, 8).toUpperCase() + '-' + Date.now();
}

function tampilLoading(teks = 'Mohon tunggu sebentar...') {
  el('loadingText').textContent = teks;
  el('loadingOverlay').classList.remove('hidden');
  el('loadingOverlay').classList.add('flex');
}

function sembunyiLoading() {
  el('loadingOverlay').classList.add('hidden');
  el('loadingOverlay').classList.remove('flex');
}

function toast(judul, pesan = '', tipe = 'success') {
  const wrap = el('toastWrap');
  const div = document.createElement('div');
  div.className = `toast ${tipe}`;
  div.innerHTML = `
    <div class="font-extrabold text-sm text-brand-navy dark:text-white">${escapeHtml(judul)}</div>
    ${pesan ? `<div class="text-xs text-slate-600 dark:text-slate-300 mt-1">${escapeHtml(pesan)}</div>` : ''}
  `;
  wrap.appendChild(div);
  setTimeout(function() {
    div.style.opacity = '0';
    div.style.transform = 'translateY(10px)';
    setTimeout(function() { div.remove(); }, 250);
  }, 4200);
}

function tampilModal(judul, isi, opsi = {}) {
  el('modalTitle').innerHTML = judul;
  el('modalBody').innerHTML = isi;
  if (opsi.subjudul) {
    el('modalSubTitle').textContent = opsi.subjudul;
    el('modalSubTitle').classList.remove('hidden');
  } else {
    el('modalSubTitle').classList.add('hidden');
  }
  if (opsi.footer !== undefined) {
    el('modalFooter').innerHTML = opsi.footer;
  } else {
    el('modalFooter').innerHTML = '<button class="btn btn-navy" onclick="tutupModal()">Tutup</button>';
  }
  el('modalGlobal').classList.remove('hidden');
  el('modalGlobal').classList.add('flex');
}

function tutupModal() {
  el('modalGlobal').classList.add('hidden');
  el('modalGlobal').classList.remove('flex');
}

function konfirmasi(judul, teks) {
  el('confirmTitle').textContent = judul;
  el('confirmText').textContent = teks;
  el('confirmModal').classList.remove('hidden');
  el('confirmModal').classList.add('flex');
  return new Promise(resolve => state.confirmResolve = resolve);
}

function jawabKonfirmasi(nilai) {
  el('confirmModal').classList.add('hidden');
  el('confirmModal').classList.remove('flex');
  if (state.confirmResolve) state.confirmResolve(nilai);
  state.confirmResolve = null;
}

function terapkanModeGelap() {
  if (state.modeGelap) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  localStorage.setItem('notes_dark', String(state.modeGelap));
}

function toggleModeGelap() {
  state.modeGelap = !state.modeGelap;
  terapkanModeGelap();
  toast('Mode Tampilan', state.modeGelap ? 'Mode gelap diaktifkan.' : 'Mode terang diaktifkan.');
}

terapkanModeGelap();

function gantiView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  el(viewId).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function gantiSubview(parentSelector, subviewId) {
  document.querySelectorAll(`${parentSelector} .subview`).forEach(v => v.classList.remove('active'));
  el(subviewId).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function panggilBackend(namaFungsi, ...args) {
  if (LOCAL_MODE) {
    return panggilContoh(namaFungsi, ...args);
  }
  tampilLoading('Menghubungi server NOTES...');
  return new Promise((resolve, reject) => {
    try {
      google.script.run
        .withSuccessHandler(res => { sembunyiLoading(); resolve(res); })
        .withFailureHandler(err => {
          sembunyiLoading();
          const pesan = err && err.message ? err.message : String(err);
          toast('Gagal', pesan, 'error');
          reject(err);
        })[namaFungsi](...args);
    } catch (e) {
      sembunyiLoading();
      toast('Lingkungan tidak valid', 'Aplikasi harus dijalankan sebagai Web App Google Apps Script.', 'error');
      reject(e);
    }
  });
}

function panggilContoh(namaFungsi, ...args) {
  tampilLoading('Memproses data contoh NOTES...');
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const fn = contohApi[namaFungsi];
        if (!fn) throw new Error('Fungsi contoh belum tersedia: ' + namaFungsi);
        const hasil = fn(...args);
        sembunyiLoading();
        resolve(hasil);
      } catch (err) {
        sembunyiLoading();
        toast('Gagal', err.message || String(err), 'error');
        reject(err);
      }
    }, 280);
  });
}

const contohApi = {
  login(email, password) {
    const user = DB.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user) throw new Error('Email tidak ditemukan.');
    if (user.password !== password) throw new Error('Password salah.');
    if (user.status === 'pending') throw new Error('Akun masih menunggu persetujuan admin.');
    if (user.status !== 'aktif') throw new Error('Akun tidak aktif.');
    const token = 'LOCAL-' + user.userId + '-' + Date.now();
    localStorage.setItem('contoh_user_id', user.userId);
    return { token, user: bersihkanUser(user) };
  },
  daftar(data) {
    if (DB.users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) throw new Error('Email sudah terdaftar.');
    DB.users.push({
      userId: buatId('USR'),
      nama: data.nama,
      email: data.email,
      wa: data.wa,
      password: data.password,
      role: 'user',
      status: 'pending',
      tanggalDaftar: todayISO(),
      tanggalAktif: '',
      fotoProfil: ''
    });
    return { ok: true, pesan: 'Pendaftaran contoh berhasil. Akun masuk antrean approval.' };
  },
  lupaPassword(email) {
    const user = DB.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user) throw new Error('Email tidak ditemukan.');
    return { ok: true, pesan: 'Instruksi reset contoh dikirim. Kode simulasi: RESET-2026.' };
  },
  logout() {
    localStorage.removeItem('contoh_user_id');
    return { ok: true };
  },
  ambilProfil() {
    const id = localStorage.getItem('contoh_user_id');
    const user = DB.users.find(u => u.userId === id);
    if (!user) throw new Error('Sesi contoh berakhir.');
    return bersihkanUser(user);
  },
  ambilRingkasanUser() {
    const user = getCurrentContohUser();
    const laporan = DB.laporan.filter(l => l.userId === user.userId);
    const izin = DB.izin.filter(i => i.userId === user.userId);
    const sudah = laporan.some(l => l.tanggal === todayISO());
    return {
      user: bersihkanUser(user),
      statusHariIni: sudah ? 'Sudah Lapor' : 'Belum Lapor',
      totalLaporan: laporan.length,
      totalIzin: izin.length,
      terakhir: laporan.slice().sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal)).slice(0, 5)
    };
  },
  ambilDataKalender(token, bulan, tahun, userIdOpsional) {
    const current = getCurrentContohUser();
    const targetUserId = current.role === 'admin' ? (userIdOpsional || '') : current.userId;
    const hasil = {};
    DB.laporan.forEach(l => {
      const d = new Date(l.tanggal);
      if (d.getMonth() + 1 == bulan && d.getFullYear() == tahun && (!targetUserId || l.userId === targetUserId)) {
        if (!hasil[l.tanggal]) hasil[l.tanggal] = { tanggal: l.tanggal, jumlah: 0, kegiatan: [], izin: [] };
        hasil[l.tanggal].jumlah++;
        hasil[l.tanggal].kegiatan.push(l);
      }
    });
    DB.izin.forEach(i => {
      const d = new Date(i.tanggal);
      if (d.getMonth() + 1 == bulan && d.getFullYear() == tahun && (!targetUserId || i.userId === targetUserId)) {
        if (!hasil[i.tanggal]) hasil[i.tanggal] = { tanggal: i.tanggal, jumlah: 0, kegiatan: [], izin: [] };
        hasil[i.tanggal].izin.push(i);
      }
    });
    return hasil;
  },
  simpanLaporan(token, payload) {
    const user = getCurrentContohUser();
    const laporan = {
      laporanId: buatId('LAP'),
      userId: user.userId,
      nama: user.nama,
      tanggal: payload.tanggal,
      uraian: payload.uraian,
      jamMulai: payload.jamMulai,
      jamSelesai: payload.jamSelesai,
      fotoUrl: '#contoh-foto-terkompresi',
      fotoFileId: 'LOCAL-FILE',
      statusEdit: false,
      createdAt: new Date().toISOString()
    };
    DB.laporan.push(laporan);
    return { ok: true, pesan: 'Laporan contoh berhasil disimpan.', laporanId: laporan.laporanId, fotoUrl: laporan.fotoUrl };
  },
  editLaporan(token, payload) {
    const user = getCurrentContohUser();
    const laporan = DB.laporan.find(l => l.laporanId === payload.laporanId && l.userId === user.userId);
    if (!laporan) throw new Error('Laporan tidak ditemukan.');
    if (!laporan.statusEdit) throw new Error('Laporan belum diizinkan untuk diedit.');
    laporan.tanggal = payload.tanggal;
    laporan.uraian = payload.uraian;
    laporan.jamMulai = payload.jamMulai;
    laporan.jamSelesai = payload.jamSelesai;
    laporan.statusEdit = false;
    return { ok: true, pesan: 'Laporan contoh berhasil diperbarui.' };
  },
  ambilRiwayatLaporan(token, bulan, tahun) {
    const user = getCurrentContohUser();
    return DB.laporan
      .filter(l => l.userId === user.userId)
      .filter(l => {
        const d = new Date(l.tanggal);
        return (!bulan || d.getMonth() + 1 == bulan) && (!tahun || d.getFullYear() == tahun);
      })
      .sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal));
  },
  unduhLaporanHarian(token, laporanId) {
    return { ok: true, url: '#contoh-pdf-' + laporanId };
  },
  ajukanIzin(token, data) {
    const user = getCurrentContohUser();
    const izin = {
      izinId: buatId('IZN'),
      userId: user.userId,
      nama: user.nama,
      tanggal: data.tanggal,
      jenis: data.jenis,
      keterangan: data.keterangan,
      status: 'tercatat',
      pdfUrl: '#contoh-tiket-izin',
      createdAt: new Date().toISOString()
    };
    DB.izin.push(izin);
    return { ok: true, pesan: 'Pengajuan contoh berhasil dicatat.', pdfUrl: izin.pdfUrl };
  },
  ambilRiwayatIzin() {
    const user = getCurrentContohUser();
    return DB.izin.filter(i => i.userId === user.userId).sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal));
  },
  ambilRingkasanAdmin() {
    const users = DB.users;
    const today = todayISO();
    const tren = {};
    for (let i = 6; i >= 0; i--) {
      const key = isoOffset(-i);
      tren[key] = DB.laporan.filter(l => l.tanggal === key).length;
    }
    return {
      totalAktif: users.filter(u => u.role === 'user' && u.status === 'aktif').length,
      totalPending: users.filter(u => u.role === 'user' && u.status === 'pending').length,
      laporanHariIni: DB.laporan.filter(l => l.tanggal === today).length,
      izinHariIni: DB.izin.filter(i => i.tanggal === today).length,
      tren
    };
  },
  ambilDaftarPending() {
    return DB.users.filter(u => u.role === 'user' && u.status === 'pending').map(bersihkanUser);
  },
  approveUser(token, userId) {
    const u = DB.users.find(x => x.userId === userId);
    if (!u) throw new Error('User tidak ditemukan.');
    u.status = 'aktif';
    u.tanggalAktif = todayISO();
    return { ok: true, pesan: 'User contoh berhasil disetujui.' };
  },
  rejectUser(token, userId, alasan) {
    const u = DB.users.find(x => x.userId === userId);
    if (!u) throw new Error('User tidak ditemukan.');
    u.status = 'ditolak';
    u.alasanTolak = alasan;
    return { ok: true, pesan: 'User contoh berhasil ditolak.' };
  },
  ambilSemuaUser() {
    return DB.users.filter(u => u.role === 'user').map(u => {
      const days = new Set(DB.laporan.filter(l => l.userId === u.userId).map(l => l.tanggal));
      return { ...bersihkanUser(u), totalHariKerja: days.size };
    });
  },
  aktifkanUser(token, userId) {
    const u = DB.users.find(x => x.userId === userId);
    u.status = 'aktif';
    return { ok: true, pesan: 'User contoh diaktifkan.' };
  },
  nonaktifkanUser(token, userId) {
    const u = DB.users.find(x => x.userId === userId);
    u.status = 'nonaktif';
    return { ok: true, pesan: 'User contoh dinonaktifkan.' };
  },
  ambilDetailAbsensiUser(token, userId) {
    const user = DB.users.find(u => u.userId === userId);
    const laporan = DB.laporan.filter(l => l.userId === userId).sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal));
    const izin = DB.izin.filter(i => i.userId === userId);
    return { user: bersihkanUser(user), laporan, izin };
  },
  beriIzinEdit(token, laporanId) {
    const laporan = DB.laporan.find(l => l.laporanId === laporanId);
    if (!laporan) throw new Error('Laporan tidak ditemukan.');
    laporan.statusEdit = true;
    return { ok: true, pesan: 'Izin edit contoh diberikan.' };
  },
  previewLaporan(token, filter) {
    const data = filterLaporanGenerate(filter);
    return {
      total: data.length,
      totalUser: new Set(data.map(d => d.userId)).size,
      totalHari: new Set(data.map(d => d.userId + '-' + d.tanggal)).size,
      data: data.slice(0, 20)
    };
  },
  generateLaporan(token, filter) {
    const admin = getCurrentContohUser();
    const id = buatId('GEN');
    const row = {
      logId: id,
      adminId: admin.userId,
      namaAdmin: admin.nama,
      filterUser: filter.userId,
      tanggalMulai: filter.tanggalMulai,
      tanggalSelesai: filter.tanggalSelesai,
      format: filter.format,
      fileUrl: '#contoh-file-generate-' + id,
      createdAt: new Date().toISOString()
    };
    DB.logGenerate.unshift(row);
    return { ok: true, pesan: 'Laporan contoh berhasil dibuat.', url: row.fileUrl };
  },
  ambilLogGenerate() {
    return DB.logGenerate.slice();
  },
  kirimBroadcast(token, data) {
    const target = data.userId === 'semua'
      ? DB.users.filter(u => u.role === 'user' && u.status === 'aktif')
      : DB.users.filter(u => u.userId === data.userId);
    return { ok: true, pesan: 'Broadcast contoh terkirim ke ' + target.length + ' penerima.' };
  },
  simpanPengaturan(token, data) {
    DB.settings = { ...DB.settings, ...data };
    return { ok: true, pesan: 'Pengaturan contoh berhasil disimpan.' };
  },
  ambilPengaturan() {
    return DB.settings;
  }
};

function bersihkanUser(u) {
  if (!u) return null;
  return {
    userId: u.userId,
    nama: u.nama,
    email: u.email,
    wa: u.wa,
    role: u.role,
    status: u.status,
    fotoProfil: u.fotoProfil || '',
    tanggalDaftar: u.tanggalDaftar,
    tanggalAktif: u.tanggalAktif
  };
}

function getCurrentContohUser() {
  const id = localStorage.getItem('contoh_user_id');
  const user = DB.users.find(u => u.userId === id);
  if (!user) throw new Error('Sesi contoh tidak ditemukan. Silakan login ulang.');
  return user;
}

function filterLaporanGenerate(filter) {
  return DB.laporan.filter(l => {
    const byUser = !filter.userId || filter.userId === 'semua' || l.userId === filter.userId;
    const byStart = !filter.tanggalMulai || l.tanggal >= filter.tanggalMulai;
    const byEnd = !filter.tanggalSelesai || l.tanggal <= filter.tanggalSelesai;
    return byUser && byStart && byEnd;
  });
}

function uiKartuMetrik(label, nilai, ikon, warna) {
  const map = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    blue: 'bg-brand-blue',
    red: 'bg-red-500',
    navy: 'bg-brand-navy'
  };
  return `
    <div class="panel p-5 flex items-center gap-4">
      <div class="w-14 h-14 rounded-2xl ${map[warna] || map.blue} text-white flex items-center justify-center">
        <i class="ph ${ikon} text-3xl"></i>
      </div>
      <div class="min-w-0">
        <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(label)}</p>
        <h3 class="heading text-2xl font-black text-brand-navy dark:text-white truncate">${escapeHtml(nilai)}</h3>
      </div>
    </div>`;
}

function uiEmpty(icon, text) {
  return `
    <div class="panel p-10 text-center text-slate-500 dark:text-slate-400">
      <i class="ph ${icon} text-5xl"></i>
      <p class="mt-3 font-semibold">${escapeHtml(text)}</p>
    </div>`;
}

function tampilkanAuth(mode) {
  document.querySelectorAll('.auth-view').forEach(v => v.classList.add('hidden'));
  document.querySelectorAll('.auth-tab').forEach(t => {
    t.classList.remove('bg-white', 'dark:bg-slate-950', 'shadow-sm');
    t.classList.add('text-slate-600', 'dark:text-slate-300');
  });
  const mapping = {
    login: ['formLogin', 'tabLogin'],
    daftar: ['formDaftar', 'tabDaftar'],
    lupa: ['formLupa', 'tabLupa']
  };
  el(mapping[mode][0]).classList.remove('hidden');
  el(mapping[mode][1]).classList.add('bg-white', 'dark:bg-slate-950', 'shadow-sm');
  el(mapping[mode][1]).classList.remove('text-slate-600', 'dark:text-slate-300');
}

function togglePassword(id) {
  const input = el(id);
  input.type = input.type === 'password' ? 'text' : 'password';
}

function ukurPassword() {
  const p = el('daftarPassword').value;
  let skor = 0;
  if (p.length >= 6) skor++;
  if (/[A-Z]/.test(p)) skor++;
  if (/[0-9]/.test(p)) skor++;
  if (/[^A-Za-z0-9]/.test(p)) skor++;
  const meter = el('passwordMeter');
  meter.style.width = `${skor * 25}%`;
  meter.className = 'h-full transition-all ' + (skor <= 1 ? 'bg-red-500' : skor <= 3 ? 'bg-yellow-500' : 'bg-green-500');
  el('passwordHint').textContent = skor <= 1 ? 'Password masih lemah.' : skor <= 3 ? 'Password cukup, disarankan tambah simbol/huruf besar.' : 'Password kuat.';
}

el('formLogin').addEventListener('submit', async function(e) {
  e.preventDefault();
  const email = el('loginEmail').value.trim();
  const password = el('loginPassword').value;
  if (!email || !password) return toast('Validasi', 'Email dan password wajib diisi.', 'warning');
  const res = await panggilBackend('login', email, password);
  state.token = res.token;
  state.user = res.user;
  state.role = res.user.role;
  localStorage.setItem('notes_token', state.token);
  toast('Berhasil Masuk', `Selamat datang, ${res.user.nama}`);
  if (state.role === 'admin') mulaiAdmin();
  else mulaiUser();
});

el('formDaftar').addEventListener('submit', async function(e) {
  e.preventDefault();
  const payload = {
    nama: el('daftarNama').value.trim(),
    email: el('daftarEmail').value.trim(),
    wa: el('daftarWa').value.trim(),
    password: el('daftarPassword').value
  };
  if (!payload.nama || !payload.email || !payload.wa || !payload.password) return toast('Validasi', 'Semua kolom pendaftaran wajib diisi.', 'warning');
  const res = await panggilBackend('daftar', payload);
  tampilModal('Pendaftaran Berhasil', `<p>${escapeHtml(res.pesan)}</p><p class="mt-3 text-slate-600 dark:text-slate-300">Silakan menunggu approval admin OJK DIY.</p>`);
  e.target.reset();
  ukurPassword();
  tampilkanAuth('login');
});

el('formLupa').addEventListener('submit', async function(e) {
  e.preventDefault();
  const email = el('lupaEmail').value.trim();
  if (!email) return toast('Validasi', 'Email wajib diisi.', 'warning');
  const res = await panggilBackend('lupaPassword', email);
  tampilModal('Instruksi Reset Dikirim', `<p>${escapeHtml(res.pesan)}</p>`);
  e.target.reset();
});

async function aksiLogout() {
  const ok = await konfirmasi('Keluar dari Portal?', 'Sesi Anda akan diakhiri dan Anda perlu login kembali.');
  if (!ok) return;
  try { await panggilBackend('logout', state.token); } catch(e) {}
  localStorage.removeItem('notes_token');
  localStorage.removeItem('contoh_user_id');
  state.token = '';
  state.user = null;
  state.role = '';
  gantiView('loginPage');
  toast('Logout Berhasil', 'Anda telah keluar dari Portal NOTES.');
}

function mulaiUser() {
  gantiView('userDashboard');
  isiIdentitasUser();
  renderFormLapor();
  renderRiwayatShell();
  renderIzinShell();
  renderProfilUser();
  muatUserHome();
}

function isiIdentitasUser() {
  const u = state.user || {};
  el('userNamaSide').textContent = u.nama || 'Pengguna';
  el('userEmailSide').textContent = u.email || '-';
  el('userAvatarSide').textContent = inisial(u.nama);
}

function navigasiUser(id) {
  state.halamanUserAktif = id;
  gantiSubview('#userDashboard', id);
  document.querySelectorAll('[data-nav-user]').forEach(b => b.classList.toggle('active', b.dataset.navUser === id));
  document.querySelectorAll('[data-mobile-user]').forEach(b => b.classList.toggle('active', b.dataset.mobileUser === id));
  if (id === 'userHome') muatUserHome();
  if (id === 'userRiwayat') muatRiwayatLaporan();
  if (id === 'userIzin') muatRiwayatIzin();
  if (id === 'userProfil') renderProfilUser();
}

async function muatUserHome() {
  const ring = await panggilBackend('ambilRingkasanUser', state.token);
  state.user = ring.user;
  isiIdentitasUser();
  const kalender = await panggilBackend('ambilDataKalender', state.token, state.kalenderUserBulan, state.kalenderUserTahun, '');
  el('userHome').innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
      <div>
        <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Halo, ${escapeHtml(ring.user.nama)}</h1>
        <p class="text-slate-500 dark:text-slate-400 mt-1">Berikut ringkasan kegiatan dan kehadiran Anda.</p>
      </div>
      <div class="panel-noshadow px-4 py-3 flex items-center gap-3">
        <i class="ph ph-calendar text-brand-blue text-2xl"></i>
        <div><p class="text-xs text-slate-500">Hari ini</p><p class="font-extrabold">${formatTanggal(new Date())}</p></div>
      </div>
    </div>
    <div class="grid md:grid-cols-3 gap-4 mb-6">
      ${uiKartuMetrik('Status Hari Ini', ring.statusHariIni, 'ph-calendar-check', ring.statusHariIni === 'Sudah Lapor' ? 'green' : 'yellow')}
      ${uiKartuMetrik('Total Laporan', ring.totalLaporan || 0, 'ph-file-text', 'blue')}
      ${uiKartuMetrik('Total Izin/Sakit', ring.totalIzin || 0, 'ph-first-aid-kit', 'red')}
    </div>
    <div class="grid lg:grid-cols-3 gap-6">
      <div class="panel p-5 lg:col-span-2">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Kalender Kegiatan</h2><p class="text-xs text-slate-500">Klik tanggal untuk melihat detail kegiatan.</p></div>
          <div class="flex items-center gap-2"><button class="btn btn-soft px-3 py-2" onclick="ubahBulanUser(-1)"><i class="ph ph-caret-left"></i></button><span class="font-extrabold min-w-[150px] text-center">${bulanNama[state.kalenderUserBulan-1]} ${state.kalenderUserTahun}</span><button class="btn btn-soft px-3 py-2" onclick="ubahBulanUser(1)"><i class="ph ph-caret-right"></i></button></div>
        </div>
        ${renderKalender(state.kalenderUserBulan, state.kalenderUserTahun, kalender, 'user')}
      </div>
      <div class="panel p-5">
        <div class="flex items-center justify-between mb-4"><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Kegiatan Terakhir</h2><button class="text-brand-blue text-sm font-extrabold" onclick="navigasiUser('userRiwayat')">Lihat Semua</button></div>
        <div class="space-y-3">${(ring.terakhir || []).map(kartuAktivitas).join('') || uiMiniEmpty('Belum ada laporan.')}</div>
      </div>
    </div>`;
}

function uiMiniEmpty(text) {
  return `<div class="text-center py-12 text-slate-500"><i class="ph ph-folder-open text-4xl"></i><p class="mt-2">${escapeHtml(text)}</p></div>`;
}

function kartuAktivitas(item) {
  return `<button class="w-full text-left rounded-2xl bg-slate-50 dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 p-4" onclick='tampilDetailLaporan(${JSON.stringify(item).replace(/'/g,"&#39;")})'><div class="flex items-center justify-between gap-3"><b class="text-brand-navy dark:text-white">${formatTanggal(item.tanggal)}</b><span class="badge badge-blue">${escapeHtml(item.jamMulai || '-')} - ${escapeHtml(item.jamSelesai || '-')}</span></div><p class="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-3">${escapeHtml(item.uraian || '')}</p></button>`;
}

async function ubahBulanUser(delta) {
  state.kalenderUserBulan += delta;
  if (state.kalenderUserBulan < 1) { state.kalenderUserBulan = 12; state.kalenderUserTahun--; }
  if (state.kalenderUserBulan > 12) { state.kalenderUserBulan = 1; state.kalenderUserTahun++; }
  await muatUserHome();
}

function renderFormLapor() {
  el('userLapor').innerHTML = `
    <div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Lapor Kerja</h1><p class="text-slate-500 mt-1">Isi laporan harian dengan validasi otomatis dan unggah foto bukti.</p></div>
    <div class="grid lg:grid-cols-3 gap-6">
      <form id="formLapor" class="panel p-6 lg:col-span-2 space-y-5">
        <div class="grid md:grid-cols-3 gap-4"><div class="floating md:col-span-1"><input id="lapTanggal" type="date" placeholder=" " value="${todayISO()}" required><label>Tanggal</label></div><div class="floating"><input id="lapJamMulai" type="time" placeholder=" " value="${DB.settings.jamMulaiDefault}" required oninput="validasiFormLaporRealtime()"><label>Jam Mulai</label></div><div class="floating"><input id="lapJamSelesai" type="time" placeholder=" " value="${DB.settings.jamSelesaiDefault}" required oninput="validasiFormLaporRealtime()"><label>Jam Selesai</label></div></div>
        <div class="floating"><textarea id="lapUraian" placeholder=" " rows="8" required oninput="validasiFormLaporRealtime()"></textarea><label>Uraian Kegiatan</label></div>
        <div id="validasiLapor" class="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-600 dark:text-slate-300">Validasi realtime akan muncul di sini.</div>
        <div class="panel-noshadow p-4 bg-slate-50 dark:bg-slate-900"><label class="font-extrabold text-brand-navy dark:text-white flex items-center gap-2"><i class="ph ph-image"></i>Upload Foto Bukti <span class="text-red-500">*</span></label><input id="lapFoto" type="file" accept="image/*" class="mt-3 block w-full rounded-xl border bg-white dark:bg-slate-950 dark:border-slate-800 p-3" required onchange="previewFotoLaporan()"><p class="text-xs text-slate-500 mt-2">Foto dikompresi otomatis menggunakan Canvas API.</p><div id="previewFotoWrap" class="hidden mt-4"><img id="previewFoto" class="rounded-2xl border max-h-64 object-cover" alt="Preview foto"></div></div>
        <div class="flex flex-col sm:flex-row gap-3 justify-end"><button type="button" class="btn btn-soft" onclick="resetFormLapor()"><i class="ph ph-arrow-counter-clockwise"></i>Reset</button><button id="btnSubmitLapor" type="submit" class="btn btn-primary"><i class="ph ph-paper-plane-tilt"></i>Simpan Laporan</button></div>
      </form>
      <div class="panel p-6 h-fit"><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Panduan Lapor</h2><ul class="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-6"><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i><span>Jam selesai harus lebih besar dari jam mulai.</span></li><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i><span>Uraian minimal ${DB.settings.minimalUraian} karakter.</span></li><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i><span>Foto bukti wajib diunggah.</span></li></ul></div>
    </div>`;
  el('formLapor').addEventListener('submit', submitLaporan);
  validasiFormLaporRealtime();
}

function validasiFormLaporRealtime() {
  if (!el('lapUraian')) return true;
  const uraian = el('lapUraian').value.trim();
  const mulai = el('lapJamMulai').value;
  const selesai = el('lapJamSelesai').value;
  const pesan = [];
  if (uraian.length < DB.settings.minimalUraian) pesan.push(`Uraian minimal ${DB.settings.minimalUraian} karakter. Saat ini ${uraian.length} karakter.`);
  if (mulai && selesai && selesai <= mulai) pesan.push('Jam selesai harus lebih besar dari jam mulai.');
  const valid = pesan.length === 0;
  el('validasiLapor').className = valid ? 'rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900 p-4 text-sm text-green-700 dark:text-green-200' : 'rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900 p-4 text-sm text-yellow-800 dark:text-yellow-200';
  el('validasiLapor').innerHTML = valid ? '<b>Validasi OK.</b> Laporan siap dikirim.' : pesan.map(p => `<div>• ${escapeHtml(p)}</div>`).join('');
  el('btnSubmitLapor').disabled = !valid;
  return valid;
}

function resetFormLapor() {
  el('formLapor').reset();
  el('lapTanggal').value = todayISO();
  el('lapJamMulai').value = DB.settings.jamMulaiDefault;
  el('lapJamSelesai').value = DB.settings.jamSelesaiDefault;
  el('previewFotoWrap').classList.add('hidden');
  validasiFormLaporRealtime();
}

function previewFotoLaporan() {
  const file = el('lapFoto').files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  el('previewFoto').src = url;
  el('previewFotoWrap').classList.remove('hidden');
}

async function submitLaporan(e) {
  e.preventDefault();
  if (!validasiFormLaporRealtime()) return;
  const file = el('lapFoto').files[0];
  if (!file) return toast('Validasi', 'Foto bukti wajib diunggah.', 'warning');
  tampilLoading('Mengompresi foto bukti...');
  let foto;
  try { foto = await kompresGambar(file); } catch(err) { sembunyiLoading(); return toast('Gagal', 'Foto tidak dapat diproses.', 'error'); }
  sembunyiLoading();
  const payload = { tanggal: el('lapTanggal').value, uraian: el('lapUraian').value.trim(), jamMulai: el('lapJamMulai').value, jamSelesai: el('lapJamSelesai').value, foto };
  const res = await panggilBackend('simpanLaporan', state.token, payload);
  toast('Laporan Tersimpan', res.pesan || 'Laporan berhasil disimpan.');
  tampilModal('Laporan Berhasil Disimpan', `<p>${escapeHtml(res.pesan || 'Laporan berhasil disimpan.')}</p>${res.fotoUrl ? `<a class="btn btn-primary mt-4" href="${res.fotoUrl}" target="_blank"><i class="ph ph-image"></i>Buka Foto Bukti</a>` : ''}`);
  resetFormLapor();
}

function renderRiwayatShell() {
  const now = new Date();
  el('userRiwayat').innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6"><div><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Riwayat Laporan</h1><p class="text-slate-500 mt-1">Filter lanjutan berdasarkan bulan, kata kunci, dan status edit.</p></div><div class="panel-noshadow p-2 flex flex-wrap gap-2"><select id="filterRiwayatBulan" class="rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800">${bulanNama.map((b,i)=>`<option value="${i+1}" ${i===now.getMonth()?'selected':''}>${b}</option>`).join('')}</select><input id="filterRiwayatTahun" type="number" value="${now.getFullYear()}" class="rounded-xl border p-3 w-28 bg-white dark:bg-slate-950 dark:border-slate-800"><button class="btn btn-navy" onclick="muatRiwayatLaporan()"><i class="ph ph-funnel"></i>Filter</button></div></div>
    <div class="panel p-4 mb-4 grid md:grid-cols-3 gap-3"><input id="filterKeyword" class="rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800" placeholder="Cari uraian kegiatan..."><select id="filterStatusEdit" class="rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800"><option value="semua">Semua Status Edit</option><option value="true">Diizinkan Edit</option><option value="false">Terkunci</option></select><button class="btn btn-soft" onclick="terapkanFilterRiwayatLanjutan()"><i class="ph ph-magnifying-glass"></i>Terapkan Filter Lanjutan</button></div>
    <div id="riwayatContainer" class="space-y-4"></div>`;
}

async function muatRiwayatLaporan() {
  if (!el('riwayatContainer')) return;
  const bulan = el('filterRiwayatBulan').value;
  const tahun = el('filterRiwayatTahun').value;
  const data = await panggilBackend('ambilRiwayatLaporan', state.token, bulan, tahun);
  state.cacheRiwayat = data || [];
  renderRiwayatList(state.cacheRiwayat);
}

function terapkanFilterRiwayatLanjutan() {
  const keyword = el('filterKeyword').value.trim().toLowerCase();
  const status = el('filterStatusEdit').value;
  let data = state.cacheRiwayat.slice();
  if (keyword) data = data.filter(l => String(l.uraian).toLowerCase().includes(keyword));
  if (status !== 'semua') data = data.filter(l => String(!!l.statusEdit) === status);
  renderRiwayatList(data);
}

function renderRiwayatList(data) {
  if (!data.length) { el('riwayatContainer').innerHTML = uiEmpty('ph-folder-open', 'Belum ada laporan pada filter ini.'); return; }
  el('riwayatContainer').innerHTML = data.map(renderItemRiwayat).join('');
}

function renderItemRiwayat(l) {
  const bolehEdit = String(l.statusEdit).toUpperCase() === 'TRUE' || l.statusEdit === true;
  return `<div class="panel p-5"><div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"><div class="min-w-0"><div class="flex flex-wrap items-center gap-2 mb-2"><h3 class="heading text-lg font-black text-brand-navy dark:text-white">${formatTanggal(l.tanggal)}</h3><span class="badge badge-blue"><i class="ph ph-clock"></i>${escapeHtml(l.jamMulai || '-')} - ${escapeHtml(l.jamSelesai || '-')}</span><span class="badge ${bolehEdit?'badge-green':'badge-slate'}">Edit: ${bolehEdit?'Diizinkan':'Terkunci'}</span></div><p class="text-sm text-slate-600 dark:text-slate-300 leading-7">${escapeHtml(l.uraian || '')}</p></div><div class="flex flex-wrap gap-2 shrink-0"><button class="btn btn-soft" onclick='tampilDetailLaporan(${JSON.stringify(l).replace(/'/g,"&#39;")})'><i class="ph ph-eye"></i>Detail</button>${bolehEdit ? `<button class="btn btn-warning" onclick='bukaEditLaporan(${JSON.stringify(l).replace(/'/g,"&#39;")})'><i class="ph ph-pencil"></i>Edit</button>` : ''}<button class="btn btn-primary" onclick="unduhLaporanHarian('${escapeHtml(l.laporanId)}')"><i class="ph ph-file-pdf"></i>PDF Harian</button></div></div></div>`;
}

function tampilDetailLaporan(l) {
  tampilModal('Detail Laporan', `<div class="space-y-4"><div class="grid sm:grid-cols-2 gap-3"><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Tanggal</p><p class="font-extrabold">${formatTanggal(l.tanggal)}</p></div><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Jam Kerja</p><p class="font-extrabold">${escapeHtml(l.jamMulai || '-')} - ${escapeHtml(l.jamSelesai || '-')}</p></div></div><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Uraian Kegiatan</p><p class="mt-2 whitespace-pre-wrap">${escapeHtml(l.uraian || '')}</p></div>${l.fotoUrl ? `<a href="${escapeHtml(l.fotoUrl)}" target="_blank" class="btn btn-primary"><i class="ph ph-image"></i>Buka Foto Bukti</a>` : '<p class="text-slate-500">Foto bukti tidak tersedia.</p>'}</div>`);
}

function bukaEditLaporan(l) {
  tampilModal('Edit Laporan', `<form id="formEditLaporan" class="space-y-4"><input type="hidden" id="editLaporanId" value="${escapeHtml(l.laporanId)}"><div class="floating"><input id="editTanggal" type="date" placeholder=" " value="${escapeHtml(l.tanggal)}" required><label>Tanggal</label></div><div class="grid sm:grid-cols-2 gap-4"><div class="floating"><input id="editJamMulai" type="time" placeholder=" " value="${escapeHtml(l.jamMulai || '')}" required><label>Jam Mulai</label></div><div class="floating"><input id="editJamSelesai" type="time" placeholder=" " value="${escapeHtml(l.jamSelesai || '')}" required><label>Jam Selesai</label></div></div><div class="floating"><textarea id="editUraian" placeholder=" " required>${escapeHtml(l.uraian || '')}</textarea><label>Uraian Kegiatan</label></div><div><label class="font-extrabold">Ganti Foto Bukti (opsional)</label><input id="editFoto" type="file" accept="image/*" class="mt-2 w-full rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800"></div></form>`, { footer: `<button class="btn btn-soft" onclick="tutupModal()">Batal</button><button class="btn btn-primary" onclick="submitEditLaporan()"><i class="ph ph-floppy-disk"></i>Simpan Perubahan</button>` });
}

async function submitEditLaporan() {
  const payload = { laporanId: el('editLaporanId').value, tanggal: el('editTanggal').value, jamMulai: el('editJamMulai').value, jamSelesai: el('editJamSelesai').value, uraian: el('editUraian').value.trim(), foto: null };
  const file = el('editFoto').files[0];
  if (file) { tampilLoading('Mengompresi foto baru...'); payload.foto = await kompresGambar(file); sembunyiLoading(); }
  const res = await panggilBackend('editLaporan', state.token, payload);
  toast('Berhasil', res.pesan || 'Laporan diperbarui.');
  tutupModal();
  muatRiwayatLaporan();
}

async function unduhLaporanHarian(id) {
  const res = await panggilBackend('unduhLaporanHarian', state.token, id);
  if (res && res.url) window.open(res.url, '_blank');
}

function renderIzinShell() {
  el('userIzin').innerHTML = `<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Pengajuan Izin/Sakit</h1><p class="text-slate-500 mt-1">Ajukan izin atau sakit dan unduh tiket pengajuan.</p></div><div class="grid lg:grid-cols-2 gap-6"><form id="formIzin" class="panel p-6 space-y-5"><div class="floating"><input id="izinTanggal" type="date" placeholder=" " value="${todayISO()}" required><label>Tanggal</label></div><div><label class="font-extrabold text-sm text-brand-navy dark:text-white">Jenis Pengajuan</label><select id="izinJenis" class="mt-2 w-full rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800"><option value="Izin">Izin</option><option value="Sakit">Sakit</option></select></div><div class="floating"><textarea id="izinKeterangan" placeholder=" " rows="7" required></textarea><label>Keterangan</label></div><button class="btn btn-primary w-full" type="submit"><i class="ph ph-paper-plane-tilt"></i>Ajukan Izin/Sakit</button></form><div class="panel p-6"><div class="flex items-center justify-between mb-4"><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Riwayat Izin</h2><button class="btn btn-soft py-2" onclick="muatRiwayatIzin()"><i class="ph ph-arrows-clockwise"></i></button></div><div id="izinContainer" class="space-y-3"></div></div></div>`;
  el('formIzin').addEventListener('submit', submitIzin);
}

async function submitIzin(e) {
  e.preventDefault();
  const payload = { tanggal: el('izinTanggal').value, jenis: el('izinJenis').value, keterangan: el('izinKeterangan').value.trim() };
  if (!payload.tanggal || !payload.jenis || !payload.keterangan) return toast('Validasi', 'Semua kolom izin wajib diisi.', 'warning');
  const res = await panggilBackend('ajukanIzin', state.token, payload);
  toast('Pengajuan Tercatat', res.pesan || 'Pengajuan izin/sakit berhasil dicatat.');
  tampilModal('Pengajuan Berhasil', `<p>${escapeHtml(res.pesan || 'Pengajuan berhasil dicatat.')}</p>${res.pdfUrl ? `<a href="${res.pdfUrl}" target="_blank" class="btn btn-primary mt-4"><i class="ph ph-download-simple"></i>Download Tiket Izin</a>` : ''}`);
  e.target.reset();
  el('izinTanggal').value = todayISO();
  muatRiwayatIzin();
}

async function muatRiwayatIzin() {
  if (!el('izinContainer')) return;
  const data = await panggilBackend('ambilRiwayatIzin', state.token);
  state.cacheIzin = data || [];
  if (!data || !data.length) { el('izinContainer').innerHTML = uiMiniEmpty('Belum ada pengajuan izin/sakit.'); return; }
  el('izinContainer').innerHTML = data.map(i => `<div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 p-4"><div class="flex items-center justify-between gap-2"><b class="text-brand-navy dark:text-white">${formatTanggal(i.tanggal)}</b><span class="badge ${i.jenis === 'Sakit' ? 'badge-red':'badge-yellow'}">${escapeHtml(i.jenis)}</span></div><p class="text-sm text-slate-600 dark:text-slate-300 mt-2">${escapeHtml(i.keterangan || '')}</p>${i.pdfUrl ? `<a href="${escapeHtml(i.pdfUrl)}" target="_blank" class="text-brand-blue text-sm font-extrabold mt-3 inline-flex items-center gap-1"><i class="ph ph-download-simple"></i>Download Tiket</a>` : ''}</div>`).join('');
}

async function renderProfilUser() {
  const user = state.user || await panggilBackend('ambilProfil', state.token);
  const laporan = await panggilBackend('ambilRiwayatLaporan', state.token, '', '');
  const izin = await panggilBackend('ambilRiwayatIzin', state.token);
  const hadir = new Set((laporan || []).map(l => l.tanggal)).size;
  el('userProfil').innerHTML = `<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Profil Pengguna</h1><p class="text-slate-500 mt-1">Informasi akun, ringkasan absensi, dan simulasi ganti password.</p></div><div class="grid lg:grid-cols-3 gap-6"><div class="panel p-6"><div class="w-24 h-24 rounded-3xl bg-brand-blue text-white flex items-center justify-center heading text-4xl font-black mb-4">${inisial(user.nama)}</div><h2 class="heading text-2xl font-black text-brand-navy dark:text-white">${escapeHtml(user.nama)}</h2><p class="text-slate-500">${escapeHtml(user.email)}</p><p class="text-sm text-slate-500 mt-1">WA: ${escapeHtml(user.wa || '-')}</p><span class="badge badge-green mt-4">${escapeHtml(user.status)}</span></div><div class="lg:col-span-2 space-y-6"><div class="grid md:grid-cols-3 gap-4">${uiKartuMetrik('Hari Hadir', hadir, 'ph-calendar-check', 'green')}${uiKartuMetrik('Total Laporan', laporan.length, 'ph-file-text', 'blue')}${uiKartuMetrik('Izin/Sakit', izin.length, 'ph-first-aid-kit', 'red')}</div><div class="panel p-6"><h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Heatmap Kehadiran</h2>${renderHeatmap(laporan)}</div><div class="panel p-6"><h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Ganti Password Simulasi</h2><div class="grid md:grid-cols-2 gap-3"><input id="pwdBaru" type="password" class="rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800" placeholder="Password baru"><button class="btn btn-navy" onclick="simulasiGantiPassword()"><i class="ph ph-lock-key"></i>Simpan Password</button></div><p class="text-xs text-slate-500 mt-3">Fitur ini contoh frontend. Pada produksi perlu fungsi backend khusus.</p></div></div></div>`;
}

function renderHeatmap(laporan) {
  const set = new Set((laporan || []).map(l => l.tanggal));
  let html = '<div class="heatmap">';
  for (let i = 83; i >= 0; i--) {
    const key = isoOffset(-i);
    const day = new Date(key).getDay();
    let cls = 'heat-0';
    if (set.has(key)) cls = 'heat-3';
    else if (day === 0 || day === 6) cls = 'heat-1';
    html += `<div class="heat-cell ${cls}" title="${key}"></div>`;
  }
  html += '</div><div class="flex gap-3 text-xs text-slate-500 mt-3"><span>Merah: tidak lapor</span><span>Kuning: akhir pekan/izin</span><span>Hijau: hadir</span></div>';
  return html;
}

function simulasiGantiPassword() {
  const pwd = el('pwdBaru').value;
  if (!pwd || pwd.length < 6) return toast('Validasi', 'Password minimal 6 karakter.', 'warning');
  toast('Password Simulasi', 'Password contoh seolah-olah berhasil diperbarui.');
  el('pwdBaru').value = '';
}

function mulaiAdmin() {
  gantiView('adminDashboard');
  isiIdentitasAdmin();
  renderAdminApprovalShell();
  renderAdminKelolaShell();
  renderAdminLaporanShell();
  renderAdminLogGenerateShell();
  renderAdminBroadcastShell();
  renderAdminPengaturanShell();
  muatAdminHome();
}

function isiIdentitasAdmin() {
  const u = state.user || {};
  el('adminNamaSide').textContent = u.nama || 'Admin';
  el('adminEmailSide').textContent = u.email || '-';
  el('adminAvatarSide').textContent = inisial(u.nama || 'A');
}

function navigasiAdmin(id) {
  state.halamanAdminAktif = id;
  gantiSubview('#adminDashboard', id);
  document.querySelectorAll('[data-nav-admin]').forEach(b => b.classList.toggle('active', b.dataset.navAdmin === id));
  document.querySelectorAll('[data-mobile-admin]').forEach(b => b.classList.toggle('active', b.dataset.mobileAdmin === id));
  if (id === 'adminHome') muatAdminHome();
  if (id === 'adminApproval') muatApproval();
  if (id === 'adminKelola') muatKelolaUser();
  if (id === 'adminLaporan') isiSelectGenerate();
  if (id === 'adminLogGenerate') muatLogGenerate();
  if (id === 'adminBroadcast') isiSelectBroadcast();
  if (id === 'adminPengaturan') muatPengaturanAdmin();
}

async function muatAdminHome() {
  const ring = await panggilBackend('ambilRingkasanAdmin', state.token);
  const kalender = await panggilBackend('ambilDataKalender', state.token, state.kalenderAdminBulan, state.kalenderAdminTahun, '');
  el('adminHome').innerHTML = `<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6"><div><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Beranda Admin</h1><p class="text-slate-500 mt-1">Pantau aktivitas tim kerja dan status pelaporan harian.</p></div><button class="btn btn-navy" onclick="muatAdminHome()"><i class="ph ph-arrows-clockwise"></i>Segarkan</button></div><div class="grid md:grid-cols-4 gap-4 mb-6">${uiKartuMetrik('User Aktif', ring.totalAktif || 0, 'ph-users', 'green')}${uiKartuMetrik('User Pending', ring.totalPending || 0, 'ph-user-plus', 'yellow')}${uiKartuMetrik('Laporan Hari Ini', ring.laporanHariIni || 0, 'ph-file-text', 'blue')}${uiKartuMetrik('Izin Hari Ini', ring.izinHariIni || 0, 'ph-first-aid-kit', 'red')}</div><div class="grid lg:grid-cols-3 gap-6"><div class="panel p-5"><h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Tren Laporan 7 Hari</h2><canvas id="chartTrenLaporan" height="260"></canvas></div><div class="panel p-5 lg:col-span-2"><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5"><div><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Kalender Besar</h2><p class="text-xs text-slate-500">Menampilkan jumlah user yang lapor per tanggal.</p></div><div class="flex items-center gap-2"><button class="btn btn-soft px-3 py-2" onclick="ubahBulanAdmin(-1)"><i class="ph ph-caret-left"></i></button><span class="font-extrabold min-w-[150px] text-center">${bulanNama[state.kalenderAdminBulan-1]} ${state.kalenderAdminTahun}</span><button class="btn btn-soft px-3 py-2" onclick="ubahBulanAdmin(1)"><i class="ph ph-caret-right"></i></button></div></div>${renderKalender(state.kalenderAdminBulan, state.kalenderAdminTahun, kalender, 'admin')}</div></div>`;
  renderChartTren(ring.tren || {});
}

async function ubahBulanAdmin(delta) {
  state.kalenderAdminBulan += delta;
  if (state.kalenderAdminBulan < 1) { state.kalenderAdminBulan = 12; state.kalenderAdminTahun--; }
  if (state.kalenderAdminBulan > 12) { state.kalenderAdminBulan = 1; state.kalenderAdminTahun++; }
  await muatAdminHome();
}

function renderChartTren(tren) {
  setTimeout(function() {
    const ctx = el('chartTrenLaporan');
    if (!ctx) return;
    if (state.chartTren) state.chartTren.destroy();
    state.chartTren = new Chart(ctx, { type: 'bar', data: { labels: Object.keys(tren).map(formatTanggalPendek), datasets: [{ label: 'Jumlah Laporan', data: Object.values(tren), backgroundColor: '#0071BD', borderRadius: 10 }] }, options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
  }, 80);
}

function renderAdminApprovalShell() {
  el('adminApproval').innerHTML = `<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Approval Pendaftaran</h1><p class="text-slate-500 mt-1">Setujui atau tolak akun magang yang baru mendaftar.</p></div><div id="approvalContainer" class="panel overflow-hidden"></div>`;
}

async function muatApproval() {
  const data = await panggilBackend('ambilDaftarPending', state.token);
  if (!data || !data.length) { el('approvalContainer').innerHTML = uiEmpty('ph-user-check', 'Tidak ada pendaftaran pending.'); return; }
  el('approvalContainer').innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>Nama</th><th>Email</th><th>WA</th><th>Tanggal Daftar</th><th>Aksi</th></tr></thead><tbody>${data.map(u => `<tr><td><b>${escapeHtml(u.nama)}</b></td><td>${escapeHtml(u.email)}</td><td>${escapeHtml(u.wa)}</td><td>${formatTanggal(u.tanggalDaftar)}</td><td><div class="flex gap-2"><button class="btn btn-success py-2" onclick="approveUserFrontend('${escapeHtml(u.userId)}')"><i class="ph ph-check"></i>Setujui</button><button class="btn btn-danger py-2" onclick="rejectUserFrontend('${escapeHtml(u.userId)}')"><i class="ph ph-x"></i>Tolak</button></div></td></tr>`).join('')}</tbody></table></div>`;
}

async function approveUserFrontend(id) {
  const ok = await konfirmasi('Setujui User?', 'Akun akan aktif dan email persetujuan akan dikirim.');
  if (!ok) return;
  const res = await panggilBackend('approveUser', state.token, id);
  toast('Berhasil', res.pesan || 'User disetujui.');
  muatApproval();
}

async function rejectUserFrontend(id) {
  tampilModal('Tolak Pendaftaran', `<div class="floating"><textarea id="alasanTolak" placeholder=" " rows="5">Belum memenuhi persyaratan administrasi.</textarea><label>Alasan Penolakan</label></div>`, { footer: `<button class="btn btn-soft" onclick="tutupModal()">Batal</button><button class="btn btn-danger" onclick="prosesRejectUser('${escapeHtml(id)}')"><i class="ph ph-x"></i>Tolak User</button>` });
}

async function prosesRejectUser(id) {
  const alasan = el('alasanTolak').value.trim() || 'Belum memenuhi persyaratan administrasi.';
  const res = await panggilBackend('rejectUser', state.token, id, alasan);
  toast('Berhasil', res.pesan || 'User ditolak.');
  tutupModal();
  muatApproval();
}

function renderAdminKelolaShell() {
  el('adminKelola').innerHTML = `<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6"><div><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Kelola Tim Kerja</h1><p class="text-slate-500 mt-1">Kelola status login dan lihat detail absensi per user dengan heatmap.</p></div><button class="btn btn-navy" onclick="muatKelolaUser()"><i class="ph ph-arrows-clockwise"></i>Segarkan</button></div><div id="kelolaContainer"></div>`;
}

async function muatKelolaUser() {
  const users = await panggilBackend('ambilSemuaUser', state.token);
  state.cacheUsers = users || [];
  if (!users || !users.length) { el('kelolaContainer').innerHTML = uiEmpty('ph-users-three', 'Belum ada user magang.'); return; }
  el('kelolaContainer').innerHTML = `<div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">${users.map(renderKartuUserAdmin).join('')}</div>`;
}

function renderKartuUserAdmin(u) {
  const aktif = u.status === 'aktif';
  const statusClass = aktif ? 'badge-green' : u.status === 'pending' ? 'badge-yellow' : 'badge-red';
  return `<div class="panel p-5"><div class="flex items-start gap-3 mb-4"><div class="w-14 h-14 rounded-2xl bg-brand-blue text-white flex items-center justify-center heading font-black text-xl">${inisial(u.nama)}</div><div class="min-w-0 flex-1"><h3 class="heading font-black text-brand-navy dark:text-white truncate">${escapeHtml(u.nama)}</h3><p class="text-sm text-slate-500 truncate">${escapeHtml(u.email)}</p><p class="text-xs text-slate-400 truncate">${escapeHtml(u.wa || '-')}</p></div></div><div class="grid grid-cols-2 gap-3 mb-4"><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-3"><p class="text-xs text-slate-500">Status</p><span class="badge ${statusClass} mt-1">${escapeHtml(u.status)}</span></div><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-3"><p class="text-xs text-slate-500">Hari Kerja</p><p class="heading text-xl font-black text-brand-navy dark:text-white">${u.totalHariKerja || 0}</p></div></div><div class="flex flex-wrap gap-2"><button class="btn btn-soft py-2" onclick="detailAbsensiUser('${escapeHtml(u.userId)}')"><i class="ph ph-calendar-dots"></i>Detail</button>${aktif ? `<button class="btn btn-danger py-2" onclick="ubahStatusUser('${escapeHtml(u.userId)}','nonaktif')"><i class="ph ph-lock"></i>Nonaktifkan</button>` : `<button class="btn btn-success py-2" onclick="ubahStatusUser('${escapeHtml(u.userId)}','aktif')"><i class="ph ph-lock-open"></i>Aktifkan</button>`}</div></div>`;
}

async function ubahStatusUser(id, status) {
  const ok = await konfirmasi('Ubah Status User?', `User akan di${status === 'aktif' ? 'aktifkan' : 'nonaktifkan'}.`);
  if (!ok) return;
  const res = status === 'aktif' ? await panggilBackend('aktifkanUser', state.token, id) : await panggilBackend('nonaktifkanUser', state.token, id);
  toast('Berhasil', res.pesan || 'Status user diperbarui.');
  muatKelolaUser();
}

async function detailAbsensiUser(id) {
  const d = await panggilBackend('ambilDetailAbsensiUser', state.token, id);
  const laporan = d.laporan || [];
  tampilModal(`Detail Absensi - ${escapeHtml(d.user.nama)}`, `<div class="space-y-5"><div class="grid sm:grid-cols-3 gap-3"><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Email</p><p class="font-extrabold truncate">${escapeHtml(d.user.email)}</p></div><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Status</p><p class="font-extrabold">${escapeHtml(d.user.status)}</p></div><div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Total Laporan</p><p class="font-extrabold">${laporan.length}</p></div></div><div><h4 class="heading font-black mb-3">Heatmap Kehadiran</h4>${renderHeatmap(laporan)}</div><div class="table-wrap border rounded-2xl overflow-hidden dark:border-slate-800"><table class="data-table"><thead><tr><th>Tanggal</th><th>Uraian</th><th>Jam</th><th>Aksi</th></tr></thead><tbody>${laporan.map(l => `<tr><td>${formatTanggal(l.tanggal)}</td><td>${escapeHtml(l.uraian || '')}</td><td>${escapeHtml(l.jamMulai || '-')} - ${escapeHtml(l.jamSelesai || '-')}</td><td><button class="btn btn-soft py-2" onclick="beriIzinEditFrontend('${escapeHtml(l.laporanId)}')">Izinkan Edit</button></td></tr>`).join('') || '<tr><td colspan="4" class="text-center text-slate-500">Belum ada laporan.</td></tr>'}</tbody></table></div></div>`);
}

async function beriIzinEditFrontend(laporanId) {
  const ok = await konfirmasi('Berikan Izin Edit?', 'User akan dapat mengedit laporan ini satu kali.');
  if (!ok) return;
  const res = await panggilBackend('beriIzinEdit', state.token, laporanId, 'Diizinkan oleh admin melalui dashboard.');
  toast('Berhasil', res.pesan || 'Izin edit diberikan.');
}

function renderAdminLaporanShell() {
  el('adminLaporan').innerHTML = `<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Pusat Laporan & Ekstraksi</h1><p class="text-slate-500 mt-1">Generate laporan PDF/Word dengan preview data sebelum unduh.</p></div><div class="grid lg:grid-cols-3 gap-6"><form id="formGenerateLaporan" class="panel p-6 lg:col-span-2 space-y-5"><div class="grid md:grid-cols-2 gap-4"><div><label class="font-extrabold text-sm text-brand-navy dark:text-white">Pilih User</label><select id="genUser" class="mt-2 w-full rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800"><option value="semua">Semua User Aktif</option></select></div><div><label class="font-extrabold text-sm text-brand-navy dark:text-white">Format Output</label><select id="genFormat" class="mt-2 w-full rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800"><option value="PDF">PDF</option><option value="WORD">Word</option></select></div><div class="floating"><input id="genTanggalMulai" type="date" placeholder=" " value="${isoOffset(-7)}" required><label>Tanggal Mulai</label></div><div class="floating"><input id="genTanggalSelesai" type="date" placeholder=" " value="${todayISO()}" required><label>Tanggal Selesai</label></div></div><div class="flex flex-wrap gap-2"><button class="btn btn-soft" type="button" onclick="previewLaporanGenerate()"><i class="ph ph-eye"></i>Preview Laporan</button><button class="btn btn-primary" type="submit"><i class="ph ph-file-arrow-down"></i>Generate & Unduh</button></div></form><div class="panel p-6 h-fit"><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Output Dokumen</h2><ul class="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-6"><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i>Cover berlogo OJK DIY</li><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i>Tabel header navy</li><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i>Foto bukti disematkan</li><li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i>Log generate tercatat</li></ul></div></div>`;
  el('formGenerateLaporan').addEventListener('submit', submitGenerateLaporan);
}

async function isiSelectGenerate() {
  if (!el('genUser')) return;
  const users = await panggilBackend('ambilSemuaUser', state.token);
  state.cacheUsers = users || [];
  el('genUser').innerHTML = `<option value="semua">Semua User Aktif</option>` + (users || []).filter(u => u.status === 'aktif').map(u => `<option value="${escapeHtml(u.userId)}">${escapeHtml(u.nama)}</option>`).join('');
}

async function previewLaporanGenerate() {
  const payload = { userId: el('genUser').value, tanggalMulai: el('genTanggalMulai').value, tanggalSelesai: el('genTanggalSelesai').value, format: el('genFormat').value };
  const res = await panggilBackend('previewLaporan', state.token, payload);
  tampilModal('Preview Laporan', `<div class="grid md:grid-cols-3 gap-3 mb-5">${uiKartuMetrik('Total Entri', res.total, 'ph-files', 'blue')}${uiKartuMetrik('Total User', res.totalUser, 'ph-users', 'green')}${uiKartuMetrik('Hari Kerja', res.totalHari, 'ph-calendar-check', 'yellow')}</div><div class="table-wrap border rounded-2xl overflow-hidden dark:border-slate-800"><table class="data-table"><thead><tr><th>No</th><th>Tanggal</th><th>Nama</th><th>Uraian</th><th>Jam</th></tr></thead><tbody>${res.data.map((r,i) => `<tr><td>${i+1}</td><td>${formatTanggal(r.tanggal)}</td><td>${escapeHtml(r.nama)}</td><td>${escapeHtml(r.uraian)}</td><td>${escapeHtml(r.jamMulai)}-${escapeHtml(r.jamSelesai)}</td></tr>`).join('') || '<tr><td colspan="5" class="text-center">Tidak ada data.</td></tr>'}</tbody></table></div>`);
}

async function submitGenerateLaporan(e) {
  e.preventDefault();
  const payload = { userId: el('genUser').value, tanggalMulai: el('genTanggalMulai').value, tanggalSelesai: el('genTanggalSelesai').value, format: el('genFormat').value };
  if (payload.tanggalMulai > payload.tanggalSelesai) return toast('Validasi', 'Tanggal mulai tidak boleh lebih besar dari tanggal selesai.', 'warning');
  const res = await panggilBackend('generateLaporan', state.token, payload);
  tampilModal('Laporan Berhasil Digenerate', `<p>${escapeHtml(res.pesan || 'Laporan berhasil dibuat.')}</p>${res.url ? `<a class="btn btn-primary mt-4" target="_blank" href="${res.url}"><i class="ph ph-download-simple"></i>Buka / Unduh File</a>` : ''}`);
}

function renderAdminLogGenerateShell() {
  el('adminLogGenerate').innerHTML = `<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6"><div><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Log Generate</h1><p class="text-slate-500 mt-1">Riwayat dokumen PDF/Word yang pernah digenerate.</p></div><button class="btn btn-navy" onclick="muatLogGenerate()"><i class="ph ph-arrows-clockwise"></i>Segarkan</button></div><div id="logGenerateContainer" class="panel overflow-hidden"></div>`;
}

async function muatLogGenerate() {
  const data = await panggilBackend('ambilLogGenerate', state.token);
  if (!data || !data.length) { el('logGenerateContainer').innerHTML = uiEmpty('ph-clock-countdown', 'Belum ada log generate laporan.'); return; }
  el('logGenerateContainer').innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>No</th><th>Admin</th><th>Filter User</th><th>Periode</th><th>Format</th><th>Waktu</th><th>File</th></tr></thead><tbody>${data.map((g,i) => `<tr><td>${i+1}</td><td>${escapeHtml(g.namaAdmin)}</td><td>${escapeHtml(g.filterUser)}</td><td>${formatTanggal(g.tanggalMulai)} s.d. ${formatTanggal(g.tanggalSelesai)}</td><td><span class="badge badge-blue">${escapeHtml(g.format)}</span></td><td>${formatTanggal(g.createdAt)}</td><td><a class="text-brand-blue font-extrabold" href="${escapeHtml(g.fileUrl)}" target="_blank">Buka File</a></td></tr>`).join('')}</tbody></table></div>`;
}

function renderAdminBroadcastShell() {
  el('adminBroadcast').innerHTML = `<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Broadcast Email</h1><p class="text-slate-500 mt-1">Kirim pengumuman email dengan template HTML NOTES.</p></div><form id="formBroadcast" class="panel p-6 max-w-4xl space-y-5"><div><label class="font-extrabold text-sm text-brand-navy dark:text-white">Penerima</label><select id="bcUser" class="mt-2 w-full rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800"><option value="semua">Semua User Aktif</option></select></div><div class="floating"><input id="bcSubjek" type="text" placeholder=" " required><label>Subjek Email</label></div><div class="floating"><textarea id="bcPesan" placeholder=" " rows="9" required></textarea><label>Pesan Broadcast</label></div><button class="btn btn-primary" type="submit"><i class="ph ph-paper-plane-tilt"></i>Kirim Broadcast</button></form>`;
  el('formBroadcast').addEventListener('submit', submitBroadcast);
}

async function isiSelectBroadcast() {
  if (!el('bcUser')) return;
  const users = await panggilBackend('ambilSemuaUser', state.token);
  el('bcUser').innerHTML = `<option value="semua">Semua User Aktif</option>` + (users || []).filter(u => u.status === 'aktif').map(u => `<option value="${escapeHtml(u.userId)}">${escapeHtml(u.nama)}</option>`).join('');
}

async function submitBroadcast(e) {
  e.preventDefault();
  const payload = { userId: el('bcUser').value, subjek: el('bcSubjek').value.trim(), pesan: el('bcPesan').value.trim() };
  if (!payload.subjek || !payload.pesan) return toast('Validasi', 'Subjek dan pesan wajib diisi.', 'warning');
  const ok = await konfirmasi('Kirim Broadcast?', 'Email akan dikirim ke penerima yang dipilih.');
  if (!ok) return;
  const res = await panggilBackend('kirimBroadcast', state.token, payload);
  toast('Broadcast Berhasil', res.pesan || 'Email broadcast terkirim.');
  e.target.reset();
}

function renderAdminPengaturanShell() {
  el('adminPengaturan').innerHTML = `<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Pengaturan Admin</h1><p class="text-slate-500 mt-1">Atur parameter operasional NOTES.</p></div><form id="formPengaturan" class="panel p-6 max-w-4xl space-y-5"><div class="grid md:grid-cols-2 gap-4"><div class="floating"><input id="setJamMulai" type="time" placeholder=" "><label>Jam Mulai Default</label></div><div class="floating"><input id="setJamSelesai" type="time" placeholder=" "><label>Jam Selesai Default</label></div><div class="floating"><input id="setBatasLapor" type="time" placeholder=" "><label>Batas Lapor Harian</label></div><div class="floating"><input id="setMinimalUraian" type="number" placeholder=" " min="10"><label>Minimal Karakter Uraian</label></div></div><div class="grid md:grid-cols-2 gap-4"><label class="panel-noshadow p-4 flex items-center gap-3"><input id="setFiturBroadcast" type="checkbox" class="w-5 h-5"><span class="font-extrabold">Aktifkan Broadcast Email</span></label><label class="panel-noshadow p-4 flex items-center gap-3"><input id="setFiturEdit" type="checkbox" class="w-5 h-5"><span class="font-extrabold">Aktifkan Fitur Edit Laporan</span></label></div><button class="btn btn-primary" type="submit"><i class="ph ph-floppy-disk"></i>Simpan Pengaturan</button></form>`;
  el('formPengaturan').addEventListener('submit', submitPengaturanAdmin);
}

async function muatPengaturanAdmin() {
  const s = await panggilBackend('ambilPengaturan', state.token);
  el('setJamMulai').value = s.jamMulaiDefault;
  el('setJamSelesai').value = s.jamSelesaiDefault;
  el('setBatasLapor').value = s.batasLapor;
  el('setMinimalUraian').value = s.minimalUraian;
  el('setFiturBroadcast').checked = !!s.fiturBroadcast;
  el('setFiturEdit').checked = !!s.fiturEditLaporan;
}

async function submitPengaturanAdmin(e) {
  e.preventDefault();
  const payload = { jamMulaiDefault: el('setJamMulai').value, jamSelesaiDefault: el('setJamSelesai').value, batasLapor: el('setBatasLapor').value, minimalUraian: Number(el('setMinimalUraian').value || 20), fiturBroadcast: el('setFiturBroadcast').checked, fiturEditLaporan: el('setFiturEdit').checked };
  const res = await panggilBackend('simpanPengaturan', state.token, payload);
  toast('Pengaturan Disimpan', res.pesan || 'Pengaturan berhasil disimpan.');
}

function renderKalender(bulan, tahun, data, mode) {
  const first = new Date(tahun, bulan - 1, 1);
  const last = new Date(tahun, bulan, 0);
  const start = first.getDay();
  const today = todayISO();
  let html = `<div class="calendar-grid mb-2">${hariNama.map(h => `<div class="calendar-head">${h}</div>`).join('')}</div><div class="calendar-grid">`;
  for (let i = 0; i < start; i++) html += `<div class="calendar-day empty"></div>`;
  for (let d = 1; d <= last.getDate(); d++) {
    const key = `${tahun}-${String(bulan).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const item = data ? data[key] : null;
    const jumlah = item ? Number(item.jumlah || 0) : 0;
    const izin = item && item.izin ? item.izin.length : 0;
    let cls = '';
    if (jumlah > 0) cls = 'has-report';
    else if (izin > 0) cls = 'partial';
    else if (key < today) cls = 'absent';
    if (key === today) cls += ' today';
    const label = mode === 'admin' ? `${jumlah} laporan` : jumlah > 0 ? 'Ada laporan' : izin > 0 ? 'Izin/Sakit' : '—';
    html += `<button class="calendar-day ${cls}" onclick='detailKalender("${key}", ${JSON.stringify(item || null).replace(/'/g,"&#39;")}, "${mode}")'><div class="font-black text-brand-navy dark:text-white">${d}</div><div class="text-[11px] text-slate-500 mt-1">${label}</div>${jumlah > 0 ? `<span class="calendar-count">${jumlah}</span>` : ''}</button>`;
  }
  html += `</div>`;
  return html;
}

function detailKalender(tanggal, item, mode) {
  if (!item) { tampilModal(`Kalender ${formatTanggal(tanggal)}`, '<p class="text-slate-500">Tidak ada data pada tanggal ini.</p>'); return; }
  const kegiatan = (item.kegiatan || []).map(k => `<div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 p-4 mb-3"><div class="flex items-center justify-between gap-2"><b class="text-brand-navy dark:text-white">${escapeHtml(k.nama || 'Pengguna')}</b><span class="badge badge-blue">${escapeHtml(k.jamMulai || '-')} - ${escapeHtml(k.jamSelesai || '-')}</span></div><p class="text-sm text-slate-600 dark:text-slate-300 mt-2 whitespace-pre-wrap">${escapeHtml(k.uraian || '')}</p>${k.fotoUrl ? `<a class="text-brand-blue text-sm font-extrabold mt-2 inline-flex items-center gap-1" href="${escapeHtml(k.fotoUrl)}" target="_blank"><i class="ph ph-image"></i>Buka Foto</a>` : ''}</div>`).join('');
  const izin = (item.izin || []).map(i => `<div class="rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900 p-4 mb-3"><b>${escapeHtml(i.nama || '')} - ${escapeHtml(i.jenis || '')}</b><p class="text-sm text-slate-600 dark:text-slate-300 mt-2">${escapeHtml(i.keterangan || '')}</p></div>`).join('');
  tampilModal(`Kegiatan ${formatTanggal(tanggal)}`, `${kegiatan || ''}${izin || ''}${(!kegiatan && !izin) ? '<p class="text-slate-500">Tidak ada rincian.</p>' : ''}`);
}

function kompresGambar(file, maxSize = 1300, quality = .78) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('File harus berupa gambar.'));
    const reader = new FileReader();
    const img = new Image();
    reader.onload = e => { img.src = e.target.result; };
    reader.onerror = reject;
    img.onload = () => {
      let w = img.width;
      let h = img.height;
      if (w > h && w > maxSize) { h = Math.round(h * maxSize / w); w = maxSize; }
      else if (h > maxSize) { w = Math.round(w * maxSize / h); h = maxSize; }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve({ nama: file.name.replace(/\.[^.]+$/, '') + '.jpg', mimeType: 'image/jpeg', data: dataUrl.split(',')[1] });
    };
    img.onerror = reject;
    reader.readAsDataURL(file);
  });
}

window.addEventListener('load', async function() {
  if (!state.token) return;
  try {
    const user = await panggilBackend('ambilProfil', state.token);
    if (!user || !user.role) throw new Error('Profil tidak valid.');
    state.user = user;
    state.role = user.role;
    if (user.role === 'admin') mulaiAdmin();
    else mulaiUser();
  } catch(e) {
    localStorage.removeItem('notes_token');
    localStorage.removeItem('contoh_user_id');
    state.token = '';
    gantiView('loginPage');
  }
});

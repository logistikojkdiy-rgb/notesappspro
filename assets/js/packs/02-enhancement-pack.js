/* notesEnhancementScript */
/**********************************************************************
 * NOTES Enhancement Pack v2
 * Modul tambahan besar:
 * 1. Gate absensi wajib sebelum akses menu user.
 * 2. Absensi masuk/pulang berbasis GPS dan radius lokasi.
 * 3. Pengaturan absensi oleh admin.
 * 4. Jam lembur manual dan otomatis.
 * 5. Pengaturan lembur oleh admin.
 * 6. Monitoring absensi admin.
 * 7. Monitoring lembur admin.
 * 8. Foto dokumentasi embedded thumbnail 2-3 foto + galeri.
 * 9. Template laporan siap isi.
 * 10. PWA install prompt, manifest dinamis, dan service worker ringan.
 **********************************************************************/

const NOTES_STATIC_LOGO = 'https://ik.imagekit.io/logojkdiy/App%20Web%20=%20Notes.png?updatedAt=1777993446768';

function ensureEnhancementState() {
  if (!DB.absensi) DB.absensi = [];
  if (!DB.lembur) DB.lembur = [];
  if (!DB.fullscreenLog) DB.fullscreenLog = [];
  if (!DB.templateLaporan) {
    DB.templateLaporan = [
      {
        id: 'TPL-MEDIA-MONITORING',
        nama: 'Media Monitoring Harian',
        isi: '• Media Monitoring:\n  - Mencari berita terkait OJK, IJK, UMKM, dan kondisi ekonomi DIY.\n  - Menyusun ringkasan berita dan sumber media.\n\n• Output:\n  - Report media monitoring edisi hari ini.\n  - Draft podcast/ringkasan apabila diperlukan.\n\n• Dokumentasi:\n  - Foto/screenshot proses atau hasil pekerjaan.'
      },
      {
        id: 'TPL-DOKUMENTASI-EVENT',
        nama: 'Dokumentasi Kegiatan / Event',
        isi: '• Persiapan Kegiatan:\n  - Membantu persiapan administrasi, daftar hadir, materi, atau perlengkapan kegiatan.\n\n• Pelaksanaan:\n  - Mendampingi kegiatan dan melakukan dokumentasi foto/video.\n  - Membantu koordinasi peserta/narasumber apabila diperlukan.\n\n• Output:\n  - Dokumentasi kegiatan dan catatan ringkas pelaksanaan.'
      },
      {
        id: 'TPL-ARSIP',
        nama: 'Entry / Pembenahan Arsip',
        isi: '• Kegiatan Arsip:\n  - Melakukan pengecekan, pengelompokan, labeling, dan entry dokumen arsip.\n  - Memastikan data sesuai kategori, box, dan periode dokumen.\n\n• Output:\n  - Data arsip terinput/terklasifikasi.\n  - Dokumentasi kondisi dokumen/box arsip.'
      },
      {
        id: 'TPL-KONTEN',
        nama: 'Editing Konten / Desain',
        isi: '• Produksi Konten:\n  - Membuat atau mengedit konten reels, cover, video, flyer, atau feeds.\n  - Menyesuaikan materi dengan kebutuhan publikasi OJK DIY.\n\n• Output:\n  - File desain/video siap review atau publikasi.\n  - Catatan revisi apabila ada.'
      }
    ];
  }
  if (!DB.settingsAbsensi) {
    DB.settingsAbsensi = {
      namaLokasi: 'Kantor OJK DIY',
      latitude: -7.78278,
      longitude: 110.36708,
      radiusMeter: 150,
      jamMasuk: '07:30',
      batasTelat: '08:00',
      jamPulang: '16:30',
      wajibGps: true,
      izinkanLuarLokasi: false,
      wajibCatatanLuarLokasi: true,
      aktifkanFullscreen: true,
      aktifkanInstallApp: true
    };
  }
  if (!DB.settingsLembur) {
    DB.settingsLembur = {
      aktifkanLembur: true,
      metodeLembur: 'Keduanya',
      jamMulaiHitung: '16:30',
      minimalMenit: 30,
      pembulatanMenit: 30,
      pembulatanMode: 'bawah',
      maksimalMenitPerHari: 240,
      wajibApproval: true,
      wajibAlasan: true,
      wajibFoto: false
    };
  }
  seedAbsensiLemburContoh();
}

function seedAbsensiLemburContoh() {
  if (DB.__absensiSeeded) return;
  DB.__absensiSeeded = true;
  const users = DB.users.filter(u => u.role === 'user' && u.status !== 'ditolak');
  for (let i = 0; i < 10; i++) {
    const tanggal = isoOffset(-i);
    if (new Date(tanggal).getDay() === 0 || new Date(tanggal).getDay() === 6) continue;
    users.filter(u => u.status === 'aktif').forEach((u, idx) => {
      DB.absensi.push({
        absensiId: buatId('ABS'),
        userId: u.userId,
        nama: u.nama,
        tanggal,
        jamMasuk: idx % 2 === 0 ? '07:42' : '08:06',
        jamPulang: idx % 2 === 0 ? '16:45' : '18:10',
        latMasuk: DB.settingsAbsensi.latitude + (idx * .00008),
        lngMasuk: DB.settingsAbsensi.longitude + (idx * .00005),
        jarakMasuk: idx % 2 === 0 ? 62 : 138,
        statusLokasiMasuk: 'Valid',
        latPulang: DB.settingsAbsensi.latitude + (idx * .00007),
        lngPulang: DB.settingsAbsensi.longitude + (idx * .00006),
        jarakPulang: idx % 2 === 0 ? 59 : 142,
        statusLokasiPulang: 'Valid',
        statusAbsen: 'Lengkap',
        statusTelat: idx % 2 === 0 ? 'Tepat Waktu' : 'Telat',
        catatan: '',
        createdAt: tanggal + 'T07:40:00',
        updatedAt: tanggal + 'T16:45:00'
      });
      if (idx % 2 === 1 && i < 5) {
        DB.lembur.push({
          lemburId: buatId('LBR'),
          userId: u.userId,
          nama: u.nama,
          tanggal,
          jamMulaiLembur: '16:30',
          jamSelesaiLembur: '18:10',
          durasiMenit: 100,
          durasiFinalMenit: hitungDurasiFinalLembur(100),
          metode: 'Otomatis',
          alasan: 'Penyelesaian pekerjaan dan dokumentasi kegiatan.',
          uraianLembur: 'Melanjutkan rekap laporan dan finalisasi dokumentasi kegiatan.',
          fotoUrls: sampleFotoUrls(idx),
          statusApproval: DB.settingsLembur.wajibApproval ? 'Menunggu Approval' : 'Otomatis Tercatat',
          catatanAdmin: '',
          createdAt: tanggal + 'T18:10:00',
          updatedAt: tanggal + 'T18:10:00'
        });
      }
    });
  }
}

function sampleFotoUrls(seed) {
  return [
    'https://picsum.photos/seed/notes-' + seed + '-a/300/220',
    'https://picsum.photos/seed/notes-' + seed + '-b/300/220',
    'https://picsum.photos/seed/notes-' + seed + '-c/300/220',
    'https://picsum.photos/seed/notes-' + seed + '-d/300/220'
  ];
}

ensureEnhancementState();

function ensureEnhancedDom() {
  ensureUserSubview('userAbsensi');
  ensureUserSubview('userLembur');
  ensureAdminSubview('adminMonitoringAbsensi');
  ensureAdminSubview('adminPengaturanAbsensi');
  ensureAdminSubview('adminMonitoringLembur');
  ensureAdminSubview('adminPengaturanLembur');
  ensureSidebarButtons();
  ensureMobileButtons();
  ensurePhotoGalleryModal();
}

function ensureUserSubview(id) {
  const main = document.querySelector('#userDashboard main');
  if (main && !el(id)) {
    const div = document.createElement('div');
    div.id = id;
    div.className = 'subview';
    main.appendChild(div);
  }
}

function ensureAdminSubview(id) {
  const main = document.querySelector('#adminDashboard main');
  if (main && !el(id)) {
    const div = document.createElement('div');
    div.id = id;
    div.className = 'subview';
    main.appendChild(div);
  }
}

function ensureSidebarButtons() {
  const userNav = document.querySelector('#userDashboard aside nav');
  if (userNav && !document.querySelector('[data-nav-user="userAbsensi"]')) {
    userNav.insertAdjacentHTML('afterbegin', `
      <button data-nav-user="userAbsensi" class="sidebar-link" onclick="navigasiUser('userAbsensi')"><i class="ph ph-fingerprint text-xl"></i>Absensi</button>
    `);
    userNav.insertAdjacentHTML('beforeend', `
      <button data-nav-user="userLembur" class="sidebar-link" onclick="navigasiUser('userLembur')"><i class="ph ph-timer text-xl"></i>Jam Lembur</button>
    `);
  }
  const adminNav = document.querySelector('#adminDashboard aside nav');
  if (adminNav && !document.querySelector('[data-nav-admin="adminMonitoringAbsensi"]')) {
    const kelola = document.querySelector('[data-nav-admin="adminKelola"]');
    if (kelola) {
      kelola.insertAdjacentHTML('afterend', `
        <button data-nav-admin="adminMonitoringAbsensi" class="sidebar-link" onclick="navigasiAdmin('adminMonitoringAbsensi')"><i class="ph ph-map-pin-line text-xl"></i>Monitoring Absensi</button>
        <button data-nav-admin="adminPengaturanAbsensi" class="sidebar-link" onclick="navigasiAdmin('adminPengaturanAbsensi')"><i class="ph ph-sliders-horizontal text-xl"></i>Pengaturan Absensi</button>
        <button data-nav-admin="adminMonitoringLembur" class="sidebar-link" onclick="navigasiAdmin('adminMonitoringLembur')"><i class="ph ph-timer text-xl"></i>Monitoring Lembur</button>
        <button data-nav-admin="adminPengaturanLembur" class="sidebar-link" onclick="navigasiAdmin('adminPengaturanLembur')"><i class="ph ph-calculator text-xl"></i>Pengaturan Lembur</button>
      `);
    }
  }
}

function ensureMobileButtons() {
  const userMobile = document.querySelector('#userDashboard > nav');
  if (userMobile && !document.querySelector('[data-mobile-user="userAbsensi"]')) {
    userMobile.className = 'lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t dark:border-slate-800 z-40 grid grid-cols-7 shadow-2xl';
    userMobile.insertAdjacentHTML('afterbegin', `
      <button data-mobile-user="userAbsensi" class="mobile-link" onclick="navigasiUser('userAbsensi')"><i class="ph ph-fingerprint text-xl"></i><span>Absen</span></button>
    `);
    userMobile.insertAdjacentHTML('beforeend', `
      <button data-mobile-user="userLembur" class="mobile-link" onclick="navigasiUser('userLembur')"><i class="ph ph-timer text-xl"></i><span>Lembur</span></button>
    `);
  }
  const adminMobile = document.querySelector('#adminDashboard > nav');
  if (adminMobile && !document.querySelector('[data-mobile-admin="adminMonitoringAbsensi"]')) {
    adminMobile.className = 'lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t dark:border-slate-800 z-40 grid grid-cols-10 shadow-2xl';
    adminMobile.insertAdjacentHTML('beforeend', `
      <button data-mobile-admin="adminMonitoringAbsensi" class="mobile-link" onclick="navigasiAdmin('adminMonitoringAbsensi')"><i class="ph ph-map-pin-line text-xl"></i><span>Absen</span></button>
      <button data-mobile-admin="adminPengaturanAbsensi" class="mobile-link" onclick="navigasiAdmin('adminPengaturanAbsensi')"><i class="ph ph-sliders-horizontal text-xl"></i><span>SetA</span></button>
      <button data-mobile-admin="adminMonitoringLembur" class="mobile-link" onclick="navigasiAdmin('adminMonitoringLembur')"><i class="ph ph-timer text-xl"></i><span>Lbr</span></button>
    `);
  }
}

function ensurePhotoGalleryModal() {
  if (el('photoGalleryOverlay')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div id="photoGalleryOverlay" class="fixed inset-0 z-[100002] hidden items-center justify-center bg-black/80 p-4">
      <div class="bg-white dark:bg-slate-950 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl">
        <div class="p-5 border-b dark:border-slate-800 flex items-center justify-between">
          <h3 class="heading font-black text-brand-navy dark:text-white">Galeri Dokumentasi</h3>
          <button class="btn btn-soft py-2" onclick="tutupGaleriFoto()"><i class="ph ph-x"></i>Tutup</button>
        </div>
        <div id="photoGalleryBody" class="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-auto max-h-[76vh] scrollbar"></div>
      </div>
    </div>
  `);
}

function bukaGaleriFoto(urls, index = 0) {
  ensurePhotoGalleryModal();
  const list = Array.isArray(urls) ? urls : [urls];
  el('photoGalleryBody').innerHTML = list.map((src, i) => `
    <figure class="rounded-2xl overflow-hidden border dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
      <img src="${escapeHtml(src)}" class="w-full h-64 object-cover" alt="Dokumentasi ${i + 1}">
      <figcaption class="p-3 text-xs text-slate-500">Dokumentasi ${i + 1}</figcaption>
    </figure>
  `).join('');
  el('photoGalleryOverlay').classList.remove('hidden');
  el('photoGalleryOverlay').classList.add('flex');
}

function tutupGaleriFoto() {
  el('photoGalleryOverlay').classList.add('hidden');
  el('photoGalleryOverlay').classList.remove('flex');
}

function renderThumbs(urls, max = 3) {
  const list = Array.isArray(urls) ? urls : (urls ? [urls] : []);
  if (!list.length) return '<span class="text-xs text-slate-500">Tidak ada foto</span>';
  const visible = list.slice(0, max);
  return `
    <div class="thumb-grid">
      ${visible.map((src, idx) => `<img class="thumb-img" src="${escapeHtml(src)}" onclick='bukaGaleriFoto(${JSON.stringify(list)}, ${idx})' alt="Foto ${idx + 1}">`).join('')}
      ${list.length > max ? `<button class="thumb-more" onclick='bukaGaleriFoto(${JSON.stringify(list)}, ${max})'>+${list.length - max}</button>` : ''}
    </div>
  `;
}

function normalisasiFotoLaporan(laporan) {
  if (laporan.fotoUrls && laporan.fotoUrls.length) return laporan.fotoUrls;
  if (laporan.fotoUrl && laporan.fotoUrl !== '#contoh-foto-terkompresi') return [laporan.fotoUrl];
  const seed = laporan.laporanId || laporan.tanggal || Math.random();
  return [
    'https://picsum.photos/seed/' + encodeURIComponent(seed + '-1') + '/220/160',
    'https://picsum.photos/seed/' + encodeURIComponent(seed + '-2') + '/220/160',
    'https://picsum.photos/seed/' + encodeURIComponent(seed + '-3') + '/220/160'
  ];
}

/**********************************************************************
 * ABSENSI USER - Gate wajib sebelum akses menu lain.
 **********************************************************************/
function statusAbsensiHariIni(userId) {
  ensureEnhancementState();
  const id = userId || (state.user && state.user.userId);
  return DB.absensi.find(a => a.userId === id && a.tanggal === todayISO()) || null;
}

function userSudahAbsenMasuk() {
  const abs = statusAbsensiHariIni();
  return !!(abs && abs.jamMasuk);
}

function userSudahAbsenPulang() {
  const abs = statusAbsensiHariIni();
  return !!(abs && abs.jamPulang);
}

function kunciMenuSebelumAbsensi() {
  const boleh = userSudahAbsenMasuk();
  const daftar = ['userHome','userLapor','userRiwayat','userIzin','userProfil','userLembur'];
  daftar.forEach(id => {
    document.querySelectorAll(`[data-nav-user="${id}"], [data-mobile-user="${id}"]`).forEach(btn => {
      btn.classList.toggle('menu-locked', !boleh);
    });
  });
  return boleh;
}

function navigasiUserEnhanced(id) {
  if (id !== 'userAbsensi' && !userSudahAbsenMasuk()) {
    toast('Absensi Wajib', 'Silakan melakukan absen masuk terlebih dahulu sebelum membuka menu lain.', 'warning');
    id = 'userAbsensi';
  }
  state.halamanUserAktif = id;
  gantiSubview('#userDashboard', id);
  document.querySelectorAll('[data-nav-user]').forEach(b => b.classList.toggle('active', b.dataset.navUser === id));
  document.querySelectorAll('[data-mobile-user]').forEach(b => b.classList.toggle('active', b.dataset.mobileUser === id));
  if (id === 'userAbsensi') renderUserAbsensi();
  if (id === 'userHome') muatUserHome();
  if (id === 'userRiwayat') muatRiwayatLaporan();
  if (id === 'userIzin') muatRiwayatIzin();
  if (id === 'userProfil') renderProfilUser();
  if (id === 'userLembur') renderUserLembur();
}

navigasiUser = navigasiUserEnhanced;

function mulaiUser() {
  ensureEnhancementState();
  ensureEnhancedDom();
  gantiView('userDashboard');
  isiIdentitasUser();
  renderFormLapor();
  renderRiwayatShell();
  renderIzinShell();
  renderProfilUser();
  renderUserAbsensi();
  renderUserLembur();
  kunciMenuSebelumAbsensi();
  if (!userSudahAbsenMasuk()) {
    navigasiUser('userAbsensi');
    tampilModal('Absensi Wajib', `
      <div class="gate-banner">
        <h3 class="heading text-xl font-black text-brand-navy dark:text-white mb-2">Silakan Absen Masuk Terlebih Dahulu</h3>
        <p class="text-slate-600 dark:text-slate-300">Menu lain akan terbuka setelah absensi masuk berhasil. Sistem akan memeriksa lokasi sesuai pengaturan admin.</p>
      </div>
    `);
  } else {
    muatUserHome();
    navigasiUser('userHome');
  }
  maybeShowPWABanner();
}

function renderUserAbsensi() {
  const abs = statusAbsensiHariIni();
  const set = DB.settingsAbsensi;
  const sudahMasuk = !!(abs && abs.jamMasuk);
  const sudahPulang = !!(abs && abs.jamPulang);
  const statusText = !sudahMasuk ? 'Belum Absen Masuk' : !sudahPulang ? 'Sudah Masuk, Belum Pulang' : 'Absensi Lengkap';
  const statusBadge = !sudahMasuk ? 'badge-yellow' : !sudahPulang ? 'badge-blue' : 'badge-green';
  el('userAbsensi').innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
      <div>
        <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Absensi Wajib</h1>
        <p class="text-slate-500 mt-1">Lakukan absen masuk terlebih dahulu untuk membuka seluruh menu NOTES.</p>
      </div>
      <span class="badge ${statusBadge}"><i class="ph ph-fingerprint"></i>${statusText}</span>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <div class="panel p-6 lg:col-span-2">
        <div class="gate-banner mb-5">
          <div class="grid md:grid-cols-3 gap-4">
            <div>
              <p class="text-xs text-slate-500">Lokasi Valid</p>
              <h3 class="heading font-black text-brand-navy dark:text-white">${escapeHtml(set.namaLokasi)}</h3>
            </div>
            <div>
              <p class="text-xs text-slate-500">Radius</p>
              <h3 class="heading font-black text-brand-navy dark:text-white">${set.radiusMeter} meter</h3>
            </div>
            <div>
              <p class="text-xs text-slate-500">Jam Kerja</p>
              <h3 class="heading font-black text-brand-navy dark:text-white">${set.jamMasuk} - ${set.jamPulang}</h3>
            </div>
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-5 items-center">
          <div class="geo-card">
            <div class="geo-radar"><i class="ph ph-map-pin-line"></i></div>
            <div id="geoStatusBox" class="text-center mt-4 text-sm text-slate-600 dark:text-slate-300">Lokasi belum diperiksa.</div>
            <button class="btn btn-soft w-full mt-4" onclick="cekLokasiAbsensiUI()"><i class="ph ph-crosshair"></i>Cek Lokasi</button>
          </div>
          <div class="space-y-3">
            <button class="btn btn-primary w-full" ${sudahMasuk ? 'disabled' : ''} onclick="prosesAbsenMasuk()"><i class="ph ph-sign-in"></i>Absen Masuk</button>
            <button class="btn btn-navy w-full" ${!sudahMasuk || sudahPulang ? 'disabled' : ''} onclick="prosesAbsenPulang()"><i class="ph ph-sign-out"></i>Absen Pulang</button>
            <button class="btn btn-soft w-full" onclick="requestFullscreenNotes()"><i class="ph ph-arrows-out"></i>Aktifkan Full Screen</button>
            <button class="btn btn-soft w-full" onclick="maybeShowPWABanner(true)"><i class="ph ph-device-mobile"></i>Pasang Shortcut App</button>
          </div>
        </div>
      </div>

      <div class="panel p-6">
        <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Status Hari Ini</h2>
        <div class="attendance-timeline">
          <div class="attendance-step">
            <p class="text-xs text-slate-500">Masuk</p>
            <p class="font-black">${abs && abs.jamMasuk ? abs.jamMasuk + ' WIB' : '-'}</p>
            <p class="text-xs text-slate-500 mt-1">${abs ? `${abs.statusLokasiMasuk || '-'} • ${abs.jarakMasuk || '-'} m` : '-'}</p>
          </div>
          <div class="attendance-step">
            <p class="text-xs text-slate-500">Pulang</p>
            <p class="font-black">${abs && abs.jamPulang ? abs.jamPulang + ' WIB' : '-'}</p>
            <p class="text-xs text-slate-500 mt-1">${abs && abs.jarakPulang ? `${abs.statusLokasiPulang || '-'} • ${abs.jarakPulang} m` : '-'}</p>
          </div>
          <div class="attendance-step">
            <p class="text-xs text-slate-500">Status Telat</p>
            <p class="font-black">${abs ? abs.statusTelat : '-'}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="panel p-6 mt-6">
      <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Riwayat Absensi Terakhir</h2>
      ${renderTabelAbsensiUser()}
    </div>
  `;
}

function renderTabelAbsensiUser() {
  const rows = DB.absensi.filter(a => a.userId === state.user.userId).sort((a,b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 12);
  if (!rows.length) return uiMiniEmpty('Belum ada riwayat absensi.');
  return `
    <div class="table-wrap rounded-2xl border dark:border-slate-800 overflow-hidden">
      <table class="data-table table-pro">
        <thead><tr><th>Tanggal</th><th>Masuk</th><th>Pulang</th><th>Status</th><th>Lokasi</th><th>Lembur</th></tr></thead>
        <tbody>
          ${rows.map(a => {
            const lembur = DB.lembur.find(l => l.userId === a.userId && l.tanggal === a.tanggal);
            return `<tr>
              <td>${formatTanggal(a.tanggal)}</td>
              <td>${a.jamMasuk || '-'}</td>
              <td>${a.jamPulang || '-'}</td>
              <td><span class="badge ${a.statusTelat === 'Telat' ? 'badge-yellow' : 'badge-green'}">${escapeHtml(a.statusTelat || '-')}</span></td>
              <td>${escapeHtml(a.statusLokasiMasuk || '-')}<br><span class="text-xs text-slate-500">${a.jarakMasuk || '-'} meter</span></td>
              <td>${lembur ? formatMenit(lembur.durasiFinalMenit) : '-'}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function cekLokasiAbsensiUI() {
  try {
    const lokasi = await ambilLokasiPengguna();
    const jarak = hitungJarakMeter(lokasi.lat, lokasi.lng, DB.settingsAbsensi.latitude, DB.settingsAbsensi.longitude);
    const valid = jarak <= Number(DB.settingsAbsensi.radiusMeter);
    el('geoStatusBox').innerHTML = `
      <b class="${valid ? 'text-green-600' : 'text-red-600'}">${valid ? 'Lokasi Valid' : 'Di Luar Radius'}</b><br>
      Jarak: ${Math.round(jarak)} meter dari ${escapeHtml(DB.settingsAbsensi.namaLokasi)}<br>
      <span class="text-xs">Lat: ${lokasi.lat.toFixed(6)}, Lng: ${lokasi.lng.toFixed(6)}</span>
    `;
    return { ...lokasi, jarak, valid };
  } catch (e) {
    el('geoStatusBox').innerHTML = `<b class="text-yellow-600">GPS gagal</b><br>${escapeHtml(e.message || String(e))}<br><span class="text-xs">Contoh mode akan memakai koordinat simulasi.</span>`;
    if (LOCAL_MODE) {
      const lokasi = { lat: DB.settingsAbsensi.latitude + .0004, lng: DB.settingsAbsensi.longitude + .0003, source: 'contoh' };
      const jarak = hitungJarakMeter(lokasi.lat, lokasi.lng, DB.settingsAbsensi.latitude, DB.settingsAbsensi.longitude);
      return { ...lokasi, jarak, valid: jarak <= DB.settingsAbsensi.radiusMeter };
    }
    throw e;
  }
}

function ambilLokasiPengguna() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Browser tidak mendukung GPS.'));
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, source: 'gps' }),
      err => reject(new Error(err.message || 'Izin lokasi ditolak.')),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

function hitungJarakMeter(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = v => v * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function jamSekarangHHMM() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function statusTelat(jam) {
  return jam > DB.settingsAbsensi.batasTelat ? 'Telat' : 'Tepat Waktu';
}

async function prosesAbsenMasuk() {
  if (DB.settingsAbsensi.aktifkanFullscreen) requestFullscreenNotes();
  const lokasi = await cekLokasiAbsensiUI();
  if (!lokasi.valid && !DB.settingsAbsensi.izinkanLuarLokasi) {
    return toast('Absensi Ditolak', 'Anda berada di luar radius lokasi kerja yang ditentukan admin.', 'error');
  }
  const user = state.user;
  let abs = statusAbsensiHariIni(user.userId);
  const jam = jamSekarangHHMM();
  if (!abs) {
    abs = {
      absensiId: buatId('ABS'),
      userId: user.userId,
      nama: user.nama,
      tanggal: todayISO(),
      jamMasuk: jam,
      jamPulang: '',
      latMasuk: lokasi.lat,
      lngMasuk: lokasi.lng,
      jarakMasuk: Math.round(lokasi.jarak),
      statusLokasiMasuk: lokasi.valid ? 'Valid' : 'Luar Radius',
      latPulang: '',
      lngPulang: '',
      jarakPulang: '',
      statusLokasiPulang: '',
      statusAbsen: 'Masuk',
      statusTelat: statusTelat(jam),
      catatan: lokasi.valid ? '' : 'Absen masuk luar radius.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    DB.absensi.push(abs);
  } else {
    abs.jamMasuk = jam;
    abs.latMasuk = lokasi.lat;
    abs.lngMasuk = lokasi.lng;
    abs.jarakMasuk = Math.round(lokasi.jarak);
    abs.statusLokasiMasuk = lokasi.valid ? 'Valid' : 'Luar Radius';
    abs.statusTelat = statusTelat(jam);
    abs.updatedAt = new Date().toISOString();
  }
  toast('Absen Masuk Berhasil', `Status: ${abs.statusTelat}. Jarak: ${abs.jarakMasuk} meter.`);
  kunciMenuSebelumAbsensi();
  renderUserAbsensi();
  navigasiUser('userHome');
}

async function prosesAbsenPulang() {
  const abs = statusAbsensiHariIni();
  if (!abs || !abs.jamMasuk) return toast('Belum Absen Masuk', 'Silakan absen masuk terlebih dahulu.', 'warning');
  const lokasi = await cekLokasiAbsensiUI();
  if (!lokasi.valid && !DB.settingsAbsensi.izinkanLuarLokasi) {
    return toast('Absen Pulang Ditolak', 'Anda berada di luar radius lokasi kerja.', 'error');
  }
  const jam = jamSekarangHHMM();
  abs.jamPulang = jam;
  abs.latPulang = lokasi.lat;
  abs.lngPulang = lokasi.lng;
  abs.jarakPulang = Math.round(lokasi.jarak);
  abs.statusLokasiPulang = lokasi.valid ? 'Valid' : 'Luar Radius';
  abs.statusAbsen = 'Lengkap';
  abs.updatedAt = new Date().toISOString();
  buatLemburOtomatisJikaPerlu(abs);
  toast('Absen Pulang Berhasil', `Jam pulang tercatat ${jam} WIB.`);
  renderUserAbsensi();
}

function requestFullscreenNotes() {
  const elem = document.documentElement;
  if (elem.requestFullscreen) elem.requestFullscreen().catch(() => {});
}

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && state.role === 'user' && DB.settingsAbsensi.aktifkanFullscreen && userSudahAbsenMasuk() && !userSudahAbsenPulang()) {
    DB.fullscreenLog.push({ id: buatId('FS'), userId: state.user.userId, nama: state.user.nama, tanggal: todayISO(), waktu: new Date().toISOString(), status: 'Keluar Fullscreen' });
    const warn = el('fullscreenWarning');
    warn.classList.add('show');
    setTimeout(() => warn.classList.remove('show'), 4500);
  }
});

/**********************************************************************
 * LEMBUR USER
 **********************************************************************/
function renderUserLembur() {
  const abs = statusAbsensiHariIni();
  const lemburHariIni = DB.lembur.find(l => l.userId === state.user.userId && l.tanggal === todayISO());
  el('userLembur').innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
      <div>
        <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Jam Lembur</h1>
        <p class="text-slate-500 mt-1">Ajukan, mulai, dan akhiri lembur sesuai pengaturan admin.</p>
      </div>
      <span class="badge badge-blue"><i class="ph ph-calculator"></i>${escapeHtml(DB.settingsLembur.metodeLembur)}</span>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <div class="panel p-6 lg:col-span-2">
        <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Form Lembur</h2>
        <div class="grid md:grid-cols-2 gap-4 mb-4">
          <div class="floating"><input id="lemburTanggal" type="date" placeholder=" " value="${todayISO()}"><label>Tanggal</label></div>
          <div class="floating"><input id="lemburMulai" type="time" placeholder=" " value="${DB.settingsLembur.jamMulaiHitung}"><label>Jam Mulai Lembur</label></div>
          <div class="floating"><input id="lemburSelesai" type="time" placeholder=" "><label>Jam Selesai Lembur</label></div>
          <div class="floating"><input id="lemburAlasan" type="text" placeholder=" "><label>Alasan Lembur</label></div>
        </div>
        <div class="floating mb-4"><textarea id="lemburUraian" placeholder=" " rows="6"></textarea><label>Uraian Pekerjaan Lembur</label></div>
        <div class="mb-4">
          <label class="font-extrabold text-sm text-brand-navy dark:text-white">Dokumentasi Lembur (opsional/sesuai setting)</label>
          <input id="lemburFoto" type="file" multiple accept="image/*" class="mt-2 block w-full rounded-xl border bg-white dark:bg-slate-950 dark:border-slate-800 p-3">
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-soft" onclick="mulaiLemburManual()"><i class="ph ph-play"></i>Mulai Lembur</button>
          <button class="btn btn-primary" onclick="selesaiLemburManual()"><i class="ph ph-stop"></i>Selesai & Ajukan</button>
          <button class="btn btn-navy" onclick="ajukanLemburManual()"><i class="ph ph-paper-plane-tilt"></i>Ajukan Manual</button>
        </div>
      </div>
      <div class="panel p-6">
        <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Status Hari Ini</h2>
        ${lemburHariIni ? renderKartuLemburSingkat(lemburHariIni) : '<p class="text-slate-500">Belum ada lembur hari ini.</p>'}
        <div class="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-900 p-4 text-sm text-slate-600 dark:text-slate-300">
          <b>Aturan:</b><br>
          Minimal: ${DB.settingsLembur.minimalMenit} menit<br>
          Pembulatan: ${DB.settingsLembur.pembulatanMenit} menit (${DB.settingsLembur.pembulatanMode})<br>
          Maksimal: ${formatMenit(DB.settingsLembur.maksimalMenitPerHari)}
        </div>
      </div>
    </div>

    <div class="panel p-6 mt-6">
      <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Riwayat Lembur</h2>
      ${renderTabelLemburUser()}
    </div>
  `;
}

function renderKartuLemburSingkat(l) {
  const persen = Math.min(100, Math.round((l.durasiFinalMenit / DB.settingsLembur.maksimalMenitPerHari) * 100));
  return `
    <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 p-4">
      <p class="text-xs text-slate-500">Durasi Final</p>
      <h3 class="heading text-2xl font-black text-brand-navy dark:text-white">${formatMenit(l.durasiFinalMenit)}</h3>
      <div class="overtime-meter mt-3"><div style="width:${persen}%"></div></div>
      <p class="text-xs text-slate-500 mt-3">Status: ${escapeHtml(l.statusApproval)}</p>
    </div>
  `;
}

function renderTabelLemburUser() {
  const rows = DB.lembur.filter(l => l.userId === state.user.userId).sort((a,b) => b.tanggal.localeCompare(a.tanggal));
  if (!rows.length) return uiMiniEmpty('Belum ada riwayat lembur.');
  return `
    <div class="table-wrap rounded-2xl border dark:border-slate-800 overflow-hidden">
      <table class="data-table table-pro">
        <thead><tr><th>Tanggal</th><th>Mulai</th><th>Selesai</th><th>Durasi</th><th>Status</th><th>Dokumentasi</th></tr></thead>
        <tbody>${rows.map(l => `<tr>
          <td>${formatTanggal(l.tanggal)}</td>
          <td>${escapeHtml(l.jamMulaiLembur)}</td>
          <td>${escapeHtml(l.jamSelesaiLembur)}</td>
          <td>${formatMenit(l.durasiFinalMenit)}</td>
          <td><span class="badge ${l.statusApproval === 'Disetujui' ? 'badge-green' : l.statusApproval === 'Ditolak' ? 'badge-red' : 'badge-yellow'}">${escapeHtml(l.statusApproval)}</span></td>
          <td>${renderThumbs(l.fotoUrls || [], 3)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  `;
}

function mulaiLemburManual() {
  el('lemburMulai').value = jamSekarangHHMM();
  toast('Lembur Dimulai', 'Jam mulai lembur telah diisi otomatis.');
}

async function selesaiLemburManual() {
  el('lemburSelesai').value = jamSekarangHHMM();
  await ajukanLemburManual();
}

async function ajukanLemburManual() {
  if (!DB.settingsLembur.aktifkanLembur) return toast('Lembur Nonaktif', 'Fitur lembur sedang dinonaktifkan admin.', 'warning');
  const tanggal = el('lemburTanggal').value;
  const mulai = el('lemburMulai').value;
  const selesai = el('lemburSelesai').value;
  const alasan = el('lemburAlasan').value.trim();
  const uraian = el('lemburUraian').value.trim();
  if (!tanggal || !mulai || !selesai) return toast('Validasi', 'Tanggal, jam mulai, dan jam selesai wajib diisi.', 'warning');
  if (selesai <= mulai) return toast('Validasi', 'Jam selesai lembur harus lebih besar dari jam mulai.', 'warning');
  if (DB.settingsLembur.wajibAlasan && !alasan) return toast('Validasi', 'Alasan lembur wajib diisi.', 'warning');
  const durasi = selisihMenit(mulai, selesai);
  if (durasi < DB.settingsLembur.minimalMenit) return toast('Durasi Belum Cukup', `Minimal lembur ${DB.settingsLembur.minimalMenit} menit.`, 'warning');
  const fotoUrls = await prosesMultiFotoInput('lemburFoto');
  const row = {
    lemburId: buatId('LBR'),
    userId: state.user.userId,
    nama: state.user.nama,
    tanggal,
    jamMulaiLembur: mulai,
    jamSelesaiLembur: selesai,
    durasiMenit: durasi,
    durasiFinalMenit: hitungDurasiFinalLembur(durasi),
    metode: 'Manual',
    alasan,
    uraianLembur: uraian,
    fotoUrls: fotoUrls.length ? fotoUrls : sampleFotoUrls(Date.now()),
    statusApproval: DB.settingsLembur.wajibApproval ? 'Menunggu Approval' : 'Otomatis Tercatat',
    catatanAdmin: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  DB.lembur.unshift(row);
  toast('Lembur Diajukan', `Durasi final: ${formatMenit(row.durasiFinalMenit)}.`);
  renderUserLembur();
}

function buatLemburOtomatisJikaPerlu(abs) {
  if (!DB.settingsLembur.aktifkanLembur) return;
  if (!['Otomatis','Keduanya'].includes(DB.settingsLembur.metodeLembur)) return;
  if (!abs.jamPulang || abs.jamPulang <= DB.settingsLembur.jamMulaiHitung) return;
  if (DB.lembur.some(l => l.userId === abs.userId && l.tanggal === abs.tanggal && l.metode === 'Otomatis')) return;
  const durasi = selisihMenit(DB.settingsLembur.jamMulaiHitung, abs.jamPulang);
  if (durasi < DB.settingsLembur.minimalMenit) return;
  DB.lembur.unshift({
    lemburId: buatId('LBR'),
    userId: abs.userId,
    nama: abs.nama,
    tanggal: abs.tanggal,
    jamMulaiLembur: DB.settingsLembur.jamMulaiHitung,
    jamSelesaiLembur: abs.jamPulang,
    durasiMenit: durasi,
    durasiFinalMenit: hitungDurasiFinalLembur(durasi),
    metode: 'Otomatis',
    alasan: 'Otomatis dari absen pulang setelah jam kerja.',
    uraianLembur: 'Lembur otomatis berdasarkan jam pulang.',
    fotoUrls: [],
    statusApproval: DB.settingsLembur.wajibApproval ? 'Menunggu Approval' : 'Otomatis Tercatat',
    catatanAdmin: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
}

function selisihMenit(mulai, selesai) {
  const [mh, mm] = mulai.split(':').map(Number);
  const [sh, sm] = selesai.split(':').map(Number);
  return (sh * 60 + sm) - (mh * 60 + mm);
}

function hitungDurasiFinalLembur(menit) {
  let hasil = menit;
  const step = Number(DB.settingsLembur.pembulatanMenit || 30);
  if (DB.settingsLembur.pembulatanMode === 'atas') hasil = Math.ceil(menit / step) * step;
  else if (DB.settingsLembur.pembulatanMode === 'terdekat') hasil = Math.round(menit / step) * step;
  else hasil = Math.floor(menit / step) * step;
  hasil = Math.max(0, hasil);
  hasil = Math.min(hasil, Number(DB.settingsLembur.maksimalMenitPerHari || hasil));
  return hasil;
}

function formatMenit(menit) {
  menit = Number(menit || 0);
  const h = Math.floor(menit / 60);
  const m = menit % 60;
  if (h && m) return `${h} jam ${m} menit`;
  if (h) return `${h} jam`;
  return `${m} menit`;
}

async function prosesMultiFotoInput(inputId) {
  const input = el(inputId);
  if (!input || !input.files || !input.files.length) return [];
  const files = Array.from(input.files).slice(0, 5);
  const urls = [];
  for (const f of files) {
    try {
      const data = await kompresGambar(f, 900, .72);
      urls.push('data:image/jpeg;base64,' + data.data);
    } catch (e) {}
  }
  return urls;
}

/**********************************************************************
 * ADMIN MONITORING & SETTINGS ABSENSI/LEMBUR
 **********************************************************************/
function navigasiAdminEnhanced(id) {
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
  if (id === 'adminMonitoringAbsensi') renderAdminMonitoringAbsensi();
  if (id === 'adminPengaturanAbsensi') renderAdminPengaturanAbsensi();
  if (id === 'adminMonitoringLembur') renderAdminMonitoringLembur();
  if (id === 'adminPengaturanLembur') renderAdminPengaturanLembur();
}

navigasiAdmin = navigasiAdminEnhanced;

function mulaiAdmin() {
  ensureEnhancementState();
  ensureEnhancedDom();
  gantiView('adminDashboard');
  isiIdentitasAdmin();
  renderAdminApprovalShell();
  renderAdminKelolaShell();
  renderAdminLaporanShell();
  renderAdminLogGenerateShell();
  renderAdminBroadcastShell();
  renderAdminPengaturanShell();
  renderAdminMonitoringAbsensi();
  renderAdminPengaturanAbsensi();
  renderAdminMonitoringLembur();
  renderAdminPengaturanLembur();
  muatAdminHome();
}

function renderAdminMonitoringAbsensi() {
  const tanggal = el('filterAdminAbsensiTanggal') ? el('filterAdminAbsensiTanggal').value : todayISO();
  const rows = DB.absensi.filter(a => !tanggal || a.tanggal === tanggal).sort((a,b) => a.nama.localeCompare(b.nama));
  const totalUserAktif = DB.users.filter(u => u.role === 'user' && u.status === 'aktif').length;
  const sudahMasuk = new Set(rows.filter(a => a.jamMasuk).map(a => a.userId)).size;
  const telat = rows.filter(a => a.statusTelat === 'Telat').length;
  const luarRadius = rows.filter(a => a.statusLokasiMasuk === 'Luar Radius' || a.statusLokasiPulang === 'Luar Radius').length;
  el('adminMonitoringAbsensi').innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
      <div>
        <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Monitoring Absensi</h1>
        <p class="text-slate-500 mt-1">Pantau absen masuk, pulang, telat, dan validasi lokasi.</p>
      </div>
      <div class="panel-noshadow p-2 flex gap-2">
        <input id="filterAdminAbsensiTanggal" type="date" value="${tanggal}" class="rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800">
        <button class="btn btn-navy" onclick="renderAdminMonitoringAbsensi()"><i class="ph ph-funnel"></i>Filter</button>
      </div>
    </div>
    <div class="grid md:grid-cols-4 gap-4 mb-6">
      ${uiKartuMetrik('User Aktif', totalUserAktif, 'ph-users', 'blue')}
      ${uiKartuMetrik('Sudah Masuk', sudahMasuk, 'ph-sign-in', 'green')}
      ${uiKartuMetrik('Telat', telat, 'ph-clock-afternoon', 'yellow')}
      ${uiKartuMetrik('Luar Radius', luarRadius, 'ph-warning-circle', 'red')}
    </div>
    <div class="grid lg:grid-cols-3 gap-6">
      <div class="panel p-5 lg:col-span-2">
        <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Tabel Absensi</h2>
        ${renderTabelMonitoringAbsensi(rows)}
      </div>
      <div class="panel p-5">
        <h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-4">Peta Lokasi Utama</h2>
        <div class="mini-map"><i class="ph ph-map-pin map-pin"></i></div>
        <div class="mt-4 text-sm text-slate-600 dark:text-slate-300">
          <b>${escapeHtml(DB.settingsAbsensi.namaLokasi)}</b><br>
          Lat: ${DB.settingsAbsensi.latitude}<br>
          Lng: ${DB.settingsAbsensi.longitude}<br>
          Radius: ${DB.settingsAbsensi.radiusMeter} meter
        </div>
      </div>
    </div>
  `;
}

function renderTabelMonitoringAbsensi(rows) {
  if (!rows.length) return uiEmpty('ph-fingerprint', 'Belum ada data absensi pada tanggal ini.');
  return `
    <div class="table-wrap rounded-2xl border dark:border-slate-800 overflow-hidden">
      <table class="data-table table-pro">
        <thead><tr><th>No</th><th>Nama</th><th>Tanggal</th><th>Masuk</th><th>Pulang</th><th>Status</th><th>Jarak</th><th>Lokasi</th><th>Lembur</th></tr></thead>
        <tbody>${rows.map((a, i) => {
          const lembur = DB.lembur.find(l => l.userId === a.userId && l.tanggal === a.tanggal);
          return `<tr>
            <td>${i + 1}</td>
            <td><b>${escapeHtml(a.nama)}</b></td>
            <td>${formatTanggal(a.tanggal)}</td>
            <td>${escapeHtml(a.jamMasuk || '-')}</td>
            <td>${escapeHtml(a.jamPulang || '-')}</td>
            <td><span class="badge ${a.statusTelat === 'Telat' ? 'badge-yellow' : 'badge-green'}">${escapeHtml(a.statusTelat || '-')}</span></td>
            <td>${a.jarakMasuk || '-'} m</td>
            <td>${escapeHtml(a.statusLokasiMasuk || '-')}</td>
            <td>${lembur ? formatMenit(lembur.durasiFinalMenit) : '-'}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div>
  `;
}

function renderAdminPengaturanAbsensi() {
  const s = DB.settingsAbsensi;
  el('adminPengaturanAbsensi').innerHTML = `
    <div class="mb-6">
      <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Pengaturan Absensi</h1>
      <p class="text-slate-500 mt-1">Tentukan lokasi, radius, jam kerja, GPS, fullscreen, dan shortcut aplikasi.</p>
    </div>
    <form id="formSettingAbsensi" class="panel p-6 max-w-5xl space-y-5">
      <div class="grid md:grid-cols-2 gap-4">
        <div class="floating"><input id="absNamaLokasi" type="text" placeholder=" " value="${escapeHtml(s.namaLokasi)}"><label>Nama Lokasi</label></div>
        <div class="floating"><input id="absRadius" type="number" placeholder=" " value="${s.radiusMeter}"><label>Radius Valid (meter)</label></div>
        <div class="floating"><input id="absLat" type="number" step="any" placeholder=" " value="${s.latitude}"><label>Latitude</label></div>
        <div class="floating"><input id="absLng" type="number" step="any" placeholder=" " value="${s.longitude}"><label>Longitude</label></div>
        <div class="floating"><input id="absJamMasuk" type="time" placeholder=" " value="${s.jamMasuk}"><label>Jam Masuk</label></div>
        <div class="floating"><input id="absBatasTelat" type="time" placeholder=" " value="${s.batasTelat}"><label>Batas Telat</label></div>
        <div class="floating"><input id="absJamPulang" type="time" placeholder=" " value="${s.jamPulang}"><label>Jam Pulang</label></div>
      </div>
      <div class="grid md:grid-cols-2 gap-4">
        ${settingCheckbox('absWajibGps','Wajib GPS',s.wajibGps)}
        ${settingCheckbox('absIzinkanLuar','Izinkan Absensi Luar Radius',s.izinkanLuarLokasi)}
        ${settingCheckbox('absWajibCatatan','Wajib Catatan Jika Luar Radius',s.wajibCatatanLuarLokasi)}
        ${settingCheckbox('absFullscreen','Aktifkan Fullscreen Saat Jam Kerja',s.aktifkanFullscreen)}
        ${settingCheckbox('absPwa','Tampilkan Shortcut Install App',s.aktifkanInstallApp)}
      </div>
      <div class="flex flex-wrap gap-2">
        <button class="btn btn-primary" type="submit"><i class="ph ph-floppy-disk"></i>Simpan Pengaturan Absensi</button>
        <button class="btn btn-soft" type="button" onclick="gunakanLokasiSaatIniUntukKantor()"><i class="ph ph-crosshair"></i>Gunakan Lokasi Saat Ini</button>
      </div>
    </form>
  `;
  el('formSettingAbsensi').addEventListener('submit', simpanSettingAbsensi);
}

function settingCheckbox(id, label, checked) {
  return `<label class="panel-noshadow p-4 flex items-center gap-3"><input id="${id}" type="checkbox" class="w-5 h-5" ${checked ? 'checked' : ''}><span class="font-extrabold">${escapeHtml(label)}</span></label>`;
}

async function gunakanLokasiSaatIniUntukKantor() {
  try {
    const lokasi = await ambilLokasiPengguna();
    el('absLat').value = lokasi.lat;
    el('absLng').value = lokasi.lng;
    toast('Lokasi Diambil', 'Latitude dan longitude berhasil diisi dari GPS perangkat.');
  } catch (e) {
    toast('Gagal Ambil Lokasi', e.message || String(e), 'error');
  }
}

function simpanSettingAbsensi(e) {
  e.preventDefault();
  DB.settingsAbsensi = {
    namaLokasi: el('absNamaLokasi').value.trim(),
    latitude: Number(el('absLat').value),
    longitude: Number(el('absLng').value),
    radiusMeter: Number(el('absRadius').value),
    jamMasuk: el('absJamMasuk').value,
    batasTelat: el('absBatasTelat').value,
    jamPulang: el('absJamPulang').value,
    wajibGps: el('absWajibGps').checked,
    izinkanLuarLokasi: el('absIzinkanLuar').checked,
    wajibCatatanLuarLokasi: el('absWajibCatatan').checked,
    aktifkanFullscreen: el('absFullscreen').checked,
    aktifkanInstallApp: el('absPwa').checked
  };
  toast('Pengaturan Absensi Disimpan', 'Setting contoh telah diperbarui.');
  renderAdminPengaturanAbsensi();
}

function renderAdminMonitoringLembur() {
  const tanggal = el('filterAdminLemburTanggal') ? el('filterAdminLemburTanggal').value : '';
  let rows = DB.lembur.slice().sort((a,b) => b.tanggal.localeCompare(a.tanggal));
  if (tanggal) rows = rows.filter(l => l.tanggal === tanggal);
  const totalMenit = rows.reduce((sum, l) => sum + Number(l.durasiFinalMenit || 0), 0);
  const pending = rows.filter(l => l.statusApproval === 'Menunggu Approval').length;
  const disetujui = rows.filter(l => l.statusApproval === 'Disetujui' || l.statusApproval === 'Otomatis Tercatat').length;
  el('adminMonitoringLembur').innerHTML = `
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
      <div>
        <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Monitoring Lembur</h1>
        <p class="text-slate-500 mt-1">Pantau lembur manual/otomatis dan lakukan approval.</p>
      </div>
      <div class="panel-noshadow p-2 flex gap-2">
        <input id="filterAdminLemburTanggal" type="date" value="${tanggal}" class="rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800">
        <button class="btn btn-navy" onclick="renderAdminMonitoringLembur()"><i class="ph ph-funnel"></i>Filter</button>
      </div>
    </div>
    <div class="grid md:grid-cols-4 gap-4 mb-6">
      ${uiKartuMetrik('Total Entri', rows.length, 'ph-list-bullets', 'blue')}
      ${uiKartuMetrik('Total Durasi', formatMenit(totalMenit), 'ph-clock', 'green')}
      ${uiKartuMetrik('Pending', pending, 'ph-hourglass', 'yellow')}
      ${uiKartuMetrik('Disetujui', disetujui, 'ph-check-circle', 'green')}
    </div>
    <div class="panel p-5">
      ${renderTabelMonitoringLembur(rows)}
    </div>
  `;
}

function renderTabelMonitoringLembur(rows) {
  if (!rows.length) return uiEmpty('ph-timer', 'Belum ada data lembur.');
  return `
    <div class="table-wrap rounded-2xl border dark:border-slate-800 overflow-hidden">
      <table class="data-table table-pro">
        <thead><tr><th>No</th><th>Nama</th><th>Tanggal</th><th>Jam</th><th>Durasi</th><th>Metode</th><th>Status</th><th>Dokumentasi</th><th>Aksi</th></tr></thead>
        <tbody>${rows.map((l, i) => `<tr>
          <td>${i + 1}</td>
          <td><b>${escapeHtml(l.nama)}</b></td>
          <td>${formatTanggal(l.tanggal)}</td>
          <td>${escapeHtml(l.jamMulaiLembur)} - ${escapeHtml(l.jamSelesaiLembur)}</td>
          <td>${formatMenit(l.durasiFinalMenit)}</td>
          <td>${escapeHtml(l.metode)}</td>
          <td><span class="badge ${l.statusApproval === 'Disetujui' ? 'badge-green' : l.statusApproval === 'Ditolak' ? 'badge-red' : 'badge-yellow'}">${escapeHtml(l.statusApproval)}</span></td>
          <td>${renderThumbs(l.fotoUrls || [], 3)}</td>
          <td><div class="flex gap-2">${l.statusApproval === 'Menunggu Approval' ? `<button class="btn btn-success py-2" onclick="approveLembur('${l.lemburId}')">Setujui</button><button class="btn btn-danger py-2" onclick="rejectLembur('${l.lemburId}')">Tolak</button>` : '-'}</div></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  `;
}

function approveLembur(id) {
  const l = DB.lembur.find(x => x.lemburId === id);
  if (!l) return;
  l.statusApproval = 'Disetujui';
  l.catatanAdmin = 'Disetujui admin.';
  l.updatedAt = new Date().toISOString();
  toast('Lembur Disetujui', `${l.nama} - ${formatMenit(l.durasiFinalMenit)}`);
  renderAdminMonitoringLembur();
}

function rejectLembur(id) {
  const l = DB.lembur.find(x => x.lemburId === id);
  if (!l) return;
  l.statusApproval = 'Ditolak';
  l.catatanAdmin = 'Ditolak admin.';
  l.updatedAt = new Date().toISOString();
  toast('Lembur Ditolak', l.nama, 'warning');
  renderAdminMonitoringLembur();
}

function renderAdminPengaturanLembur() {
  const s = DB.settingsLembur;
  el('adminPengaturanLembur').innerHTML = `
    <div class="mb-6">
      <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Pengaturan Lembur</h1>
      <p class="text-slate-500 mt-1">Atur metode, minimal durasi, pembulatan, maksimal lembur, dan approval.</p>
    </div>
    <form id="formSettingLembur" class="panel p-6 max-w-5xl space-y-5">
      <div class="grid md:grid-cols-2 gap-4">
        <div><label class="font-extrabold text-sm text-brand-navy dark:text-white">Metode Lembur</label><select id="setMetodeLembur" class="mt-2 w-full rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800"><option ${s.metodeLembur==='Otomatis'?'selected':''}>Otomatis</option><option ${s.metodeLembur==='Manual'?'selected':''}>Manual</option><option ${s.metodeLembur==='Keduanya'?'selected':''}>Keduanya</option></select></div>
        <div><label class="font-extrabold text-sm text-brand-navy dark:text-white">Mode Pembulatan</label><select id="setPembulatanMode" class="mt-2 w-full rounded-xl border p-3 bg-white dark:bg-slate-950 dark:border-slate-800"><option value="bawah" ${s.pembulatanMode==='bawah'?'selected':''}>Ke Bawah</option><option value="atas" ${s.pembulatanMode==='atas'?'selected':''}>Ke Atas</option><option value="terdekat" ${s.pembulatanMode==='terdekat'?'selected':''}>Terdekat</option></select></div>
        <div class="floating"><input id="setJamMulaiLembur" type="time" placeholder=" " value="${s.jamMulaiHitung}"><label>Jam Mulai Hitung</label></div>
        <div class="floating"><input id="setMinimalLembur" type="number" placeholder=" " value="${s.minimalMenit}"><label>Minimal Menit</label></div>
        <div class="floating"><input id="setPembulatanMenit" type="number" placeholder=" " value="${s.pembulatanMenit}"><label>Pembulatan Menit</label></div>
        <div class="floating"><input id="setMaksLembur" type="number" placeholder=" " value="${s.maksimalMenitPerHari}"><label>Maksimal Menit/Hari</label></div>
      </div>
      <div class="grid md:grid-cols-2 gap-4">
        ${settingCheckbox('setAktifLembur','Aktifkan Fitur Lembur',s.aktifkanLembur)}
        ${settingCheckbox('setApprovalLembur','Wajib Approval Admin',s.wajibApproval)}
        ${settingCheckbox('setAlasanLembur','Wajib Alasan Lembur',s.wajibAlasan)}
        ${settingCheckbox('setFotoLembur','Wajib Foto Dokumentasi Lembur',s.wajibFoto)}
      </div>
      <button class="btn btn-primary" type="submit"><i class="ph ph-floppy-disk"></i>Simpan Pengaturan Lembur</button>
    </form>
  `;
  el('formSettingLembur').addEventListener('submit', simpanSettingLembur);
}

function simpanSettingLembur(e) {
  e.preventDefault();
  DB.settingsLembur = {
    aktifkanLembur: el('setAktifLembur').checked,
    metodeLembur: el('setMetodeLembur').value,
    jamMulaiHitung: el('setJamMulaiLembur').value,
    minimalMenit: Number(el('setMinimalLembur').value),
    pembulatanMenit: Number(el('setPembulatanMenit').value),
    pembulatanMode: el('setPembulatanMode').value,
    maksimalMenitPerHari: Number(el('setMaksLembur').value),
    wajibApproval: el('setApprovalLembur').checked,
    wajibAlasan: el('setAlasanLembur').checked,
    wajibFoto: el('setFotoLembur').checked
  };
  toast('Pengaturan Lembur Disimpan', 'Setting contoh telah diperbarui.');
  renderAdminPengaturanLembur();
}

/**********************************************************************
 * OVERRIDE LAPORAN: Template siap isi + multi foto + thumbnail embed.
 **********************************************************************/
function renderFormLapor() {
  ensureEnhancementState();
  el('userLapor').innerHTML = `
    <div class="mb-6">
      <h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Lapor Kerja</h1>
      <p class="text-slate-500 mt-1">Gunakan template laporan, unggah 1–5 foto, dan dokumentasi akan tampil sebagai thumbnail embedded.</p>
    </div>
    <div class="grid lg:grid-cols-3 gap-6">
      <form id="formLapor" class="panel p-6 lg:col-span-2 space-y-5">
        <div class="grid md:grid-cols-3 gap-4">
          <div class="floating md:col-span-1"><input id="lapTanggal" type="date" placeholder=" " value="${todayISO()}" required><label>Tanggal</label></div>
          <div class="floating"><input id="lapJamMulai" type="time" placeholder=" " value="${DB.settings.jamMulaiDefault}" required oninput="validasiFormLaporRealtime()"><label>Jam Mulai</label></div>
          <div class="floating"><input id="lapJamSelesai" type="time" placeholder=" " value="${DB.settings.jamSelesaiDefault}" required oninput="validasiFormLaporRealtime()"><label>Jam Selesai</label></div>
        </div>
        <div>
          <label class="font-extrabold text-sm text-brand-navy dark:text-white">Template Laporan Cepat</label>
          <div class="flex flex-wrap gap-2 mt-2">
            ${DB.templateLaporan.map(t => `<button type="button" class="report-template-chip" onclick="pakaiTemplateLaporan('${t.id}')"><i class="ph ph-magic-wand"></i>${escapeHtml(t.nama)}</button>`).join('')}
          </div>
        </div>
        <div class="floating"><textarea id="lapUraian" placeholder=" " rows="10" required oninput="validasiFormLaporRealtime()"></textarea><label>Uraian Kegiatan</label></div>
        <div id="validasiLapor" class="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-600 dark:text-slate-300">Validasi realtime akan muncul di sini.</div>
        <div class="panel-noshadow p-4 bg-slate-50 dark:bg-slate-900">
          <label class="font-extrabold text-brand-navy dark:text-white flex items-center gap-2"><i class="ph ph-images"></i>Upload Foto Bukti <span class="text-red-500">*</span></label>
          <input id="lapFoto" type="file" accept="image/*" multiple class="mt-3 block w-full rounded-xl border bg-white dark:bg-slate-950 dark:border-slate-800 p-3" required onchange="previewMultiFotoLaporan()">
          <p class="text-xs text-slate-500 mt-2">Maksimal 5 foto. Di tabel akan ditampilkan 2–3 thumbnail kecil, sisanya menjadi galeri.</p>
          <div id="previewFotoWrap" class="thumb-grid mt-4"></div>
        </div>
        <div class="flex flex-col sm:flex-row gap-3 justify-end">
          <button type="button" class="btn btn-soft" onclick="resetFormLapor()"><i class="ph ph-arrow-counter-clockwise"></i>Reset</button>
          <button id="btnSubmitLapor" type="submit" class="btn btn-primary"><i class="ph ph-paper-plane-tilt"></i>Simpan Laporan</button>
        </div>
      </form>
      <div class="panel p-6 h-fit">
        <h2 class="heading text-xl font-black text-brand-navy dark:text-white">Format Laporan Profesional</h2>
        <ul class="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-6">
          <li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i><span>Template mengikuti pola kerja: media monitoring, dokumentasi, arsip, editing konten.</span></li>
          <li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i><span>Foto tertanam langsung sebagai thumbnail pada tabel.</span></li>
          <li class="flex gap-2"><i class="ph ph-check-circle text-green-600 mt-1"></i><span>Upload multi foto untuk mendukung dokumentasi kegiatan.</span></li>
        </ul>
      </div>
    </div>`;
  el('formLapor').addEventListener('submit', submitLaporan);
  validasiFormLaporRealtime();
}

function pakaiTemplateLaporan(id) {
  const t = DB.templateLaporan.find(x => x.id === id);
  if (!t) return;
  const input = el('lapUraian');
  input.value = input.value.trim() ? input.value + '\n\n' + t.isi : t.isi;
  validasiFormLaporRealtime();
  toast('Template Ditambahkan', t.nama);
}

function previewMultiFotoLaporan() {
  const input = el('lapFoto');
  const files = Array.from(input.files || []).slice(0, 5);
  el('previewFotoWrap').innerHTML = files.map((file, i) => {
    const url = URL.createObjectURL(file);
    return `<img class="thumb-img" src="${url}" alt="Preview ${i + 1}">`;
  }).join('');
}

async function submitLaporan(e) {
  e.preventDefault();
  if (!validasiFormLaporRealtime()) return;
  const input = el('lapFoto');
  if (!input.files || !input.files.length) return toast('Validasi', 'Minimal satu foto bukti wajib diunggah.', 'warning');
  tampilLoading('Mengompresi beberapa foto bukti...');
  const fotoUrls = await prosesMultiFotoInput('lapFoto');
  sembunyiLoading();
  const payload = {
    tanggal: el('lapTanggal').value,
    uraian: el('lapUraian').value.trim(),
    jamMulai: el('lapJamMulai').value,
    jamSelesai: el('lapJamSelesai').value,
    fotoUrls,
    foto: fotoUrls.length ? { nama: 'multi-foto.jpg', mimeType: 'image/jpeg', data: fotoUrls[0].split(',')[1] || '' } : null
  };
  const res = await panggilBackend('simpanLaporan', state.token, payload);
  const laporan = DB.laporan.find(l => l.laporanId === res.laporanId);
  if (laporan) {
    laporan.fotoUrls = fotoUrls.length ? fotoUrls : sampleFotoUrls(Date.now());
    laporan.fotoUrl = laporan.fotoUrls[0];
  }
  toast('Laporan Tersimpan', res.pesan || 'Laporan berhasil disimpan dengan dokumentasi embedded.');
  tampilModal('Laporan Berhasil Disimpan', `
    <p>${escapeHtml(res.pesan || 'Laporan berhasil disimpan.')}</p>
    <div class="mt-4">${renderThumbs(fotoUrls.length ? fotoUrls : sampleFotoUrls(Date.now()), 5)}</div>
  `);
  resetFormLapor();
}

function resetFormLapor() {
  el('formLapor').reset();
  el('lapTanggal').value = todayISO();
  el('lapJamMulai').value = DB.settings.jamMulaiDefault;
  el('lapJamSelesai').value = DB.settings.jamSelesaiDefault;
  el('previewFotoWrap').innerHTML = '';
  validasiFormLaporRealtime();
}

function renderItemRiwayat(l) {
  const bolehEdit = String(l.statusEdit).toUpperCase() === 'TRUE' || l.statusEdit === true;
  const fotos = normalisasiFotoLaporan(l);
  return `<div class="panel p-5">
    <div class="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <h3 class="heading text-lg font-black text-brand-navy dark:text-white">${formatTanggal(l.tanggal)}</h3>
          <span class="badge badge-blue"><i class="ph ph-clock"></i>${escapeHtml(l.jamMulai || '-')} - ${escapeHtml(l.jamSelesai || '-')}</span>
          <span class="badge ${bolehEdit?'badge-green':'badge-slate'}">Edit: ${bolehEdit?'Diizinkan':'Terkunci'}</span>
        </div>
        <p class="text-sm text-slate-600 dark:text-slate-300 leading-7 line-clamp-3">${escapeHtml(l.uraian || '')}</p>
        <div class="mt-3">${renderThumbs(fotos, 3)}</div>
      </div>
      <div class="flex flex-wrap gap-2 shrink-0">
        <button class="btn btn-soft" onclick='tampilDetailLaporan(${JSON.stringify(l).replace(/'/g,"&#39;")})'><i class="ph ph-eye"></i>Detail</button>
        ${bolehEdit ? `<button class="btn btn-warning" onclick='bukaEditLaporan(${JSON.stringify(l).replace(/'/g,"&#39;")})'><i class="ph ph-pencil"></i>Edit</button>` : ''}
        <button class="btn btn-primary" onclick="unduhLaporanHarian('${escapeHtml(l.laporanId)}')"><i class="ph ph-file-pdf"></i>PDF Harian</button>
      </div>
    </div>
  </div>`;
}

function tampilDetailLaporan(l) {
  const fotos = normalisasiFotoLaporan(l);
  tampilModal('Detail Laporan', `
    <div class="space-y-4">
      <div class="grid sm:grid-cols-2 gap-3">
        <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Tanggal</p><p class="font-extrabold">${formatTanggal(l.tanggal)}</p></div>
        <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Jam Kerja</p><p class="font-extrabold">${escapeHtml(l.jamMulai || '-')} - ${escapeHtml(l.jamSelesai || '-')}</p></div>
      </div>
      <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500">Uraian Kegiatan</p><p class="mt-2 whitespace-pre-wrap">${escapeHtml(l.uraian || '')}</p></div>
      <div class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4"><p class="text-xs text-slate-500 mb-3">Dokumentasi Embedded</p>${renderThumbs(fotos, 5)}</div>
    </div>`);
}

/**********************************************************************
 * PWA DYNAMIC MANIFEST + INSTALL PROMPT
 **********************************************************************/
let notesDeferredPrompt = null;

function registerDynamicManifest() {
  const manifest = {
    name: 'NOTES - Absensi dan Laporan OJK DIY',
    short_name: 'NOTES',
    start_url: './',
    display: 'standalone',
    background_color: '#0A192F',
    theme_color: '#0A192F',
    icons: [
      { src: NOTES_STATIC_LOGO, sizes: '192x192', type: 'image/png' },
      { src: NOTES_STATIC_LOGO, sizes: '512x512', type: 'image/png' }
    ]
  };
  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  let link = document.querySelector('link[rel="manifest"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'manifest';
    document.head.appendChild(link);
  }
  link.href = url;
}

function registerInlineServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const swCode = `
    const CACHE = 'notes-dynamic-v2';
    self.addEventListener('install', event => {
      event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(['./'])));
      self.skipWaiting();
    });
    self.addEventListener('activate', event => {
      event.waitUntil(self.clients.claim());
    });
    self.addEventListener('fetch', event => {
      event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).catch(() => cached)));
    });
  `;
  try {
    const blob = new Blob([swCode], { type: 'text/javascript' });
    const swUrl = URL.createObjectURL(blob);
    navigator.serviceWorker.register(swUrl).catch(() => {});
  } catch(e) {}
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  notesDeferredPrompt = e;
  maybeShowPWABanner();
});

function maybeShowPWABanner(force = false) {
  if (!DB.settingsAbsensi.aktifkanInstallApp && !force) return;
  if (localStorage.getItem('notes_pwa_dismissed') === 'true' && !force) return;
  const banner = el('pwaBanner');
  if (banner) banner.classList.add('show');
}

function tutupPWABanner(remember) {
  const banner = el('pwaBanner');
  if (banner) banner.classList.remove('show');
  if (remember) localStorage.setItem('notes_pwa_dismissed', 'true');
}

async function pasangPWA() {
  if (notesDeferredPrompt) {
    notesDeferredPrompt.prompt();
    await notesDeferredPrompt.userChoice.catch(() => null);
    notesDeferredPrompt = null;
    tutupPWABanner(false);
  } else {
    tampilModal('Pasang NOTES sebagai Aplikasi', `
      <p>Jika tombol install belum muncul otomatis, gunakan menu browser:</p>
      <ul class="list-disc pl-5 mt-2">
        <li>Chrome/Edge Android: <b>Tambahkan ke layar utama</b></li>
        <li>iPhone Safari: <b>Share → Add to Home Screen</b></li>
        <li>Desktop Chrome/Edge: ikon install di address bar</li>
      </ul>
    `);
  }
}

registerDynamicManifest();
registerInlineServiceWorker();

/**********************************************************************
 * END OF ENHANCEMENT PACK
 **********************************************************************/

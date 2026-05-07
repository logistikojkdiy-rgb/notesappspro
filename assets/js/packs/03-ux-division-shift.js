/* notesUXDivisionPackScript */
(function(){
  const UX_VERSION='v3-mobile-division-shift';
  const DIVISI_DEFAULT=[
    {divisiId:'DIV-PENGAWASAN',kode:'PENG',nama:'Pengawasan',deskripsi:'Divisi pengawasan dan monitoring kegiatan.',kepalaDivisi:'',lokasiId:'default',menggunakanShift:false,shiftIds:[],templateIds:['TPL-MEDIA-MONITORING','TPL-DOKUMENTASI-EVENT'],metodeAbsensi:['GPS','FACE','QR_AMAN'],aktif:true,createdAt:new Date().toISOString()},
    {divisiId:'DIV-PELAYANAN',kode:'PLY',nama:'Pelayanan',deskripsi:'Divisi pelayanan, front office, dan dukungan kegiatan.',kepalaDivisi:'',lokasiId:'default',menggunakanShift:true,shiftIds:['SHIFT-PAGI','SHIFT-SIANG'],templateIds:['TPL-DOKUMENTASI-EVENT'],metodeAbsensi:['GPS','QR_AMAN'],aktif:true,createdAt:new Date().toISOString()},
    {divisiId:'DIV-ARSIP',kode:'ARS',nama:'Kearsipan',deskripsi:'Divisi pembenahan, entry, labeling, dan validasi arsip.',kepalaDivisi:'',lokasiId:'default',menggunakanShift:false,shiftIds:[],templateIds:['TPL-ARSIP'],metodeAbsensi:['GPS','FACE'],aktif:true,createdAt:new Date().toISOString()}
  ];
  const SHIFT_DEFAULT=[
    {shiftId:'SHIFT-PAGI',nama:'Shift Pagi',kode:'PAGI',jamMasuk:'07:30',batasTelat:'08:00',jamPulang:'15:30',toleransiPulang:15,aktif:true},
    {shiftId:'SHIFT-SIANG',nama:'Shift Siang',kode:'SIANG',jamMasuk:'12:00',batasTelat:'12:15',jamPulang:'20:00',toleransiPulang:15,aktif:true},
    {shiftId:'SHIFT-MALAM',nama:'Shift Malam',kode:'MLM',jamMasuk:'20:00',batasTelat:'20:15',jamPulang:'05:00',toleransiPulang:15,aktif:true}
  ];
  function initStore(){
    if(!DB.divisi) DB.divisi=JSON.parse(JSON.stringify(DIVISI_DEFAULT));
    if(!DB.shift) DB.shift=JSON.parse(JSON.stringify(SHIFT_DEFAULT));
    if(!DB.userDivisi){
      DB.userDivisi={};
      DB.users.filter(u=>u.role==='user').forEach((u,i)=>{DB.userDivisi[u.userId]=DB.divisi[i%DB.divisi.length].divisiId;});
    }
    if(!DB.qrTokens) DB.qrTokens=[];
    if(!DB.faceLogs) DB.faceLogs=[];
  }
  initStore();
  function getDivisiUser(userId){return DB.divisi.find(d=>d.divisiId===DB.userDivisi[userId])||DB.divisi[0];}
  function getShiftUser(userId){
    const d=getDivisiUser(userId);
    if(!d || !d.menggunakanShift || !d.shiftIds.length) return null;
    return DB.shift.find(s=>s.shiftId===d.shiftIds[0])||null;
  }
  function applyShiftToAbsensiSettings(){
    if(!state.user || state.role!=='user') return;
    const shift=getShiftUser(state.user.userId);
    if(shift){
      DB.settingsAbsensi.jamMasuk=shift.jamMasuk;
      DB.settingsAbsensi.batasTelat=shift.batasTelat;
      DB.settingsAbsensi.jamPulang=shift.jamPulang;
    }
  }
  function simplifyMobileDock(){
    const userNav=document.querySelector('#userDashboard>nav');
    if(userNav){
      userNav.innerHTML=`
        <button data-mobile-user="userHome" class="mobile-link active" onclick="navigasiUser('userHome')"><i class="ph ph-house text-xl"></i><span>Home</span></button>
        <button data-mobile-user="userAbsensi" class="mobile-link" onclick="navigasiUser('userAbsensi')"><i class="ph ph-fingerprint text-xl"></i><span>Absen</span></button>
        <button data-mobile-user="userLapor" class="mobile-link" onclick="navigasiUser('userLapor')"><i class="ph ph-note-pencil text-xl"></i><span>Lapor</span></button>
        <button data-mobile-user="userMenuApps" class="mobile-link" onclick="navigasiUser('userMenuApps')"><i class="ph ph-squares-four text-xl"></i><span>Menu</span></button>`;
    }
    const adminNav=document.querySelector('#adminDashboard>nav');
    if(adminNav){
      adminNav.innerHTML=`
        <button data-mobile-admin="adminHome" class="mobile-link active" onclick="navigasiAdmin('adminHome')"><i class="ph ph-gauge text-xl"></i><span>Home</span></button>
        <button data-mobile-admin="adminMonitoringAbsensi" class="mobile-link" onclick="navigasiAdmin('adminMonitoringAbsensi')"><i class="ph ph-map-pin-line text-xl"></i><span>Absen</span></button>
        <button data-mobile-admin="adminDivisi" class="mobile-link" onclick="navigasiAdmin('adminDivisi')"><i class="ph ph-buildings text-xl"></i><span>Divisi</span></button>
        <button data-mobile-admin="adminMenuApps" class="mobile-link" onclick="navigasiAdmin('adminMenuApps')"><i class="ph ph-squares-four text-xl"></i><span>Menu</span></button>`;
    }
  }
  function ensureExtraSubviews(){
    const userMain=document.querySelector('#userDashboard main');
    if(userMain && !el('userMenuApps')) userMain.insertAdjacentHTML('beforeend','<div id="userMenuApps" class="subview"></div>');
    const adminMain=document.querySelector('#adminDashboard main');
    ['adminMenuApps','adminDivisi','adminShift','adminWizardDivisi'].forEach(id=>{if(adminMain && !el(id)) adminMain.insertAdjacentHTML('beforeend',`<div id="${id}" class="subview"></div>`);});
  }
  function appCard(title,icon,color,onclick){return `<button class="app-link-card" onclick="${onclick}"><span class="app-link-icon" style="background:${color}"><i class="ph ${icon}"></i></span><span class="app-link-title">${title}</span></button>`;}
  function renderUserLauncher(){
    const divisi=state.user?getDivisiUser(state.user.userId):null;
    return `<div class="panel p-5 mb-6">
      <div class="flex items-center justify-between gap-3 mb-4"><div><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Menu Cepat</h2><p class="text-xs text-slate-500">Tampilan seperti shortcut app, menyesuaikan layar perangkat.</p></div>${divisi?`<span class="badge badge-blue"><i class="ph ph-buildings"></i>${escapeHtml(divisi.nama)}</span>`:''}</div>
      <div class="app-launcher-grid">
        ${appCard('Absensi','ph-fingerprint','#0071BD',"navigasiUser('userAbsensi')")}
        ${appCard('Scan Wajah','ph-face-scan','#16a34a','bukaAbsensiFaceScan()')}
        ${appCard('Scan QR Aman','ph-qr-code','#7c3aed','bukaAbsensiQRScan()')}
        ${appCard('Lapor Kerja','ph-note-pencil','#f59e0b',"navigasiUser('userLapor')")}
        ${appCard('Lembur','ph-timer','#ef4444',"navigasiUser('userLembur')")}
        ${appCard('Riwayat','ph-clock-counter-clockwise','#0f766e',"navigasiUser('userRiwayat')")}
        ${appCard('Izin/Sakit','ph-first-aid-kit','#db2777',"navigasiUser('userIzin')")}
        ${appCard('Profil','ph-user-circle','#334155',"navigasiUser('userProfil')")}
      </div>
    </div>`;
  }
  function renderAdminLauncher(){
    return `<div class="panel p-5 mb-6"><div class="flex items-center justify-between gap-3 mb-4"><div><h2 class="heading text-xl font-black text-brand-navy dark:text-white">Panel Cepat Admin</h2><p class="text-xs text-slate-500">Shortcut bergaya aplikasi untuk akses cepat fitur utama.</p></div></div><div class="app-launcher-grid">
      ${appCard('Divisi','ph-buildings','#0071BD',"navigasiAdmin('adminDivisi')")}
      ${appCard('Wizard Divisi','ph-magic-wand','#16a34a',"navigasiAdmin('adminWizardDivisi')")}
      ${appCard('Shift','ph-calendar-clock','#7c3aed',"navigasiAdmin('adminShift')")}
      ${appCard('Absensi','ph-map-pin-line','#f59e0b',"navigasiAdmin('adminMonitoringAbsensi')")}
      ${appCard('Lembur','ph-timer','#ef4444',"navigasiAdmin('adminMonitoringLembur')")}
      ${appCard('Tim','ph-users-three','#0f766e',"navigasiAdmin('adminKelola')")}
      ${appCard('Laporan','ph-file-arrow-down','#db2777',"navigasiAdmin('adminLaporan')")}
      ${appCard('Pengaturan','ph-gear-six','#334155',"navigasiAdmin('adminPengaturan')")}
    </div></div>`;
  }
  const oldMuatUserHome=window.muatUserHome;
  window.muatUserHome=async function(){
    applyShiftToAbsensiSettings();
    await oldMuatUserHome.apply(this,arguments);
    const target=el('userHome');
    if(target && !target.querySelector('.app-launcher-grid')) target.insertAdjacentHTML('afterbegin', renderUserLauncher());
  };
  const oldMuatAdminHome=window.muatAdminHome;
  window.muatAdminHome=async function(){
    await oldMuatAdminHome.apply(this,arguments);
    const target=el('adminHome');
    if(target && !target.querySelector('.app-launcher-grid')) target.insertAdjacentHTML('afterbegin', renderAdminLauncher());
  };
  const oldNavigasiUser=window.navigasiUser;
  window.navigasiUser=function(id){
    ensureExtraSubviews();simplifyMobileDock();
    if(id==='userMenuApps'){
      gantiSubview('#userDashboard','userMenuApps');
      document.querySelectorAll('[data-mobile-user]').forEach(b=>b.classList.toggle('active',b.dataset.mobileUser===id));
      el('userMenuApps').innerHTML=`<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Semua Menu</h1><p class="text-slate-500 mt-1">Pilih fitur seperti shortcut aplikasi.</p></div>${renderUserLauncher()}${renderUserDivisionInfo()}`;
      return;
    }
    oldNavigasiUser(id);
  };
  const oldNavigasiAdmin=window.navigasiAdmin;
  window.navigasiAdmin=function(id){
    ensureExtraSubviews();simplifyMobileDock();
    if(id==='adminMenuApps'){
      gantiSubview('#adminDashboard','adminMenuApps');
      document.querySelectorAll('[data-mobile-admin]').forEach(b=>b.classList.toggle('active',b.dataset.mobileAdmin===id));
      el('adminMenuApps').innerHTML=`<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Semua Menu Admin</h1><p class="text-slate-500 mt-1">Shortcut seluruh fitur operasional.</p></div>${renderAdminLauncher()}`;
      return;
    }
    if(id==='adminDivisi'){gantiSubview('#adminDashboard','adminDivisi');renderAdminDivisi();return;}
    if(id==='adminShift'){gantiSubview('#adminDashboard','adminShift');renderAdminShift();return;}
    if(id==='adminWizardDivisi'){gantiSubview('#adminDashboard','adminWizardDivisi');renderWizardDivisi();return;}
    oldNavigasiAdmin(id);
  };
  const oldMulaiUser=window.mulaiUser;
  window.mulaiUser=function(){oldMulaiUser.apply(this,arguments);setTimeout(()=>{ensureExtraSubviews();simplifyMobileDock();applyShiftToAbsensiSettings();},80);};
  const oldMulaiAdmin=window.mulaiAdmin;
  window.mulaiAdmin=function(){oldMulaiAdmin.apply(this,arguments);setTimeout(()=>{ensureExtraSubviews();simplifyMobileDock();ensureAdminDivisiSidebar();},80);};
  function renderUserDivisionInfo(){
    const d=getDivisiUser(state.user.userId);const shift=getShiftUser(state.user.userId);
    return `<div class="panel p-5"><h2 class="heading text-xl font-black text-brand-navy dark:text-white mb-3">Divisi Anda</h2><div class="division-card"><div class="flex items-start justify-between gap-3"><div><h3 class="heading text-lg font-black text-brand-navy dark:text-white">${escapeHtml(d.nama)}</h3><p class="text-sm text-slate-500 mt-1">${escapeHtml(d.deskripsi||'-')}</p></div><span class="badge ${d.menggunakanShift?'badge-yellow':'badge-green'}">${d.menggunakanShift?'Shift':'Reguler'}</span></div>${shift?`<div class="mt-4 flex flex-wrap gap-2"><span class="shift-chip"><i class="ph ph-clock"></i>${escapeHtml(shift.nama)}</span><span class="shift-chip">${shift.jamMasuk} - ${shift.jamPulang}</span><span class="shift-chip">Telat: ${shift.batasTelat}</span></div>`:''}</div></div>`;
  }
  function ensureAdminDivisiSidebar(){
    const adminNav=document.querySelector('#adminDashboard aside nav');
    if(adminNav && !document.querySelector('[data-nav-admin="adminDivisi"]')){
      const pengaturan=document.querySelector('[data-nav-admin="adminPengaturan"]');
      (pengaturan||adminNav.lastElementChild).insertAdjacentHTML('beforebegin',`
        <button data-nav-admin="adminDivisi" class="sidebar-link" onclick="navigasiAdmin('adminDivisi')"><i class="ph ph-buildings text-xl"></i>Divisi Kerja</button>
        <button data-nav-admin="adminWizardDivisi" class="sidebar-link" onclick="navigasiAdmin('adminWizardDivisi')"><i class="ph ph-magic-wand text-xl"></i>Wizard Divisi</button>
        <button data-nav-admin="adminShift" class="sidebar-link" onclick="navigasiAdmin('adminShift')"><i class="ph ph-calendar-clock text-xl"></i>Pengaturan Shift</button>`);
    }
  }
  function renderAdminDivisi(){
    el('adminDivisi').innerHTML=`<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6"><div><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Divisi Kerja</h1><p class="text-slate-500 mt-1">Admin mendaftarkan divisi dengan data lengkap dan benar agar fitur dapat menyesuaikan kebutuhan semua divisi.</p></div><button class="btn btn-primary" onclick="navigasiAdmin('adminWizardDivisi')"><i class="ph ph-plus-circle"></i>Tambah via Wizard</button></div><div class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">${DB.divisi.map(renderDivisiCard).join('')}</div>`;
  }
  function renderDivisiCard(d){
    const shifts=(d.shiftIds||[]).map(id=>DB.shift.find(s=>s.shiftId===id)).filter(Boolean);
    return `<div class="division-card"><div class="flex items-start justify-between gap-3"><div><p class="text-xs text-slate-500">${escapeHtml(d.kode)}</p><h3 class="heading text-xl font-black text-brand-navy dark:text-white">${escapeHtml(d.nama)}</h3></div><span class="badge ${d.aktif?'badge-green':'badge-red'}">${d.aktif?'Aktif':'Nonaktif'}</span></div><p class="text-sm text-slate-600 dark:text-slate-300 mt-3">${escapeHtml(d.deskripsi||'-')}</p><div class="mt-4 flex flex-wrap gap-2"><span class="shift-chip"><i class="ph ph-fingerprint"></i>${(d.metodeAbsensi||[]).join(', ')}</span><span class="shift-chip"><i class="ph ph-clock"></i>${d.menggunakanShift?'Shift':'Reguler'}</span></div>${shifts.length?`<div class="mt-3 flex flex-wrap gap-2">${shifts.map(s=>`<span class="shift-chip">${escapeHtml(s.nama)} ${s.jamMasuk}-${s.jamPulang}</span>`).join('')}</div>`:''}<div class="mt-4 flex gap-2"><button class="btn btn-soft py-2" onclick="editDivisi('${d.divisiId}')"><i class="ph ph-pencil"></i>Edit</button><button class="btn btn-soft py-2" onclick="lihatDivisi('${d.divisiId}')"><i class="ph ph-eye"></i>Detail</button></div></div>`;
  }
  function renderAdminShift(){
    el('adminShift').innerHTML=`<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6"><div><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Pengaturan Shift</h1><p class="text-slate-500 mt-1">Buat pola shift dan hubungkan ke divisi yang menggunakan sistem shift.</p></div><button class="btn btn-primary" onclick="modalTambahShift()"><i class="ph ph-plus"></i>Tambah Shift</button></div><div class="panel overflow-hidden"><div class="table-wrap"><table class="data-table table-pro"><thead><tr><th>Kode</th><th>Nama Shift</th><th>Jam Masuk</th><th>Batas Telat</th><th>Jam Pulang</th><th>Toleransi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${DB.shift.map(s=>`<tr><td><b>${escapeHtml(s.kode)}</b></td><td>${escapeHtml(s.nama)}</td><td>${s.jamMasuk}</td><td>${s.batasTelat}</td><td>${s.jamPulang}</td><td>${s.toleransiPulang} menit</td><td><span class="badge ${s.aktif?'badge-green':'badge-red'}">${s.aktif?'Aktif':'Nonaktif'}</span></td><td><button class="btn btn-soft py-2" onclick="editShift('${s.shiftId}')">Edit</button></td></tr>`).join('')}</tbody></table></div></div>`;
  }
  window.modalTambahShift=function(){editShift('');};
  window.editShift=function(id){
    const s=DB.shift.find(x=>x.shiftId===id)||{shiftId:'',kode:'',nama:'',jamMasuk:'07:30',batasTelat:'08:00',jamPulang:'16:30',toleransiPulang:15,aktif:true};
    tampilModal(id?'Edit Shift':'Tambah Shift',`<form id="formShift" class="space-y-4"><div class="grid md:grid-cols-2 gap-4"><div class="floating"><input id="shiftKode" placeholder=" " value="${escapeHtml(s.kode)}"><label>Kode Shift</label></div><div class="floating"><input id="shiftNama" placeholder=" " value="${escapeHtml(s.nama)}"><label>Nama Shift</label></div><div class="floating"><input id="shiftMasuk" type="time" placeholder=" " value="${s.jamMasuk}"><label>Jam Masuk</label></div><div class="floating"><input id="shiftTelat" type="time" placeholder=" " value="${s.batasTelat}"><label>Batas Telat</label></div><div class="floating"><input id="shiftPulang" type="time" placeholder=" " value="${s.jamPulang}"><label>Jam Pulang</label></div><div class="floating"><input id="shiftToleransi" type="number" placeholder=" " value="${s.toleransiPulang}"><label>Toleransi Pulang (menit)</label></div></div><label class="panel-noshadow p-4 flex gap-3 items-center"><input id="shiftAktif" type="checkbox" class="w-5 h-5" ${s.aktif?'checked':''}><span class="font-extrabold">Shift Aktif</span></label></form>`,{footer:`<button class="btn btn-soft" onclick="tutupModal()">Batal</button><button class="btn btn-primary" onclick="simpanShift('${id}')"><i class="ph ph-floppy-disk"></i>Simpan</button>`});
  };
  window.simpanShift=function(id){
    const data={shiftId:id||buatId('SHIFT'),kode:el('shiftKode').value.trim().toUpperCase(),nama:el('shiftNama').value.trim(),jamMasuk:el('shiftMasuk').value,batasTelat:el('shiftTelat').value,jamPulang:el('shiftPulang').value,toleransiPulang:Number(el('shiftToleransi').value||15),aktif:el('shiftAktif').checked};
    if(!data.kode||!data.nama) return toast('Validasi','Kode dan nama shift wajib diisi.','warning');
    const idx=DB.shift.findIndex(x=>x.shiftId===id);
    if(idx>=0) DB.shift[idx]=data; else DB.shift.push(data);
    tutupModal();toast('Shift Disimpan','Data shift berhasil diperbarui.');renderAdminShift();
  };
  function renderWizardDivisi(){
    el('adminWizardDivisi').innerHTML=`<div class="mb-6"><h1 class="heading text-3xl lg:text-4xl font-black text-brand-navy dark:text-white">Wizard Divisi</h1><p class="text-slate-500 mt-1">Panduan bertahap untuk membuat data divisi yang lengkap dan benar.</p></div><div class="panel p-6"><div class="flex flex-wrap gap-2 mb-6"><span id="wizPill1" class="step-pill active">1 Data Dasar</span><span id="wizPill2" class="step-pill">2 Absensi</span><span id="wizPill3" class="step-pill">3 Shift</span><span id="wizPill4" class="step-pill">4 Review</span></div><form id="formWizardDivisi"><div id="wizStep1" class="wizard-step active"><div class="grid md:grid-cols-2 gap-4"><div class="floating"><input id="wizKode" placeholder=" "><label>Kode Divisi</label></div><div class="floating"><input id="wizNama" placeholder=" "><label>Nama Divisi</label></div><div class="floating md:col-span-2"><textarea id="wizDesc" placeholder=" " rows="5"></textarea><label>Deskripsi dan Ruang Lingkup</label></div><div class="floating"><input id="wizKepala" placeholder=" "><label>Penanggung Jawab/Kepala Divisi</label></div><div class="floating"><input id="wizLokasi" placeholder=" " value="${escapeHtml(DB.settingsAbsensi.namaLokasi)}"><label>Lokasi Utama</label></div></div></div><div id="wizStep2" class="wizard-step"><div class="grid md:grid-cols-2 gap-4">${wizardCheckbox('wizGps','GPS Lokasi',true)}${wizardCheckbox('wizFace','Scan Wajah / Selfie Check',false)}${wizardCheckbox('wizQr','QR Aman Rekan/Tim',false)}${wizardCheckbox('wizFullscreen','Wajib Fullscreen Saat Absensi',DB.settingsAbsensi.aktifkanFullscreen)}</div><div class="mt-4 rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900 p-4 text-sm text-yellow-800 dark:text-yellow-200"><b>Catatan keamanan:</b> QR dari rekan tidak boleh menjadi validasi tunggal. Sistem tetap memeriksa divisi, token aktif, kedaluwarsa, dan dapat dikombinasikan dengan GPS/face check.</div></div><div id="wizStep3" class="wizard-step"><label class="panel-noshadow p-4 flex gap-3 items-center mb-4"><input id="wizUseShift" type="checkbox" class="w-5 h-5" onchange="toggleWizardShift()"><span class="font-extrabold">Divisi ini menggunakan shift</span></label><div id="wizShiftList" class="grid md:grid-cols-2 gap-3 opacity-50 pointer-events-none">${DB.shift.map(s=>wizardCheckbox('wizShift_'+s.shiftId,`${s.nama} (${s.jamMasuk}-${s.jamPulang})`,false)).join('')}</div></div><div id="wizStep4" class="wizard-step"><div id="wizReview" class="rounded-2xl bg-slate-50 dark:bg-slate-900 p-5 text-sm leading-7"></div></div><div class="flex justify-between mt-6"><button type="button" class="btn btn-soft" onclick="wizardDivisiPrev()">Kembali</button><div class="flex gap-2"><button type="button" class="btn btn-navy" onclick="wizardDivisiNext()">Lanjut</button><button type="button" class="btn btn-primary" onclick="simpanWizardDivisi()"><i class="ph ph-floppy-disk"></i>Simpan Divisi</button></div></div></form></div>`;
    window.__wizStep=1;
  }
  function wizardCheckbox(id,label,checked){return `<label class="panel-noshadow p-4 flex gap-3 items-center"><input id="${id}" type="checkbox" class="w-5 h-5" ${checked?'checked':''}><span class="font-extrabold">${escapeHtml(label)}</span></label>`;}
  window.toggleWizardShift=function(){const on=el('wizUseShift').checked;const box=el('wizShiftList');box.classList.toggle('opacity-50',!on);box.classList.toggle('pointer-events-none',!on);};
  function setWizardStep(n){window.__wizStep=Math.max(1,Math.min(4,n));[1,2,3,4].forEach(i=>{el('wizStep'+i).classList.toggle('active',i===window.__wizStep);el('wizPill'+i).classList.toggle('active',i===window.__wizStep);});if(window.__wizStep===4) updateWizardReview();}
  window.wizardDivisiNext=function(){setWizardStep((window.__wizStep||1)+1);};
  window.wizardDivisiPrev=function(){setWizardStep((window.__wizStep||1)-1);};
  function updateWizardReview(){
    const metode=[]; if(el('wizGps').checked) metode.push('GPS'); if(el('wizFace').checked) metode.push('FACE'); if(el('wizQr').checked) metode.push('QR_AMAN');
    const shiftIds=DB.shift.filter(s=>el('wizShift_'+s.shiftId)?.checked).map(s=>s.shiftId);
    el('wizReview').innerHTML=`<b>Kode:</b> ${escapeHtml(el('wizKode').value)}<br><b>Nama:</b> ${escapeHtml(el('wizNama').value)}<br><b>Penanggung Jawab:</b> ${escapeHtml(el('wizKepala').value||'-')}<br><b>Metode Absensi:</b> ${metode.join(', ')}<br><b>Menggunakan Shift:</b> ${el('wizUseShift').checked?'Ya':'Tidak'}<br><b>Shift:</b> ${shiftIds.map(id=>DB.shift.find(s=>s.shiftId===id)?.nama).filter(Boolean).join(', ')||'-'}<br><br><span class="text-slate-500">Pastikan data sudah benar sebelum disimpan.</span>`;
  }
  window.simpanWizardDivisi=function(){
    const kode=el('wizKode').value.trim().toUpperCase(); const nama=el('wizNama').value.trim();
    if(!kode||!nama) return toast('Validasi','Kode dan nama divisi wajib diisi.','warning');
    const metode=[]; if(el('wizGps').checked) metode.push('GPS'); if(el('wizFace').checked) metode.push('FACE'); if(el('wizQr').checked) metode.push('QR_AMAN');
    const shiftIds=DB.shift.filter(s=>el('wizShift_'+s.shiftId)?.checked).map(s=>s.shiftId);
    DB.divisi.push({divisiId:buatId('DIV'),kode,nama,deskripsi:el('wizDesc').value.trim(),kepalaDivisi:el('wizKepala').value.trim(),lokasiId:el('wizLokasi').value.trim(),menggunakanShift:el('wizUseShift').checked,shiftIds,templateIds:[],metodeAbsensi:metode.length?metode:['GPS'],aktif:true,createdAt:new Date().toISOString()});
    toast('Divisi Disimpan','Data divisi baru berhasil ditambahkan.');navigasiAdmin('adminDivisi');
  };
  window.lihatDivisi=function(id){const d=DB.divisi.find(x=>x.divisiId===id);if(!d)return;tampilModal('Detail Divisi',`<div class="space-y-4"><div class="division-card"><h3 class="heading text-xl font-black text-brand-navy dark:text-white">${escapeHtml(d.nama)}</h3><p class="text-slate-500 mt-2">${escapeHtml(d.deskripsi||'-')}</p><div class="mt-4 flex flex-wrap gap-2"><span class="shift-chip">Kode: ${escapeHtml(d.kode)}</span><span class="shift-chip">Metode: ${(d.metodeAbsensi||[]).join(', ')}</span><span class="shift-chip">${d.menggunakanShift?'Menggunakan Shift':'Reguler'}</span></div></div></div>`);};
  window.editDivisi=function(id){toast('Edit Divisi','Untuk keamanan data, gunakan Wizard Divisi lalu nonaktifkan data lama jika struktur berubah.','warning');};
  window.bukaAbsensiFaceScan=function(){
    tampilModal('Scan Wajah / Selfie Check',`<div class="space-y-4"><div class="rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm text-blue-800 dark:text-blue-200"><b>Mode aman:</b> demo ini tidak menyimpan template biometrik. Produksi sebaiknya memakai persetujuan pengguna, liveness check, dan penyimpanan terenkripsi.</div><video id="faceVideo" class="face-preview" autoplay playsinline muted></video><canvas id="faceCanvas" class="hidden"></canvas><div class="flex flex-wrap gap-2"><button class="btn btn-primary" onclick="mulaiKameraFace()"><i class="ph ph-camera"></i>Aktifkan Kamera</button><button class="btn btn-success" onclick="ambilFaceCheck()"><i class="ph ph-face-scan"></i>Ambil Selfie & Validasi</button></div></div>`);
  };
  window.mulaiKameraFace=async function(){try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});el('faceVideo').srcObject=stream;}catch(e){toast('Kamera Gagal',e.message||String(e),'error');}};
  window.ambilFaceCheck=function(){const v=el('faceVideo');if(!v||!v.srcObject)return toast('Kamera Belum Aktif','Aktifkan kamera terlebih dahulu.','warning');const c=el('faceCanvas');c.width=v.videoWidth||640;c.height=v.videoHeight||480;c.getContext('2d').drawImage(v,0,0,c.width,c.height);DB.faceLogs.push({id:buatId('FACE'),userId:state.user.userId,nama:state.user.nama,tanggal:todayISO(),waktu:new Date().toISOString(),status:'Selfie captured demo'});toast('Face Check Berhasil','Selfie check contoh tercatat. Silakan lanjut absen masuk.');tutupModal();};
  window.bukaAbsensiQRScan=function(){
    const peerTokens=DB.qrTokens.filter(t=>t.expiredAt>Date.now());
    tampilModal('Scan QR Aman Rekan/Tim',`<div class="space-y-4"><div class="rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900 p-4 text-sm text-yellow-800 dark:text-yellow-200"><b>Anti fraud:</b> QR rekan hanya token pendamping yang kedaluwarsa cepat. User tetap harus validasi lokasi/aturan divisi.</div><div class="grid md:grid-cols-2 gap-4"><div class="scan-option-card"><h3 class="heading font-black">Buat QR Pendamping</h3><p class="text-sm text-slate-500 mt-1">Untuk user yang sudah absen masuk. Token berlaku 60 detik.</p><button class="btn btn-primary mt-4" onclick="buatQRPendamping()"><i class="ph ph-qr-code"></i>Buat Token</button></div><div class="scan-option-card"><h3 class="heading font-black">Validasi Token</h3><p class="text-sm text-slate-500 mt-1">Masukkan token dari layar rekan/tim.</p><input id="qrTokenInput" class="mt-4 w-full rounded-xl border p-3 dark:bg-slate-950 dark:border-slate-800" placeholder="TOKEN"><button class="btn btn-success mt-3" onclick="validasiQRPendamping()"><i class="ph ph-check-circle"></i>Validasi</button></div></div><div id="qrTokenOutput"></div></div>`);
  };
  window.buatQRPendamping=function(){
    if(!userSudahAbsenMasuk()) return toast('Belum Absen','QR pendamping hanya bisa dibuat oleh user yang sudah absen masuk.','warning');
    const divisi=getDivisiUser(state.user.userId);const token=Math.random().toString(36).slice(2,8).toUpperCase();
    DB.qrTokens.push({token,userId:state.user.userId,nama:state.user.nama,divisiId:divisi.divisiId,createdAt:Date.now(),expiredAt:Date.now()+60000,used:false});
    el('qrTokenOutput').innerHTML=`<div class="mt-5 qr-token-box">${token}</div><div class="fake-barcode mt-3"></div><p class="text-xs text-slate-500 mt-2">Token berlaku 60 detik dan hanya untuk divisi: ${escapeHtml(divisi.nama)}.</p>`;
  };
  window.validasiQRPendamping=function(){
    const token=(el('qrTokenInput').value||'').trim().toUpperCase(); const row=DB.qrTokens.find(t=>t.token===token);
    if(!row) return toast('Token Tidak Valid','Token tidak ditemukan.','error');
    if(row.expiredAt<Date.now()) return toast('Token Kedaluwarsa','Minta token baru.','warning');
    if(row.used) return toast('Token Sudah Dipakai','Token hanya sekali pakai.','warning');
    const myDivisi=getDivisiUser(state.user.userId);
    if(row.divisiId!==myDivisi.divisiId) return toast('Beda Divisi','Token hanya berlaku untuk divisi yang sama.','error');
    row.used=true;toast('Token QR Valid','QR pendamping berhasil diverifikasi. Tetap lanjutkan validasi GPS/absensi.');
  };
  document.addEventListener('DOMContentLoaded',()=>{setTimeout(()=>{initStore();ensureExtraSubviews();simplifyMobileDock();ensureAdminDivisiSidebar();},250);});
})();

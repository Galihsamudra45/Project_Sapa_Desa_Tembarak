/**
 * SAPA DESA - Dashboard Warga Controller (assets/js/warga.js)
 * Mengelola: Dashboard, Ajukan Surat (Dinamis), Pengajuan Saya, Tracking 10 Status,
 * Dokumen Saya (Unduh PDF), Kode Pengambilan (QR), Riwayat, dan Profil Warga.
 */

const Warga = {
  currentTab: 'dashboard',
  selectedJenisId: null,
  pendingFiles: {},

  init() {
    document.querySelectorAll('.warga-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-warga-tab');
        this.switchTab(tab);
      });
    });
  },

  async switchTab(tab, extra = null) {
    this.currentTab = tab;
    if (tab === 'ajukan' && extra?.jenisId) {
      this.selectedJenisId = extra.jenisId;
    }

    document.querySelectorAll('.warga-nav-btn').forEach(b => {
      const isActive = b.getAttribute('data-warga-tab') === tab;
      b.classList.toggle('sidebar-nav-active', isActive);
      b.classList.toggle('sidebar-link-active', isActive);
      b.classList.toggle('text-white', isActive);
      b.classList.toggle('text-blue-100', !isActive);
    });
    App.closeDashboardSidebars();

    const container = document.getElementById('warga-content-area');
    if (!container) return;

    const session = db.getSession();
    if (!session || session.user.role !== 'warga') return;

    const titleMap = {
      dashboard: 'Dashboard Warga',
      ajukan: 'Ajukan Surat Baru',
      pengajuan: 'Pengajuan Saya',
      tracking: 'Tracking Status Surat',
      dokumen: 'Dokumen Saya (TTE)',
      kode: 'Kode Pengambilan Fisik',
      riwayat: 'Riwayat Pengajuan',
      profil: 'Profil Kependudukan'
    };
    const topTitleEl = document.getElementById('warga-topbar-title');
    if (topTitleEl) topTitleEl.textContent = titleMap[tab] || 'Portal Warga';
    const topNameEl = document.getElementById('warga-topbar-name');
    if (topNameEl) topNameEl.textContent = session.user.nama_lengkap || 'Warga Desa';
    const topSubEl = document.getElementById('warga-topbar-sub');
    if (topSubEl) topSubEl.textContent = session.penduduk?.nik ? `NIK ${session.penduduk.nik}` : (session.user.email || '-');
    const topAvatarEl = document.getElementById('warga-topbar-avatar');
    if (topAvatarEl) topAvatarEl.textContent = App.getInitials(session.user.nama_lengkap || 'WG');

    const mySubmissions = await db.getPengajuanList({ penduduk_id: session.penduduk?.id });

    switch (tab) {
      case 'dashboard': await this.renderDashboard(container, session, mySubmissions); break;
      case 'ajukan': await this.renderAjukanSurat(container, session); break;
      case 'pengajuan': this.renderPengajuanSaya(container, mySubmissions, false); break;
      case 'tracking': this.renderTracking(container, mySubmissions, extra?.pengajuanId); break;
      case 'dokumen': this.renderDokumenSaya(container, mySubmissions); break;
      case 'kode': this.renderKodePengambilan(container, mySubmissions); break;
      case 'riwayat': this.renderPengajuanSaya(container, mySubmissions, true); break;
      case 'profil': this.renderProfilSaya(container, session); break;
    }
    App.refreshIcons();
  },

  async renderDashboard(container, session, list) {
    const pengumuman = await db.getPengumuman();
    const total = list.length;
    const diproses = list.filter(x => !['Selesai', 'Ditolak', 'Terbit Digital'].includes(x.status)).length;
    const perluRevisi = list.filter(x => x.status === 'Perlu Revisi').length;
    const selesai = list.filter(x => ['Selesai', 'Terbit Digital', 'Siap Diambil'].includes(x.status)).length;

    container.innerHTML = `
      <div class="space-y-6 motion-activity">
        <div class="relative overflow-hidden bg-gradient-to-br from-[#0B2559] via-[#103274] to-[#1C5DDC] text-white rounded-2xl p-6 sm:p-7 shadow-lg flex flex-wrap items-center justify-between gap-4 border border-blue-900/20">
          <div class="relative z-10 space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[10px] font-extrabold uppercase tracking-wider">Portal Layanan Warga</span>
            <h1 class="text-xl sm:text-2xl font-extrabold">Selamat Datang, <span class="highlight-motion-gold">${App.escapeHtml(session.user.nama_lengkap)}</span></h1>
            <p class="text-xs text-blue-100">NIK: ${session.penduduk?.nik || '-'} • Dusun ${session.penduduk?.dusun || '-'} • Desa Tembarak</p>
          </div>
          <div class="relative z-10 flex flex-wrap gap-2">
            <button onclick="Warga.switchTab('ajukan')" class="px-5 py-2.5 bg-[#FEB52B] hover:bg-amber-300 text-[#0B2559] font-extrabold text-xs rounded-xl shadow-md transition inline-flex items-center gap-2">
              <i data-lucide="file-plus-2" class="w-4 h-4"></i> Ajukan Surat Baru
            </button>
            <button onclick="Warga.switchTab('dokumen')" class="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/20 font-bold text-xs rounded-xl transition inline-flex items-center gap-1.5">
              <i data-lucide="file-down" class="w-4 h-4 text-[#FEB52B]"></i> Dokumen Saya
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div class="gov-card gov-card-hover p-4 sm:p-5 flex items-center justify-between gap-3 border-t-2 border-t-[#0B2559]">
            <div><p class="text-xs font-medium text-slate-500">Total Pengajuan</p><p class="text-2xl font-extrabold text-[#0B2559] mt-1">${total}</p></div>
            <div class="w-11 h-11 rounded-2xl bg-[#EFF6FF] text-[#0B2559] flex items-center justify-center flex-shrink-0"><i data-lucide="files" class="w-5 h-5"></i></div>
          </div>
          <div class="gov-card gov-card-hover p-4 sm:p-5 flex items-center justify-between gap-3 border-t-2 border-t-[#1C5DDC]">
            <div><p class="text-xs font-medium text-slate-500">Dalam Proses</p><p class="text-2xl font-extrabold text-[#1C5DDC] mt-1">${diproses}</p></div>
            <div class="w-11 h-11 rounded-2xl bg-sky-50 text-[#1C5DDC] flex items-center justify-center flex-shrink-0"><i data-lucide="clock" class="w-5 h-5"></i></div>
          </div>
          <div class="gov-card gov-card-hover p-4 sm:p-5 flex items-center justify-between gap-3 border-t-2 border-t-[#FEB52B]">
            <div><p class="text-xs font-medium text-slate-500">Perlu Revisi</p><p class="text-2xl font-extrabold text-[#D97706] mt-1">${perluRevisi}</p></div>
            <div class="w-11 h-11 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center flex-shrink-0"><i data-lucide="alert-circle" class="w-5 h-5"></i></div>
          </div>
          <div class="gov-card gov-card-hover p-4 sm:p-5 flex items-center justify-between gap-3 border-t-2 border-t-[#0284C7]">
            <div><p class="text-xs font-medium text-slate-500">Terbit / Siap</p><p class="text-2xl font-extrabold text-[#0B2559] mt-1">${selesai}</p></div>
            <div class="w-11 h-11 rounded-2xl bg-[#EFF6FF] text-[#1C5DDC] flex items-center justify-center flex-shrink-0"><i data-lucide="check-circle-2" class="w-5 h-5"></i></div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 gov-card p-5 sm:p-6">
            <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 class="font-extrabold text-sm sm:text-base text-[#0B2559]"><span class="highlight-underline">Status Pengajuan Terbaru</span></h2>
              <button onclick="Warga.switchTab('pengajuan')" class="text-xs font-bold text-[#1C5DDC] hover:underline inline-flex items-center gap-1">Lihat Semua <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
            </div>
            ${list.length === 0 ? `<p class="text-xs text-[#64748B] py-8 text-center">Belum ada pengajuan surat.</p>` : `
              <div class="space-y-3">
                ${list.slice(0, 4).map(p => `
                  <div class="p-4 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 hover:border-[#1C5DDC] hover:bg-[#EFF6FF]/40 transition">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-mono font-bold text-[#1C5DDC]">${p.nomor_tiket}</span>
                        ${App.renderStatusBadge(p.status)}
                      </div>
                      <p class="font-bold text-sm text-[#0B2559] mt-1.5">${p.jenis_surat?.nama_surat || '-'}</p>
                      <p class="text-[11px] text-slate-500 mt-0.5">${new Date(p.tanggal_diajukan).toLocaleDateString('id-ID')} • ${p.metode_pengambilan === 'fisik' ? 'Ambil Fisik di Balai Desa' : 'Digital PDF (TTE)'}</p>
                    </div>
                    <button onclick="Warga.switchTab('tracking', { pengajuanId: '${p.id}' })" class="px-3.5 py-2 text-xs font-bold text-[#0B2559] bg-[#FEF3C7] hover:bg-amber-200 rounded-xl transition">
                      Lacak / Detail
                    </button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div class="gov-card p-5 sm:p-6 space-y-3.5">
            <div class="pb-3 border-b border-slate-100">
              <h2 class="font-extrabold text-sm sm:text-base text-[#0B2559]"><span class="highlight-underline">Pengumuman Resmi Desa</span></h2>
            </div>
            <div class="space-y-3">
              ${pengumuman.slice(0, 3).map(pg => `
                <div class="p-3.5 rounded-xl bg-[#EFF6FF]/60 border border-blue-100 border-l-4 border-l-[#FEB52B]">
                  <p class="font-bold text-xs text-[#0B2559]">${pg.judul}</p>
                  <p class="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">${pg.konten}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async renderAjukanSurat(container, session) {
    const jenisList = await db.getJenisSurat(true);
    if (!this.selectedJenisId && jenisList.length > 0) {
      this.selectedJenisId = jenisList[0].id;
    }
    const activeJenis = jenisList.find(j => j.id === this.selectedJenisId) || jenisList[0];
    const persyaratan = activeJenis ? await db.getPersyaratanSurat(activeJenis.id) : [];
    this.pendingFiles = {};

    container.innerHTML = `
      <div class="space-y-6">
        <div>
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Ajukan Surat Administrasi</h1>
          <p class="text-xs text-[#64748B] mt-1">Formulir dan persyaratan dokumen otomatis menyesuaikan konfigurasi jenis surat dari database.</p>
        </div>

        <div class="gov-card p-6 space-y-6">
          <div>
            <label class="block text-xs font-bold text-[#1E293B] mb-2">1. Pilih Jenis Layanan Surat *</label>
            <select id="warga-select-jenis" class="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white font-semibold">
              ${jenisList.map(j => `<option value="${j.id}" ${j.id === activeJenis?.id ? 'selected' : ''}>${j.nama_surat} (${j.estimasi_waktu})</option>`).join('')}
            </select>
          </div>

          ${activeJenis ? `
            <div class="p-4 rounded-xl bg-[#EFF6FF] border border-blue-100 text-xs text-[#1E3A8A] space-y-1">
              <p class="font-bold">${activeJenis.nama_surat}</p>
              <p class="text-[#64748B]">${activeJenis.deskripsi}</p>
            </div>

            <form id="form-ajukan-surat-dinamis" class="space-y-6">
              <div>
                <h3 class="text-sm font-bold text-[#1E3A8A] mb-3 pb-2 border-b border-slate-100">2. Data Formulir Pengajuan (Dinamis)</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  ${(activeJenis.form_fields || []).map(f => this.renderDynamicField(f)).join('')}
                </div>
              </div>

              <div>
                <h3 class="text-sm font-bold text-[#1E3A8A] mb-3 pb-2 border-b border-slate-100">3. Unggah Dokumen Persyaratan</h3>
                <div class="space-y-3">
                  ${persyaratan.length === 0 ? `<p class="text-xs text-[#64748B]">Tidak ada dokumen persyaratan khusus.</p>` : persyaratan.map(req => `
                    <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span class="text-xs font-bold text-[#1E293B]">${req.nama_dokumen}</span>
                          ${req.wajib ? '<span class="ml-1.5 text-[10px] font-bold px-2 py-0.5 bg-red-100 text-[#DC2626] rounded">Wajib</span>' : '<span class="ml-1.5 text-[10px] font-bold px-2 py-0.5 bg-slate-200 text-slate-600 rounded">Opsional</span>'}
                        </div>
                        <span class="text-[11px] text-[#64748B]">Format: ${req.format_diizinkan.toUpperCase()} • Maks ${Math.round((req.maks_ukuran_kb || 2048) / 1024 * 10) / 10} MB</span>
                      </div>
                      ${req.keterangan ? `<p class="text-[11px] text-[#64748B]">${req.keterangan}</p>` : ''}
                      <div class="flex flex-wrap items-center gap-3">
                        <input type="file" data-req-id="${req.id}" data-req-name="${req.nama_dokumen}" data-req-wajib="${req.wajib}" data-req-formats="${req.format_diizinkan}" data-req-maxkb="${req.maks_ukuran_kb}" class="warga-file-input text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#2563EB] file:text-white hover:file:bg-[#1E3A8A]">
                        <button type="button" id="preview-btn-${req.id}" class="hidden text-xs font-bold text-[#2563EB] hover:underline">Preview Berkas</button>
                      </div>
                      <p id="file-info-${req.id}" class="text-[11px] text-emerald-700 font-medium hidden"></p>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div>
                <h3 class="text-sm font-bold text-[#1E3A8A] mb-3 pb-2 border-b border-slate-100">4. Pilih Metode Pengambilan Surat *</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label class="p-4 rounded-xl border-2 border-slate-200 hover:border-[#2563EB] cursor-pointer flex items-start gap-3">
                    <input type="radio" name="metode_pengambilan" value="nonfisik" checked class="mt-1">
                    <div>
                      <div class="font-bold text-sm text-[#1E293B]">Nonfisik (Unduh PDF + TTE Kepala Desa)</div>
                      <p class="text-xs text-[#64748B] mt-0.5">Surat diterbitkan sebagai PDF resmi dengan Tanda Tangan Elektronik (Barcode TTE) Kepala Desa dan langsung dapat diunduh.</p>
                    </div>
                  </label>
                  <label class="p-4 rounded-xl border-2 border-slate-200 hover:border-[#2563EB] cursor-pointer flex items-start gap-3">
                    <input type="radio" name="metode_pengambilan" value="fisik" class="mt-1">
                    <div>
                      <div class="font-bold text-sm text-[#1E293B]">Fisik (Ambil &amp; TTD Basah di Kantor Desa)</div>
                      <p class="text-xs text-[#64748B] mt-0.5">Surat dicetak tanpa TTE digital untuk ditandatangani basah &amp; distempel di Kantor Desa menggunakan kode QR pengambilan.</p>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <h3 class="text-sm font-bold text-[#0B2559] mb-3 pb-2 border-b border-slate-100">5. Integrasi Notifikasi WhatsApp</h3>
                <div class="p-4 rounded-xl bg-[#EFF6FF]/70 border border-blue-200 space-y-3">
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[10px] font-extrabold uppercase tracking-wider">Notif WA Otomatis</span>
                      <p class="text-xs text-[#0B2559] font-bold mt-1">Pembaruan Status &amp; Konfirmasi Pengajuan via WhatsApp</p>
                      <p class="text-[11px] text-slate-600">Setelah dikirim, sistem langsung memunculkan notifikasi WhatsApp ke Petugas Desa Tembarak &amp; menyimpan riwayat notif di Tracking Status.</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                    <div>
                      <label class="block text-[11px] font-bold text-[#0B2559] mb-1">Nomor WhatsApp Aktif Anda *</label>
                      <input id="warga-notif-wa-input" type="tel" required value="${PdfQrHelper.escapeAttr(session.penduduk?.no_telepon || '')}" placeholder="Contoh: 081234567890" class="w-full px-3.5 py-2 text-xs border border-blue-200 rounded-xl bg-white font-semibold text-[#0B2559]">
                    </div>
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-[#0B2559] bg-white px-3.5 py-2 rounded-xl border border-blue-100 cursor-pointer">
                      <input id="warga-auto-wa-notif" type="checkbox" checked class="accent-[#1C5DDC]">
                      <span>Munculkan notif WA konfirmasi otomatis setelah kirim</span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="pt-3 flex justify-end gap-3">
                <button type="submit" class="px-6 py-3 bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold text-sm rounded-xl shadow transition flex items-center gap-2">
                  <i data-lucide="send" class="w-4 h-4 text-[#FEB52B]"></i> Kirim Pengajuan Surat &amp; Notif WA
                </button>
              </div>
            </form>
          ` : ''}
        </div>
      </div>
    `;

    document.getElementById('warga-select-jenis')?.addEventListener('change', (e) => {
      this.selectedJenisId = e.target.value;
      this.renderAjukanSurat(container, session);
      App.refreshIcons();
    });

    document.querySelectorAll('.warga-file-input').forEach(input => {
      input.addEventListener('change', (e) => this.handleFileSelection(e.target));
    });

    document.getElementById('form-ajukan-surat-dinamis')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitDynamicForm(activeJenis, persyaratan, session);
    });
  },

  renderDynamicField(field) {
    const reqMark = field.required ? '<span class="text-[#DC2626]">*</span>' : '';
    const reqAttr = field.required ? 'required' : '';
    const wrapperClass = field.type === 'textarea' ? 'md:col-span-2' : '';

    if (field.type === 'textarea') {
      return `<div class="${wrapperClass}"><label class="block text-xs font-semibold mb-1">${field.label} ${reqMark}</label><textarea name="${field.name}" rows="2" ${reqAttr} placeholder="${field.placeholder || ''}" class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"></textarea></div>`;
    }
    if (field.type === 'select') {
      return `<div><label class="block text-xs font-semibold mb-1">${field.label} ${reqMark}</label><select name="${field.name}" ${reqAttr} class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"><option value="">-- Pilih --</option>${(field.options || []).map(o => `<option value="${o}">${o}</option>`).join('')}</select></div>`;
    }
    if (field.type === 'radio') {
      return `<div class="${wrapperClass}"><label class="block text-xs font-semibold mb-1.5">${field.label} ${reqMark}</label><div class="flex flex-wrap gap-4">${(field.options || []).map((o, idx) => `<label class="inline-flex items-center gap-1.5 text-xs"><input type="radio" name="${field.name}" value="${o}" ${field.required && idx === 0 ? 'required' : ''}> ${o}</label>`).join('')}</div></div>`;
    }
    return `<div><label class="block text-xs font-semibold mb-1">${field.label} ${reqMark}</label><input type="${field.type || 'text'}" name="${field.name}" ${reqAttr} placeholder="${field.placeholder || ''}" class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"></div>`;
  },

  handleFileSelection(input) {
    const file = input.files[0];
    const reqId = input.getAttribute('data-req-id');
    const reqName = input.getAttribute('data-req-name');
    const allowedFormats = (input.getAttribute('data-req-formats') || 'pdf,jpg,jpeg,png').toLowerCase().split(',').map(s => s.trim());
    const maxKb = Number(input.getAttribute('data-req-maxkb') || 2048);
    const infoEl = document.getElementById(`file-info-${reqId}`);
    const prevBtn = document.getElementById(`preview-btn-${reqId}`);

    if (!file) {
      delete this.pendingFiles[reqId];
      infoEl?.classList.add('hidden');
      prevBtn?.classList.add('hidden');
      return;
    }

    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowedFormats.includes(ext)) {
      App.showToast(`Format file .${ext} tidak diizinkan. Gunakan: ${allowedFormats.join(', ').toUpperCase()}`, "error");
      input.value = "";
      return;
    }
    if (file.size > maxKb * 1024) {
      App.showToast(`Ukuran file melebihi batas maksimal ${maxKb} KB.`, "error");
      input.value = "";
      return;
    }

    this.pendingFiles[reqId] = { persyaratan_id: reqId, nama_dokumen: reqName, file };
    if (infoEl) {
      infoEl.textContent = `Terpilih: ${file.name} (${Math.round(file.size / 1024)} KB)`;
      infoEl.classList.remove('hidden');
    }
    if (prevBtn) {
      prevBtn.classList.remove('hidden');
      prevBtn.onclick = () => this.previewLocalFile(file, reqName);
    }
  },

  previewLocalFile(file, title) {
    const url = URL.createObjectURL(file);
    if (file.type.startsWith('image/')) {
      App.openModal(title, `<img src="${url}" alt="${title}" class="max-h-[70vh] mx-auto rounded-lg border">`);
    } else if (file.type === 'application/pdf') {
      App.openModal(title, `<iframe src="${url}" class="w-full h-[70vh] rounded-lg border"></iframe>`);
    } else {
      App.openModal(title, `<p class="text-sm">File terpilih: <strong>${file.name}</strong> (${Math.round(file.size / 1024)} KB)</p>`);
    }
  },

  async submitDynamicForm(activeJenis, persyaratan, session) {
    if (!session?.user?.id) {
      App.showToast("Sesi login Anda berakhir. Silakan masuk kembali.", "error");
      return;
    }
    if (!session.penduduk?.id && !db.isSupabaseActive()) {
      App.showToast("Data kependudukan (NIK/KK) belum ditemukan pada akun Anda.", "error");
      return;
    }

    const form = document.getElementById('form-ajukan-surat-dinamis');
    const fd = new FormData(form);
    const data_formulir = {};
    (activeJenis.form_fields || []).forEach(f => {
      data_formulir[f.name] = fd.get(f.name) || "";
    });
    const metode = fd.get('metode_pengambilan') || 'nonfisik';

    // Validasi dokumen wajib
    for (const req of persyaratan) {
      if (req.wajib && !this.pendingFiles[req.id]) {
        App.showToast(`Dokumen wajib "${req.nama_dokumen}" belum diunggah.`, "error");
        return;
      }
    }

    const waPhoneInput = document.getElementById('warga-notif-wa-input')?.value?.trim();
    const autoWaNotifEl = document.getElementById('warga-auto-wa-notif');
    const shouldOpenWaModal = autoWaNotifEl ? autoWaNotifEl.checked : true;

    const submitBtn = form?.querySelector('button[type="submit"]');
    const origBtnHtml = submitBtn?.innerHTML || '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Menyimpan pengajuan...';
    }

    try {
      if (waPhoneInput && session.penduduk?.id && waPhoneInput !== (session.penduduk?.no_telepon || '')) {
        const updatedPend = await db.updatePendudukProfile(session.penduduk.id, { no_telepon: waPhoneInput });
        if (updatedPend) {
          session.penduduk = updatedPend;
          db.setSession(session);
        }
      }

      const created = await db.createPengajuan({
        penduduk_id: session.penduduk?.id || null,
        jenis_surat_id: activeJenis.id,
        metode_pengambilan: metode,
        data_formulir,
        keperluan: data_formulir.keperluan || activeJenis.nama_surat,
        files: Object.values(this.pendingFiles)
      });

      if (!created?.id) {
        throw new Error("Pengajuan gagal tercatat pada database.");
      }

      this.pendingFiles = {};
      await this.switchTab('tracking', { pengajuanId: created.id });
      App.showWaNotifToast({
        title: `Pengajuan ${created.nomor_tiket} Terkirim!`,
        summary: `${activeJenis.nama_surat} tercatat dan siap dikirim ke WhatsApp Desa.`,
        pengajuan: created,
        direction: 'to_admin',
        actionLabel: 'Buka Notif WA'
      });

      if (shouldOpenWaModal) {
        await App.openSuratWaNotifModal(created, {
          direction: 'to_admin',
          title: `Pengajuan Terkirim — Notif WA (${created.nomor_tiket})`,
          subtitle: 'Teruskan notifikasi pengajuan surat Anda ke WhatsApp Petugas Pelayanan Desa Tembarak agar segera diverifikasi.'
        });
      }
    } catch (err) {
      App.showToast(err?.message || "Gagal menyimpan pengajuan surat. Pastikan koneksi dan data profil Anda lengkap.", "error", 7000);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
        App.refreshIcons();
      }
    }
  },

  renderPengajuanSaya(container, list, onlyCompleted) {
    const filtered = onlyCompleted
      ? list.filter(x => ['Selesai', 'Terbit Digital', 'Ditolak'].includes(x.status))
      : list;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-extrabold text-[#1E3A8A]">${onlyCompleted ? 'Riwayat Pengajuan' : 'Pengajuan Saya'}</h1>
            <p class="text-xs text-[#64748B]">Daftar pengajuan surat atas nama akun Anda.</p>
          </div>
          <button onclick="Warga.switchTab('ajukan')" class="px-4 py-2 bg-[#2563EB] text-white text-xs font-bold rounded-xl">+ Ajukan Baru</button>
        </div>

        <div class="gov-card overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[#64748B]">
              <tr>
                <th class="p-3.5">Tiket</th>
                <th class="p-3.5">Jenis Surat</th>
                <th class="p-3.5">Tanggal</th>
                <th class="p-3.5">Metode</th>
                <th class="p-3.5">Status</th>
                <th class="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${filtered.length === 0 ? `<tr><td colspan="6" class="p-8 text-center text-[#64748B]">Belum ada data pengajuan.</td></tr>` : filtered.map(p => `
                <tr class="hover:bg-slate-50">
                  <td class="p-3.5 font-mono font-bold text-[#2563EB]">${p.nomor_tiket}</td>
                  <td class="p-3.5 font-semibold text-[#1E293B]">${p.jenis_surat?.nama_surat || '-'}</td>
                  <td class="p-3.5 text-[#64748B]">${new Date(p.tanggal_diajukan).toLocaleDateString('id-ID')}</td>
                  <td class="p-3.5">${p.metode_pengambilan === 'fisik' ? 'Fisik' : 'Nonfisik (PDF)'}</td>
                  <td class="p-3.5">${App.renderStatusBadge(p.status)}</td>
                  <td class="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <button onclick="Warga.switchTab('tracking', { pengajuanId: '${p.id}' })" class="px-3 py-1 bg-[#EFF6FF] hover:bg-blue-100 text-[#1C5DDC] font-bold rounded-lg">Tracking</button>
                    <button onclick="Warga.contactPetugasWa('${p.id}')" title="Kirim atau cek Notif WA pengajuan surat" class="px-2.5 py-1 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] border border-amber-300 font-bold rounded-lg">Notif WA</button>
                    ${p.surat_terbit && !p.surat_terbit.status_draft && p.metode_pengambilan !== 'fisik' ? `
                      <button onclick="Warga.previewById('${p.id}')" class="px-2.5 py-1 bg-slate-100 text-[#0B2559] font-bold rounded-lg">Lihat</button>
                      <button onclick="Warga.downloadById('${p.id}')" class="px-3 py-1 bg-[#1C5DDC] text-white font-bold rounded-lg">Unduh PDF</button>
                    ` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  async renderTracking(container, list, selectedId = null) {
    const active = list.find(p => p.id === selectedId) || list[0];
    if (!active) {
      container.innerHTML = `<div class="gov-card p-8 text-center text-sm text-[#64748B]">Belum ada pengajuan untuk dilacak.</div>`;
      return;
    }

    const persyaratan = await db.getPersyaratanSurat(active.jenis_surat_id);
    const notifs = active.notif_wa || [];
    const wargaWa = active.penduduk?.no_telepon || '';
    const latestNotif = notifs[notifs.length - 1] || null;

    container.innerHTML = `
      <div class="space-y-6 motion-activity">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#0B2559]">Tracking Status Surat <span class="highlight-motion-gold">&amp; Notif WA</span></h1>
            <p class="text-xs text-[#64748B]">Pantau tahapan proses, kirim konfirmasi ke Petugas via WhatsApp, dan simpan notifikasi status ke WA Anda.</p>
          </div>
          <select id="tracking-select-pgj" class="px-3.5 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-white text-[#0B2559]">
            ${list.map(p => `<option value="${p.id}" ${p.id === active.id ? 'selected' : ''}>${p.nomor_tiket} - ${p.jenis_surat?.nama_surat}</option>`).join('')}
          </select>
        </div>

        <!-- PANEL INTEGRASI NOTIFIKASI WHATSAPP -->
        <div class="gov-card p-5 bg-gradient-to-r from-[#0B2559] via-[#103274] to-[#1C5DDC] text-white space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[10px] font-extrabold uppercase tracking-wider">
                  <i data-lucide="message-circle" class="w-3 h-3"></i> Notifikasi WhatsApp Terintegrasi
                </span>
                <span class="px-2 py-0.5 rounded-full bg-white/15 text-blue-100 text-[10px] font-bold">${notifs.length} Log Notif Tercatat</span>
              </div>
              <p class="text-sm font-extrabold">Status Aktif ${active.nomor_tiket}: <span class="text-[#FEB52B]">${active.status}</span></p>
              <p class="text-[11px] text-blue-100">${latestNotif ? PdfQrHelper.escapeHtml(latestNotif.pesan) : 'Siap mengirim notifikasi status melalui WhatsApp.'}</p>
            </div>
            <div class="flex flex-wrap gap-2 flex-shrink-0">
              <button type="button" onclick="Warga.contactPetugasWa('${active.id}')" class="px-3.5 py-2 rounded-xl bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition">
                <i data-lucide="send" class="w-3.5 h-3.5"></i> Notif WA ke Petugas
              </button>
              <button type="button" onclick="Warga.sendTrackingToSelfWa('${active.id}')" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold inline-flex items-center gap-1.5 transition">
                <i data-lucide="bell-ring" class="w-3.5 h-3.5 text-[#FEB52B]"></i> Simpan Status ke WA Saya
              </button>
            </div>
          </div>

          <form id="tracking-wa-phone-form" class="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div class="flex items-center gap-2 text-blue-100">
              <i data-lucide="phone" class="w-3.5 h-3.5 text-[#FEB52B]"></i>
              <span>No. WA Penerima Notifikasi Status:</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="tracking-wa-phone-input" type="tel" value="${PdfQrHelper.escapeAttr(wargaWa)}" placeholder="0812xxxxxxxx" class="px-3 py-1.5 rounded-xl bg-white text-[#0B2559] font-bold text-xs w-44">
              <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] font-extrabold text-xs transition">Simpan No. WA</button>
            </div>
          </form>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 gov-card p-6 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span class="text-xs font-mono font-bold text-[#1C5DDC]">${active.nomor_tiket}</span>
                <h2 class="text-lg font-extrabold text-[#0B2559]">${active.jenis_surat?.nama_surat}</h2>
              </div>
              ${App.renderStatusBadge(active.status)}
            </div>

            ${active.status === 'Perlu Revisi' ? `
              <div class="p-4 rounded-xl bg-[#FEF3C7]/70 border border-amber-300 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="text-xs font-bold text-amber-900">Catatan Revisi Petugas:</p>
                  <button type="button" onclick="Warga.contactPetugasWa('${active.id}')" class="px-3 py-1 rounded-lg bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition">
                    <i data-lucide="message-circle" class="w-3.5 h-3.5 text-[#FEB52B]"></i> Tanya Revisi via WA
                  </button>
                </div>
                <p class="text-xs text-amber-900">${active.catatan_petugas || 'Mohon perbaiki dokumen persyaratan Anda.'}</p>
                <form id="form-revisi-warga" class="space-y-2 pt-2 border-t border-amber-200">
                  <label class="block text-xs font-bold text-[#0B2559]">Unggah Dokumen Perbaikan:</label>
                  <select id="rev-persyaratan-id" class="w-full px-3 py-2 text-xs border border-amber-300 rounded-lg bg-white">
                    ${persyaratan.map(r => `<option value="${r.id}">${r.nama_dokumen}</option>`).join('')}
                  </select>
                  <input id="rev-file-input" type="file" required class="w-full text-xs">
                  <input id="rev-catatan-input" type="text" placeholder="Catatan perbaikan untuk petugas (opsional)" class="w-full px-3 py-2 text-xs border border-amber-300 rounded-lg bg-white">
                  <button type="submit" class="px-4 py-2 bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-xs font-bold rounded-xl">Kirim Perbaikan &amp; Notif WA</button>
                </form>
              </div>
            ` : `
              <div class="p-3.5 rounded-xl bg-[#EFF6FF] border border-blue-100 text-xs text-[#0B2559] flex flex-wrap items-center justify-between gap-2">
                <div><strong>Catatan Terakhir:</strong> ${active.catatan_petugas || '-'}</div>
                <button type="button" onclick="Warga.contactPetugasWa('${active.id}')" class="px-3 py-1 rounded-lg bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] border border-amber-300 text-[11px] font-bold inline-flex items-center gap-1.5 transition">
                  <i data-lucide="message-circle" class="w-3.5 h-3.5"></i> Konfirmasi via WA
                </button>
              </div>
            `}

            <div>
              <h3 class="text-sm font-bold text-[#0B2559] mb-3">Timeline Riwayat Status</h3>
              <div class="space-y-3 border-l-2 border-[#1C5DDC] pl-4 ml-2">
                ${(active.riwayat || []).map(r => `
                  <div class="relative">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#1C5DDC] absolute -left-[21px] top-1.5"></span>
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-bold text-[#0B2559]">${r.status}</span>
                        <span class="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#0B2559] text-[10px] font-bold inline-flex items-center gap-1">
                          <i data-lucide="message-circle" class="w-2.5 h-2.5"></i> Notif WA Siap
                        </span>
                      </div>
                      <div class="flex items-center gap-2">
                        <span class="text-[11px] text-[#64748B]">${new Date(r.created_at).toLocaleString('id-ID')}</span>
                        <button type="button" onclick="App.openSuratWaNotifModal('${active.id}', { direction: 'to_admin', statusOverride: '${PdfQrHelper.escapeAttr(r.status)}' })" class="px-2 py-0.5 rounded bg-[#EFF6FF] hover:bg-blue-100 text-[#1C5DDC] text-[10px] font-bold">Kirim WA</button>
                      </div>
                    </div>
                    <p class="text-xs text-[#64748B] mt-0.5">${r.catatan} <span class="text-[11px] italic">(${r.nama_petugas || 'Sistem'})</span></p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="space-y-5">
            <div class="gov-card p-5 space-y-4">
              <h3 class="font-bold text-sm text-[#0B2559]">Ringkasan Data &amp; Berkas</h3>
              <div class="space-y-1.5 text-xs">
                ${Object.entries(active.data_formulir || {}).map(([k, v]) => `
                  <div class="flex justify-between gap-2 py-1 border-b border-slate-100">
                    <span class="text-[#64748B] capitalize">${k.replace(/_/g, ' ')}</span>
                    <span class="font-semibold text-right text-[#0B2559]">${v || '-'}</span>
                  </div>
                `).join('')}
              </div>
              <div>
                <p class="text-xs font-bold text-[#0B2559] mb-2">Dokumen Terunggah (${(active.dokumen || []).length})</p>
                <div class="space-y-1.5">
                  ${(active.dokumen || []).map(d => `
                    <div class="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] flex items-center justify-between">
                      <span class="truncate">${d.nama_dokumen} (v${d.versi})</span>
                      <span class="font-bold uppercase text-[#1C5DDC]">${d.status_validasi}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="gov-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-sm text-[#0B2559]">Riwayat Notifikasi WA (${notifs.length})</h3>
                <span class="w-2 h-2 rounded-full bg-[#FEB52B] animate-pulse"></span>
              </div>
              <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
                ${notifs.length === 0 ? `<p class="text-[11px] text-slate-500">Belum ada log notifikasi WhatsApp.</p>` : notifs.slice().reverse().map(n => `
                  <div class="p-2.5 rounded-xl bg-[#EFF6FF]/60 border border-blue-100 text-[11px] space-y-1">
                    <div class="flex items-center justify-between gap-1">
                      <span class="font-bold text-[#0B2559]">${n.tujuan === 'admin' ? 'Ke Petugas Desa' : 'Ke Pemohon'} • ${n.status_terkait}</span>
                      <span class="text-[10px] text-slate-400">${new Date(n.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p class="text-slate-600 line-clamp-2">${PdfQrHelper.escapeHtml(n.pesan)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('tracking-select-pgj')?.addEventListener('change', (e) => {
      this.switchTab('tracking', { pengajuanId: e.target.value });
    });

    document.getElementById('tracking-wa-phone-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPhone = document.getElementById('tracking-wa-phone-input')?.value?.trim() || '';
      if (!newPhone) {
        App.showToast('Masukkan nomor WhatsApp aktif Anda.', 'warning');
        return;
      }
      const sess = db.getSession();
      if (sess?.penduduk?.id) {
        const updatedPend = await db.updatePendudukProfile(sess.penduduk.id, { no_telepon: newPhone });
        if (updatedPend) {
          sess.penduduk = updatedPend;
          db.setSession(sess);
        }
      }
      App.showToast(`Nomor WhatsApp notifikasi (${newPhone}) berhasil diperbarui.`, 'success');
    });

    document.getElementById('form-revisi-warga')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const reqSelect = document.getElementById('rev-persyaratan-id');
      const fileInput = document.getElementById('rev-file-input');
      const catatan = document.getElementById('rev-catatan-input').value;
      const file = fileInput.files[0];
      if (!file) return;
      const namaDok = reqSelect.options[reqSelect.selectedIndex]?.text || 'Dokumen Revisi';
      const updated = await db.uploadRevisiDokumen(active.id, reqSelect.value, namaDok, file, catatan);
      await this.switchTab('tracking', { pengajuanId: active.id });
      App.showWaNotifToast({
        title: `Perbaikan ${active.nomor_tiket} Diunggah!`,
        summary: 'Segera konfirmasi ke Petugas Desa melalui WhatsApp agar berkas diverifikasi ulang.',
        pengajuan: updated || active,
        direction: 'to_admin',
        actionLabel: 'Kirim Notif WA'
      });
      await App.openSuratWaNotifModal(updated || active, {
        direction: 'to_admin',
        title: `Revisi Terkirim — Notif WA (${active.nomor_tiket})`,
        subtitle: 'Kirim pemberitahuan perbaikan berkas ke WhatsApp Petugas Pelayanan Desa Tembarak.'
      });
    });
  },

  renderDokumenSaya(container, list) {
    const digitalDocs = list.filter(p => p.surat_terbit && !p.surat_terbit.status_draft && p.metode_pengambilan !== 'fisik');
    container.innerHTML = `
      <div class="space-y-5">
        <div>
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Dokumen Saya (Surat Digital TTE)</h1>
          <p class="text-xs text-[#64748B]">Surat resmi nonfisik berformat PDF dengan Barcode Tanda Tangan Elektronik (TTE) Kepala Desa. Untuk pengambilan fisik, lihat menu Kode Pengambilan.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${digitalDocs.length === 0 ? `<div class="gov-card p-8 col-span-2 text-center text-xs text-[#64748B]">Belum ada surat digital (nonfisik) yang diterbitkan.</div>` : digitalDocs.map(p => `
            <div class="gov-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-mono font-bold text-[#2563EB]">${p.surat_terbit.nomor_surat}</span>
                  <span class="px-2 py-0.5 text-[10px] font-bold bg-[#EFF6FF] text-[#1E3A8A] rounded-full">TTE Kepala Desa</span>
                </div>
                <h3 class="font-bold text-sm text-[#1E293B] mt-1">${p.surat_terbit.judul_surat || p.jenis_surat?.nama_surat}</h3>
                <p class="text-xs text-[#64748B] mt-0.5">Terbit: ${PdfQrHelper.formatIndonesianDate(p.surat_terbit.tanggal_terbit)}</p>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="Warga.previewById('${p.id}')" class="px-3 py-2 bg-[#EFF6FF] hover:bg-blue-100 text-[#1C5DDC] text-xs font-bold rounded-xl">Lihat</button>
                <button onclick="Warga.downloadById('${p.id}')" class="px-3.5 py-2 bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-xs font-bold rounded-xl flex items-center gap-1.5">
                  <i data-lucide="download" class="w-4 h-4 text-[#FEB52B]"></i> PDF
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  async previewById(pengajuanId) {
    const p = await db.getPengajuanById(pengajuanId);
    const sess = db.getSession();
    if (!p || p.penduduk_id !== sess?.penduduk?.id || !p.surat_terbit) {
      App.showToast("Akses dokumen ditolak.", "error");
      return;
    }
    const [profil, kontak] = await Promise.all([db.getProfilDesa(), db.getKontakDesa()]);
    const st = p.surat_terbit;
    const sig = PdfQrHelper.resolveSignatureInfo(p, st, profil);
    const html = PdfQrHelper.buildLetterPreviewHtml({
      profil,
      kontak,
      pengajuan: p,
      nomorSurat: st.nomor_surat,
      tanggalTerbit: st.tanggal_terbit,
      judulSurat: st.judul_surat,
      konten: st.konten_final,
      kontenHtml: st.konten_html,
      ttdJabatan: sig.jabatan,
      ttdNama: sig.nama,
      ttdNip: '',
      formatOpts: st.format_surat,
      qrContainerId: 'warga-modal-tte-qr',
      editable: false,
      showWetGuide: false
    });
    App.openModal(`Surat Resmi — ${st.nomor_surat}`, `
      <div class="space-y-4">
        <div class="flex flex-wrap justify-end gap-2">
          <button onclick="Warga.printById('${p.id}')" class="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0B2559] text-xs font-bold rounded-xl">Cetak</button>
          <button onclick="Warga.downloadById('${p.id}')" class="px-3.5 py-1.5 bg-[#1C5DDC] hover:bg-[#0B2559] text-white text-xs font-bold rounded-xl">Unduh PDF</button>
        </div>
        <div class="overflow-x-auto">${html}</div>
      </div>
    `);
    PdfQrHelper.renderPaperQrs('warga-modal-tte-qr', p, st, profil, sig.isNonFisik);
  },

  async printById(pengajuanId) {
    const p = await db.getPengajuanById(pengajuanId);
    const sess = db.getSession();
    if (!p || p.penduduk_id !== sess?.penduduk?.id) {
      App.showToast("Akses dokumen ditolak.", "error");
      return;
    }
    PdfQrHelper.printLetter(p);
  },

  async downloadById(pengajuanId) {
    const p = await db.getPengajuanById(pengajuanId);
    const sess = db.getSession();
    if (!p || p.penduduk_id !== sess?.penduduk?.id) {
      App.showToast("Akses dokumen ditolak.", "error");
      return;
    }
    PdfQrHelper.downloadSuratPdf(p);
  },

  async contactPetugasWa(pengajuanId) {
    const [p, kontak] = await Promise.all([
      pengajuanId ? db.getPengajuanById(pengajuanId) : Promise.resolve(null),
      App._cachedPublicData?.kontak ? Promise.resolve(App._cachedPublicData.kontak) : db.getKontakDesa()
    ]);
    const sess = db.getSession();
    const nama = sess?.penduduk?.nama_lengkap || sess?.user?.nama_lengkap || 'Warga Desa Tembarak';
    if (!p) {
      App.openWhatsApp(`Halo Admin Pelayanan Desa Tembarak, saya ${nama} ingin bertanya terkait pengajuan surat.`, kontak?.whatsapp);
      return;
    }
    await App.openSuratWaNotifModal(p, {
      direction: 'to_admin',
      title: `Notifikasi WhatsApp — ${p.nomor_tiket}`,
      subtitle: 'Kirim konfirmasi pengajuan atau pertanyaan status langsung ke WhatsApp Petugas Pelayanan Desa Tembarak.'
    });
  },

  async sendTrackingToSelfWa(pengajuanId) {
    const p = pengajuanId ? await db.getPengajuanById(pengajuanId) : null;
    if (!p) return;
    await App.openSuratWaNotifModal(p, {
      direction: 'to_warga',
      allowPhoneEdit: true,
      title: `Kirim Notif Tracking ke WA Anda — ${p.nomor_tiket}`,
      subtitle: 'Kirim atau simpan ringkasan status surat terbaru beserta nomor surat/kode pengambilan ke nomor WhatsApp Anda.'
    });
  },

  renderKodePengambilan(container, list) {
    const fisikList = list.filter(p => p.metode_pengambilan === 'fisik' && p.kode_pengambilan);
    container.innerHTML = `
      <div class="space-y-5">
        <div>
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Kode Pengambilan Surat Fisik</h1>
          <p class="text-xs text-[#64748B]">Tunjukkan kode unik atau QR Code ini kepada petugas loket saat mengambil surat fisik (ditandatangani basah &amp; distempel di Kantor Desa).</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${fisikList.length === 0 ? `<div class="gov-card p-8 col-span-2 text-center text-xs text-[#64748B]">Belum ada kode pengambilan surat fisik.</div>` : fisikList.map(p => `
            <div class="gov-card p-5 flex items-center gap-5">
              <div id="warga-qr-${p.id}" class="p-2 bg-white border border-slate-200 rounded-xl flex-shrink-0"></div>
              <div class="space-y-1">
                <span class="text-xs font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1E3A8A]">${p.kode_pengambilan.status_pengambilan === 'sudah_diambil' ? 'Sudah Diambil' : 'Siap Diambil'}</span>
                <p class="text-lg font-mono font-extrabold text-[#2563EB]">${p.kode_pengambilan.kode_unik}</p>
                <p class="text-xs font-bold text-[#1E293B]">${p.jenis_surat?.nama_surat}</p>
                <p class="text-[11px] text-[#64748B]">No. Surat: ${p.surat_terbit?.nomor_surat || '-'}</p>
                <div class="pt-1">
                  <button type="button" onclick="Warga.contactPetugasWa('${p.id}')" class="px-2.5 py-1 rounded-lg bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] border border-amber-300 text-[11px] font-bold inline-flex items-center gap-1 transition">
                    <i data-lucide="message-circle" class="w-3 h-3"></i> Konfirmasi Ambil via WA
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    fisikList.forEach(p => {
      const el = document.getElementById(`warga-qr-${p.id}`);
      PdfQrHelper.renderQrCode(el, p.kode_pengambilan.qr_payload, 96);
    });
  },

  renderProfilSaya(container, session) {
    const p = session.penduduk || {};
    container.innerHTML = `
      <div class="max-w-2xl space-y-5">
        <div>
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Profil Kependudukan Saya</h1>
          <p class="text-xs text-[#64748B]">Data ini digunakan secara otomatis saat penerbitan surat resmi.</p>
        </div>
        <form id="form-profil-warga" class="gov-card p-6 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div><label class="font-bold block mb-1">NIK (16 Digit)</label><input type="text" value="${p.nik || ''}" disabled class="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl"></div>
            <div><label class="font-bold block mb-1">No. KK</label><input type="text" value="${p.no_kk || ''}" disabled class="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl"></div>
            <div><label class="font-bold block mb-1">Nama Lengkap</label><input id="pw-nama" type="text" value="${p.nama_lengkap || ''}" required class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
            <div><label class="font-bold block mb-1">No. Telepon / WA</label><input id="pw-telp" type="text" value="${p.no_telepon || ''}" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
            <div><label class="font-bold block mb-1">Pekerjaan</label><input id="pw-kerja" type="text" value="${p.pekerjaan || ''}" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
            <div><label class="font-bold block mb-1">Dusun</label><input id="pw-dusun" type="text" value="${p.dusun || ''}" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
          </div>
          <div class="text-xs"><label class="font-bold block mb-1">Alamat Lengkap</label><input id="pw-alamat" type="text" value="${p.alamat || ''}" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
          <button type="submit" class="px-5 py-2.5 bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-xs font-bold rounded-xl">Simpan Perubahan Profil</button>
        </form>

        <form id="form-warga-own-pass" class="gov-card p-6 space-y-4 text-xs">
          <div>
            <h2 class="font-bold text-sm text-[#0B2559]">Keamanan &amp; Ubah Kata Sandi</h2>
            <p class="text-[11px] text-slate-500 mt-0.5">Perbarui kata sandi akun Warga Anda secara berkala.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label class="font-bold block mb-1">Kata Sandi Saat Ini *</label><input id="pw-old-pass" type="password" required placeholder="Sandi saat ini" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
            <div><label class="font-bold block mb-1">Kata Sandi Baru *</label><input id="pw-new-pass" type="password" required minlength="6" placeholder="Min. 6 karakter" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
            <div><label class="font-bold block mb-1">Ulangi Sandi Baru *</label><input id="pw-conf-pass" type="password" required minlength="6" placeholder="Ulangi sandi" class="w-full px-3 py-2 border border-slate-300 rounded-xl"></div>
          </div>
          <button type="submit" class="px-5 py-2.5 bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] text-xs font-extrabold rounded-xl">Ubah Kata Sandi Saya</button>
        </form>
      </div>
    `;
    document.getElementById('form-profil-warga')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await db.updatePendudukProfile(p.id, {
        nama_lengkap: document.getElementById('pw-nama').value,
        no_telepon: document.getElementById('pw-telp').value,
        pekerjaan: document.getElementById('pw-kerja').value,
        dusun: document.getElementById('pw-dusun').value,
        alamat: document.getElementById('pw-alamat').value
      });
      App.showToast("Profil kependudukan berhasil diperbarui.", "success");
    });

    document.getElementById('form-warga-own-pass')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldP = document.getElementById('pw-old-pass')?.value || '';
      const newP = document.getElementById('pw-new-pass')?.value || '';
      const confP = document.getElementById('pw-conf-pass')?.value || '';
      if (newP !== confP) {
        App.showToast('Konfirmasi kata sandi baru tidak cocok.', 'error');
        return;
      }
      const res = await db.changeOwnPassword(oldP, newP);
      if (res.success) {
        App.showToast(res.message, 'success');
        document.getElementById('form-warga-own-pass')?.reset();
      } else {
        App.showToast(res.message, 'error');
      }
    });
  }
};

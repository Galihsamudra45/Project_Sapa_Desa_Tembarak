/**
 * SAPA DESA - Admin Dashboard Controller (assets/js/admin.js)
 */

const Admin = {
  currentTab: 'dashboard',
  monthlyChart: null,
  selectedJenisForReq: null,

  init() {
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-admin-tab');
        this.switchTab(tab);
      });
    });
  },

  async switchTab(tab, extra = null) {
    this.currentTab = tab;
    document.querySelectorAll('.admin-nav-btn').forEach(b => {
      const isActive = b.getAttribute('data-admin-tab') === tab;
      b.classList.toggle('sidebar-nav-active', isActive);
      b.classList.toggle('sidebar-admin-active', isActive);
      b.classList.toggle('text-white', isActive);
      b.classList.toggle('text-blue-100', !isActive);
    });
    App.closeDashboardSidebars();

    const container = document.getElementById('admin-content-area');
    if (!container) return;

    const session = db.getSession();
    if (!session || session.user.role !== 'admin') return;

    const titleMap = {
      dashboard: 'Dashboard Administrasi',
      masuk: 'Pengajuan Surat Masuk',
      verifikasi: 'Verifikasi Pengajuan',
      proses: 'Proses & Penerbitan Surat',
      pengambilan: 'Validasi Pengambilan Surat',
      arsip: 'Arsip Surat Desa',
      jenis: 'Kelola Jenis Surat',
      persyaratan: 'Persyaratan Dokumen',
      pengguna: 'Manajemen Pengguna',
      konten: 'Berita, Pengumuman & Profil',
      wadul: 'Wadul Pak Lurah!!',
      laporan: 'Laporan Pelayanan',
      pengaturan: 'Pengaturan Sistem'
    };
    const topTitleEl = document.getElementById('admin-topbar-title');
    if (topTitleEl) topTitleEl.textContent = titleMap[tab] || 'Panel Administrasi';
    const topNameEl = document.getElementById('admin-topbar-name');
    if (topNameEl) topNameEl.textContent = session.user.nama_lengkap || 'Petugas Desa';
    const topAvatarEl = document.getElementById('admin-topbar-avatar');
    if (topAvatarEl) topAvatarEl.textContent = App.getInitials(session.user.nama_lengkap || 'AD');

    switch (tab) {
      case 'dashboard': await this.renderDashboard(container); break;
      case 'masuk': await this.renderPengajuanMasuk(container); break;
      case 'verifikasi': await this.renderVerifikasi(container, extra?.pengajuanId); break;
      case 'proses': await this.renderProsesSurat(container, extra?.pengajuanId); break;
      case 'pengambilan': await this.renderPengambilan(container); break;
      case 'arsip': await this.renderArsip(container); break;
      case 'jenis': await this.renderJenisSurat(container); break;
      case 'persyaratan': await this.renderPersyaratan(container); break;
      case 'pengguna': await this.renderPengguna(container); break;
      case 'konten': await this.renderKonten(container); break;
      case 'wadul': await this.renderWadul(container); break;
      case 'laporan': await this.renderLaporan(container); break;
      case 'pengaturan': await this.renderPengaturan(container); break;
    }
    App.refreshIcons();
  },

  async renderDashboard(container) {
    const [all, wadulList] = await Promise.all([db.getPengajuanList(), db.getPengaduan()]);
    const count = (st) => all.filter(x => x.status === st).length;
    const terbitCount = all.filter(x => ['Terbit Digital', 'Siap Diambil', 'Selesai'].includes(x.status)).length;

    container.innerHTML = `
      <div class="space-y-6 motion-activity">
        <div class="relative overflow-hidden bg-gradient-to-br from-[#0B2559] via-[#103274] to-[#1C5DDC] text-white rounded-2xl p-6 sm:p-7 shadow-lg flex flex-wrap items-center justify-between gap-4 border border-blue-900/20">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[10px] font-extrabold uppercase tracking-wider">Panel Petugas &amp; Admin</span>
            <h1 class="text-xl sm:text-2xl font-extrabold">Ringkasan <span class="highlight-motion-gold">Pelayanan Administrasi</span></h1>
            <p class="text-xs text-blue-100">Pantau pengajuan surat masuk, verifikasi berkas, penerbitan TTE, dan laporan Wadul Pak Lurah.</p>
          </div>
          <span class="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/15 text-[#FEB52B] border border-white/20 inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-[#FEB52B] animate-pulse"></span>
            ${db.isSupabaseActive() ? 'Terhubung: Supabase PostgreSQL' : 'Portal Resmi Aktif (Database Lokal)'}
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-[#0B2559]"><p class="text-[11px] font-medium text-slate-500">Total Surat</p><p class="text-2xl font-extrabold text-[#0B2559] mt-1">${all.length}</p></div>
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-[#1C5DDC]"><p class="text-[11px] font-medium text-slate-500">Baru (Diajukan)</p><p class="text-2xl font-extrabold text-[#1C5DDC] mt-1">${count('Diajukan')}</p></div>
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-[#FEB52B]"><p class="text-[11px] font-medium text-slate-500">Diverifikasi</p><p class="text-2xl font-extrabold text-[#D97706] mt-1">${count('Sedang Diverifikasi')}</p></div>
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-[#F59E0B]"><p class="text-[11px] font-medium text-slate-500">Perlu Revisi</p><p class="text-2xl font-extrabold text-[#B45309] mt-1">${count('Perlu Revisi')}</p></div>
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-sky-500"><p class="text-[11px] font-medium text-slate-500">Diproses</p><p class="text-2xl font-extrabold text-[#0284C7] mt-1">${count('Diproses') + count('Menunggu Persetujuan')}</p></div>
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-[#0B2559]"><p class="text-[11px] font-medium text-slate-500">Diterbitkan</p><p class="text-2xl font-extrabold text-[#1C5DDC] mt-1">${terbitCount}</p></div>
          <div class="gov-card gov-card-hover p-4 border-t-2 border-t-[#FEB52B]"><p class="text-[11px] font-medium text-slate-500">Wadul Masuk</p><p class="text-2xl font-extrabold text-[#0B2559] mt-1">${wadulList.length}</p></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 gov-card p-5 sm:p-6">
            <h2 class="font-extrabold text-sm text-[#0B2559] mb-4 pb-2.5 border-b border-slate-100"><span class="highlight-underline">Grafik Pengajuan Bulanan</span></h2>
            <div class="h-60"><canvas id="admin-monthly-chart"></canvas></div>
          </div>
          <div class="lg:col-span-7 gov-card p-5 sm:p-6">
            <div class="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100">
              <h2 class="font-extrabold text-sm text-[#0B2559]"><span class="highlight-underline">Daftar Pengajuan Terbaru</span></h2>
              <button onclick="Admin.switchTab('masuk')" class="text-xs font-bold text-[#1C5DDC] hover:underline inline-flex items-center gap-1">Lihat Semua <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
            </div>
            <div class="space-y-2.5">
              ${all.length === 0 ? `
                <div class="p-6 rounded-xl bg-slate-50 border border-slate-200/80 text-center text-xs text-slate-500">
                  Belum ada pengajuan surat masuk.
                </div>
              ` : all.slice(0, 5).map(p => `
                <div class="p-3.5 rounded-xl border border-slate-200/80 hover:border-[#1C5DDC] hover:bg-[#EFF6FF]/40 flex flex-wrap items-center justify-between gap-2 text-xs transition">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono font-bold text-[#1C5DDC]">${p.nomor_tiket}</span>
                      <span class="font-bold text-[#0B2559]">${p.penduduk?.nama_lengkap || '-'}</span>
                    </div>
                    <p class="text-slate-500 mt-0.5">${p.jenis_surat?.nama_surat || '-'} • ${p.metode_pengambilan === 'fisik' ? 'Fisik' : 'Digital (TTE)'}</p>
                  </div>
                  <div class="flex items-center gap-1.5">
                    ${App.renderStatusBadge(p.status)}
                    <button onclick="Admin.notifyWargaWa('${p.id}')" title="Kirim Notif WA ke Pemohon" class="px-2.5 py-1.5 bg-[#EFF6FF] hover:bg-blue-100 text-[#1C5DDC] font-bold rounded-xl transition">WA</button>
                    <button onclick="Admin.switchTab('verifikasi', { pengajuanId: '${p.id}' })" class="px-3 py-1.5 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] font-bold rounded-xl transition">Periksa</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    // Render chart berdasarkan data pengajuan riil per bulan
    const ctx = document.getElementById('admin-monthly-chart');
    if (ctx && window.Chart) {
      if (this.monthlyChart) this.monthlyChart.destroy();
      const { labels, counts } = this.buildMonthlySubmissionSeries(all, 6);
      const peak = Math.max(0, ...counts);
      this.monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Pengajuan Surat',
            data: counts,
            backgroundColor: '#1C5DDC',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
              suggestedMax: Math.max(4, peak + 1),
              ticks: { stepSize: 1, precision: 0 }
            }
          }
        }
      });
    }
  },

  buildMonthlySubmissionSeries(pengajuanList = [], numMonths = 6, refDate = new Date()) {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const buckets = [];
    const indexByKey = {};

    for (let i = numMonths - 1; i >= 0; i--) {
      const dt = new Date(refDate.getFullYear(), refDate.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      indexByKey[key] = buckets.length;
      buckets.push({ key, label: monthNames[dt.getMonth()], count: 0 });
    }

    (pengajuanList || []).forEach(p => {
      if (!p?.tanggal_diajukan) return;
      const d = new Date(p.tanggal_diajukan);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (Object.prototype.hasOwnProperty.call(indexByKey, key)) {
        buckets[indexByKey[key]].count += 1;
      }
    });

    return {
      labels: buckets.map(b => b.label),
      counts: buckets.map(b => b.count)
    };
  },

  async renderPengajuanMasuk(container) {
    const jenisList = await db.getJenisSurat(false);
    container.innerHTML = `
      <div class="space-y-5">
        <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Pengajuan Surat Masuk</h1>
        <div class="gov-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <input id="adm-filter-q" type="text" placeholder="Cari tiket / nama / NIK..." class="px-3 py-2 border border-slate-300 rounded-xl">
          <input id="adm-filter-tgl" type="date" class="px-3 py-2 border border-slate-300 rounded-xl">
          <select id="adm-filter-jenis" class="px-3 py-2 border border-slate-300 rounded-xl bg-white">
            <option value="semua">Semua Jenis Surat</option>
            ${jenisList.map(j => `<option value="${j.id}">${j.nama_surat}</option>`).join('')}
          </select>
          <select id="adm-filter-status" class="px-3 py-2 border border-slate-300 rounded-xl bg-white">
            <option value="semua">Semua Status</option>
            ${STATUS_SURAT.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>
        <div id="adm-masuk-table-wrap" class="gov-card overflow-x-auto"></div>
      </div>
    `;

    const refreshTable = async () => {
      const list = await db.getPengajuanList({
        search: document.getElementById('adm-filter-q').value,
        tanggal: document.getElementById('adm-filter-tgl').value,
        jenis_surat_id: document.getElementById('adm-filter-jenis').value,
        status: document.getElementById('adm-filter-status').value
      });
      document.getElementById('adm-masuk-table-wrap').innerHTML = `
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-[#64748B]">
            <tr><th class="p-3.5">Tiket</th><th class="p-3.5">Pemohon</th><th class="p-3.5">Jenis Surat</th><th class="p-3.5">Metode</th><th class="p-3.5">Status</th><th class="p-3.5 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${list.length === 0 ? `<tr><td colspan="6" class="p-8 text-center text-[#64748B]">Tidak ada pengajuan sesuai filter.</td></tr>` : list.map(p => `
              <tr class="hover:bg-slate-50">
                <td class="p-3.5 font-mono font-bold text-[#2563EB]">${p.nomor_tiket}</td>
                <td class="p-3.5"><div class="font-bold">${p.penduduk?.nama_lengkap || '-'}</div><div class="text-[11px] text-[#64748B]">NIK: ${p.penduduk?.nik || '-'}</div></td>
                <td class="p-3.5">${p.jenis_surat?.nama_surat || '-'}</td>
                <td class="p-3.5">${p.metode_pengambilan === 'fisik' ? 'Fisik' : 'Nonfisik'}</td>
                <td class="p-3.5">${App.renderStatusBadge(p.status)}</td>
                <td class="p-3.5 text-right space-x-1 whitespace-nowrap">
                  <button onclick="Admin.notifyWargaWa('${p.id}')" title="Kirim Notif Status via WhatsApp" class="px-2.5 py-1 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] font-bold rounded-lg">Notif WA</button>
                  <button onclick="Admin.switchTab('verifikasi', { pengajuanId: '${p.id}' })" class="px-2.5 py-1 bg-[#EFF6FF] text-[#1C5DDC] font-bold rounded-lg">Verifikasi</button>
                  <button onclick="Admin.switchTab('proses', { pengajuanId: '${p.id}' })" class="px-2.5 py-1 bg-[#0B2559] text-white font-bold rounded-lg">Proses</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    };

    ['adm-filter-q', 'adm-filter-tgl', 'adm-filter-jenis', 'adm-filter-status'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', refreshTable);
      document.getElementById(id)?.addEventListener('change', refreshTable);
    });
    await refreshTable();
  },

  async renderVerifikasi(container, selectedId = null) {
    const all = await db.getPengajuanList();
    const active = all.find(p => p.id === selectedId) || all.find(p => ['Diajukan', 'Sedang Diverifikasi', 'Perlu Revisi'].includes(p.status)) || all[0];
    if (!active) {
      container.innerHTML = `<div class="gov-card p-8 text-center text-xs text-[#64748B]">Belum ada pengajuan untuk diverifikasi.</div>`;
      return;
    }

    container.innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Verifikasi Data & Dokumen</h1>
          <select id="verif-select-pgj" class="px-3.5 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-white">
            ${all.map(p => `<option value="${p.id}" ${p.id === active.id ? 'selected' : ''}>${p.nomor_tiket} - ${p.penduduk?.nama_lengkap} (${p.status})</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-5">
            <div class="gov-card p-5 space-y-3">
              <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 class="font-bold text-sm text-[#1E3A8A]">Identitas Pemohon & Data Formulir</h2>
                ${App.renderStatusBadge(active.status)}
              </div>
              <div class="grid grid-cols-2 gap-3 text-xs">
                <div><span class="text-[#64748B]">Nama:</span> <strong>${active.penduduk?.nama_lengkap || '-'}</strong></div>
                <div><span class="text-[#64748B]">NIK:</span> <strong>${active.penduduk?.nik || '-'}</strong></div>
                <div><span class="text-[#64748B]">No. KK:</span> <strong>${active.penduduk?.no_kk || '-'}</strong></div>
                <div><span class="text-[#64748B]">Alamat:</span> <strong>${active.penduduk?.alamat || '-'}</strong></div>
              </div>
              <div class="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                ${Object.entries(active.data_formulir || {}).map(([k, v]) => `
                  <div class="p-2.5 rounded-lg bg-slate-50"><span class="text-[#64748B] capitalize block">${k.replace(/_/g, ' ')}</span><strong class="text-[#1E293B]">${v || '-'}</strong></div>
                `).join('')}
              </div>
            </div>

            <div class="gov-card p-5 space-y-3">
              <h2 class="font-bold text-sm text-[#1E3A8A]">Dokumen Persyaratan (${(active.dokumen || []).length})</h2>
              ${(active.dokumen || []).length === 0 ? `<p class="text-xs text-[#64748B]">Tidak ada dokumen terlampir.</p>` : active.dokumen.map(d => `
                <div class="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <p class="font-bold text-[#1E293B]">${d.nama_dokumen} <span class="text-[#64748B]">(v${d.versi})</span></p>
                    <p class="text-[11px] text-[#64748B]">${d.nama_file} • ${Math.round((d.ukuran_bytes || 0) / 1024)} KB</p>
                  </div>
                  <button onclick="Admin.previewDoc('${d.id}')" class="px-3 py-1.5 bg-[#EFF6FF] text-[#2563EB] font-bold rounded-lg">Preview</button>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="gov-card p-5 space-y-4 h-fit">
            <h2 class="font-bold text-sm text-[#0B2559]">Keputusan Verifikasi</h2>
            <textarea id="verif-catatan" rows="4" placeholder="Tulis catatan verifikasi, instruksi revisi, atau alasan penolakan..." class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl">${active.catatan_petugas || ''}</textarea>
            <div class="space-y-2">
              <button onclick="Admin.aksiVerifikasi('${active.id}', 'Diproses')" class="w-full py-2.5 bg-[#1C5DDC] hover:bg-[#0B2559] text-white text-xs font-bold rounded-xl">Setujui Verifikasi &rarr; Diproses</button>
              <button onclick="Admin.aksiVerifikasi('${active.id}', 'Sedang Diverifikasi')" class="w-full py-2 bg-[#EFF6FF] text-[#1C5DDC] text-xs font-bold rounded-xl">Tandai Sedang Diverifikasi</button>
              <button onclick="Admin.aksiVerifikasi('${active.id}', 'Perlu Revisi')" class="w-full py-2.5 bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] text-xs font-extrabold rounded-xl">Minta Revisi Dokumen</button>
              <button onclick="Admin.aksiVerifikasi('${active.id}', 'Ditolak')" class="w-full py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold rounded-xl">Tolak Pengajuan</button>
            </div>
            <div class="pt-3 border-t border-slate-100 space-y-2">
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-500">WA Pemohon:</span>
                <strong class="text-[#0B2559]">${active.penduduk?.no_telepon || 'Belum terisi'}</strong>
              </div>
              <button type="button" onclick="Admin.notifyWargaWa('${active.id}')" class="w-full py-2 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] border border-amber-300 text-xs font-extrabold rounded-xl inline-flex items-center justify-center gap-1.5 transition">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i> Kirim Notif WA Status Saat Ini
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('verif-select-pgj')?.addEventListener('change', (e) => {
      this.switchTab('verifikasi', { pengajuanId: e.target.value });
    });
  },

  previewDoc(dokId) {
    const store = db.getStore();
    const dok = store.dokumen_pengajuan.find(d => d.id === dokId);
    if (!dok) return;
    if (dok.data_url && dok.mime_type?.startsWith('image/')) {
      App.openModal(dok.nama_dokumen, `<img src="${dok.data_url}" class="max-h-[70vh] mx-auto rounded-lg border">`);
    } else if (dok.data_url && dok.mime_type === 'application/pdf') {
      App.openModal(dok.nama_dokumen, `<iframe src="${dok.data_url}" class="w-full h-[70vh] rounded-lg border"></iframe>`);
    } else {
      App.openModal(dok.nama_dokumen, `<div class="p-4 bg-slate-50 rounded-xl text-xs space-y-2"><p><strong>Nama File:</strong> ${dok.nama_file}</p><p><strong>Ukuran:</strong> ${Math.round((dok.ukuran_bytes || 0) / 1024)} KB</p><p class="text-[#64748B]">Preview langsung tersedia untuk dokumen yang baru diunggah atau melalui Signed URL Supabase Storage.</p></div>`);
    }
  },

  async aksiVerifikasi(pengajuanId, statusBaru) {
    const catatan = document.getElementById('verif-catatan')?.value.trim() || '';
    if ((statusBaru === 'Perlu Revisi' || statusBaru === 'Ditolak') && !catatan) {
      App.showToast("Harap isi catatan revisi atau alasan penolakan.", "warning");
      return;
    }
    const sess = db.getSession();
    const updated = await db.updateStatusPengajuan(pengajuanId, statusBaru, catatan, sess?.user?.nama_lengkap);
    App.showWaNotifToast({
      title: `Status Diubah: ${statusBaru}`,
      summary: `Kirim pembaruan status ke WhatsApp ${updated?.penduduk?.nama_lengkap || 'Pemohon'}.`,
      pengajuan: updated,
      direction: 'to_warga',
      statusOverride: statusBaru,
      actionLabel: 'Kirim Notif WA'
    });
    if (statusBaru === 'Diproses') {
      await this.switchTab('proses', { pengajuanId });
    } else {
      await this.switchTab('verifikasi', { pengajuanId });
    }
    if (statusBaru === 'Perlu Revisi' || statusBaru === 'Ditolak') {
      await App.openSuratWaNotifModal(updated, {
        direction: 'to_warga',
        allowPhoneEdit: true,
        statusOverride: statusBaru,
        title: `Notif WA ${statusBaru} — ${updated?.nomor_tiket || ''}`,
        subtitle: `Beritahukan status "${statusBaru}" dan catatan petugas ke WhatsApp pemohon agar segera ditindaklanjuti.`
      });
    }
  },

  async renderProsesSurat(container, selectedId = null) {
    const all = await db.getPengajuanList();
    const candidates = all.filter(p => ['Diproses', 'Menunggu Persetujuan', 'Disetujui', 'Sedang Diverifikasi', 'Diajukan'].includes(p.status));
    const active = all.find(p => p.id === selectedId) || candidates[0] || all[0];
    if (!active) {
      container.innerHTML = `<div class="gov-card p-8 text-center text-xs text-[#64748B]">Belum ada pengajuan untuk diproses.</div>`;
      return;
    }

    const [profil, kontak, templates, perangkat] = await Promise.all([
      db.getProfilDesa(),
      db.getKontakDesa(),
      db.getTemplateSurat(active.jenis_surat_id),
      db.getPerangkatDesa()
    ]);

    const kadesRecord = perangkat.find(x => (x.jabatan || '').toLowerCase().includes('kepala desa'));
    const sekdesRecord = perangkat.find(x => (x.jabatan || '').toLowerCase().includes('sekretaris desa'));
    const namaDesa = profil?.nama_desa || "Desa Tembarak";

    const tpl = templates[0] || {
      id: null,
      kode_klasifikasi: "470",
      penandatangan_jabatan: `Kepala ${namaDesa}`,
      penandatangan_nama: kadesRecord?.nama || profil?.nama_kades || "Johan Harmoko",
      penandatangan_nip: kadesRecord?.nip || "",
      konten_template: "Yang bertanda tangan di bawah ini Kepala Desa Tembarak menerangkan bahwa:\n\nNama Lengkap : {{nama_lengkap}}\nNIK : {{nik}}\nAlamat : {{alamat}}\n\nSurat keterangan ini dibuat untuk keperluan: {{keperluan}}.\n\nDemikian surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya."
    };

    const dateKeys = new Set([
      "tanggal_lahir", "tanggal_lahir_bayi", "tanggal_wafat",
      "rencana_tanggal_nikah", "tanggal_hilang", "tanggal_kegiatan"
    ]);
    const mergePlaceholders = (raw) => {
      let text = String(raw || "");
      const merged = { ...active.penduduk, ...active.data_formulir, keperluan: active.keperluan };
      Object.entries(merged).forEach(([k, v]) => {
        let val = v || "-";
        if (dateKeys.has(k) && v) {
          val = PdfQrHelper.formatIndonesianDate(v);
        }
        text = text.replaceAll(`{{${k}}}`, val);
      });
      return text;
    };

    const isNonFisik = active.metode_pengambilan !== 'fisik';
    const existingSurat = active.surat_terbit;
    const defaultNomor = existingSurat?.nomor_surat || `${tpl.kode_klasifikasi || '470'}/${String(all.length + 10).padStart(3, '0')}/411.308.08/XI/2026`;
    const defaultJudul = existingSurat?.judul_surat || active.jenis_surat?.nama_surat || "SURAT KETERANGAN";
    const defaultKontenPlain = existingSurat?.konten_final || mergePlaceholders(tpl.konten_template);
    const defaultTgl = existingSurat?.tanggal_terbit || new Date().toISOString().split('T')[0];

    // Untuk Non-Fisik: langsung TTE Kepala Desa; Untuk Fisik: kosong tanpa TTD (TTD basah di kantor)
    const defaultTtdNama = isNonFisik
      ? (existingSurat?.penandatangan_nama || profil?.nama_kades || kadesRecord?.nama || "Johan Harmoko")
      : (existingSurat?.penandatangan_nama || profil?.nama_kades || kadesRecord?.nama || tpl.penandatangan_nama);
    const defaultTtdJab = isNonFisik
      ? (existingSurat?.penandatangan_jabatan || `Kepala ${namaDesa}`)
      : (existingSurat?.penandatangan_jabatan || `Kepala ${namaDesa}`);
    const defaultTtdNip = existingSurat?.penandatangan_nip !== undefined
      ? existingSurat.penandatangan_nip
      : (isNonFisik ? (kadesRecord?.nip || "") : (kadesRecord?.nip || ""));

    const baseFormat = PdfQrHelper.getDefaultFormatOptions(profil, kontak);
    const initFormat = PdfQrHelper.mergeFormatOptions(baseFormat, existingSurat?.format_surat);
    const initHtml = existingSurat?.konten_html
      ? PdfQrHelper.sanitizeRichHtml(existingSurat.konten_html)
      : PdfQrHelper.autoFormatToRichHtml(defaultKontenPlain, initFormat);

    this._editorState = {
      pengajuan: active,
      tplId: tpl.id || '',
      profil,
      kontak,
      isNonFisik,
      zoom: 95,
      kontenHtml: initHtml,
      formatOpts: initFormat
    };

    const syncKontenFromDom = () => {
      const ed = document.getElementById('word-editor-body');
      if (ed) {
        this._editorState.kontenHtml = PdfQrHelper.sanitizeRichHtml(ed.innerHTML);
      }
    };

    let qrDebounceTimer = null;
    const renderTteQrInEditor = () => {
      const nomor = document.getElementById('prs-nomor')?.value || defaultNomor;
      const tgl = document.getElementById('prs-tgl')?.value || defaultTgl;
      const ttdNama = document.getElementById('prs-ttd-nama')?.value || defaultTtdNama;
      PdfQrHelper.renderPaperQrs('preview-tte-qr', active, {
        nomor_surat: nomor,
        tanggal_terbit: tgl,
        penandatangan_nama: ttdNama
      }, this._editorState.profil, isNonFisik);
    };

    const renderLivePaper = (preserveDomBody = true) => {
      if (preserveDomBody) syncKontenFromDom();
      const wrap = document.getElementById('live-letter-preview-wrap');
      if (!wrap) return;

      const nomor = document.getElementById('prs-nomor')?.value || defaultNomor;
      const tgl = document.getElementById('prs-tgl')?.value || defaultTgl;
      const judul = document.getElementById('prs-judul')?.value || defaultJudul;
      const ttdNama = document.getElementById('prs-ttd-nama')?.value || '';
      const ttdJab = document.getElementById('prs-ttd-jab')?.value || '';
      const ttdNip = document.getElementById('prs-ttd-nip')?.value || '';

      wrap.innerHTML = PdfQrHelper.buildLetterPreviewHtml({
        profil: this._editorState.profil,
        kontak: this._editorState.kontak,
        pengajuan: active,
        nomorSurat: nomor,
        tanggalTerbit: tgl,
        judulSurat: judul,
        konten: PdfQrHelper.htmlToPlainText(this._editorState.kontenHtml, true),
        kontenHtml: this._editorState.kontenHtml,
        ttdJabatan: ttdJab,
        ttdNama,
        ttdNip,
        formatOpts: this._editorState.formatOpts,
        qrContainerId: 'preview-tte-qr',
        editable: true,
        showWetGuide: true
      });

      const zoomScale = (this._editorState.zoom || 95) / 100;
      const paperEl = wrap.querySelector('.letter-paper');
      if (paperEl) {
        paperEl.style.transform = zoomScale !== 1 ? `scale(${zoomScale})` : '';
        paperEl.style.transformOrigin = 'top center';
        paperEl.style.marginBottom = zoomScale < 1 ? `-${Math.round((1 - zoomScale) * 180)}px` : '';
      }

      const bodyEl = document.getElementById('word-editor-body');
      if (bodyEl) {
        bodyEl.addEventListener('input', () => {
          this._editorState.kontenHtml = bodyEl.innerHTML;
        });
      }

      renderTteQrInEditor();
    };

    const chipData = [
      { label: 'Nama Warga', val: active.penduduk?.nama_lengkap || '-' },
      { label: 'NIK', val: active.penduduk?.nik || '-' },
      { label: 'No. KK', val: active.penduduk?.no_kk || '-' },
      { label: 'TTL', val: `${active.penduduk?.tempat_lahir || '-'}, ${PdfQrHelper.formatIndonesianDate(active.penduduk?.tanggal_lahir)}` },
      { label: 'Alamat', val: `${active.penduduk?.alamat || '-'} RT ${active.penduduk?.rt || '001'}/RW ${active.penduduk?.rw || '001'}` },
      { label: 'Keperluan', val: active.keperluan || '-' }
    ];

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Proses, Format Word &amp; Penerbitan Surat</h1>
            <p class="text-xs text-[#64748B] mt-0.5">Edit surat langsung di lembar dokumen bergaya Microsoft Word lengkap dengan Kop Logo Desa dan TTE otomatis.</p>
          </div>
          <select id="proses-select-pgj" class="px-3.5 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-white">
            ${all.map(p => `<option value="${p.id}" ${p.id === active.id ? 'selected' : ''}>${p.nomor_tiket} - ${p.penduduk?.nama_lengkap} (${p.metode_pengambilan === 'fisik' ? 'Fisik' : 'Nonfisik'}) • ${p.status}</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <!-- PANEL KIRI: METADATA, KOP LOGO & PENGATURAN TTD / TTE -->
          <div class="xl:col-span-4 space-y-4 text-xs">
            <div class="gov-card p-4 space-y-3.5">
              <div class="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <span class="font-bold text-sm text-[#1E3A8A]">Pengaturan Surat</span>
                ${App.renderStatusBadge(active.status)}
              </div>

              <!-- STATUS TTD BERDASARKAN METODE PENGAMBILAN -->
              <div class="p-3 rounded-xl border ${isNonFisik ? 'bg-[#EFF6FF] border-blue-200 text-[#1E3A8A]' : 'bg-amber-50 border-amber-300 text-amber-950'} flex items-start gap-2.5">
                <i data-lucide="${isNonFisik ? 'qr-code' : 'pen-tool'}" class="w-4 h-4 mt-0.5 flex-shrink-0"></i>
                <div>
                  <p class="font-bold">${isNonFisik ? 'Permintaan Nonfisik — TTE Barcode Kepala Desa' : 'Permintaan Fisik — Tanpa TTD Digital'}</p>
                  <p class="text-[11px] opacity-90 mt-0.5 leading-relaxed">
                    ${isNonFisik
                      ? 'Surat langsung dilengkapi Barcode/QR TTE Kepala Desa dan dapat diterbitkan secara digital.'
                      : 'Dokumen dicetak tanpa tanda tangan / tanpa barcode agar dapat ditandatangani basah & distempel di Kantor Desa.'}
                  </p>
                </div>
              </div>

              <div class="space-y-2.5">
                <div>
                  <label class="font-bold block mb-1">Judul Surat *</label>
                  <input id="prs-judul" type="text" value="${PdfQrHelper.escapeAttr(defaultJudul)}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold">
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label class="font-bold block mb-1">Nomor Surat *</label>
                    <input id="prs-nomor" type="text" value="${PdfQrHelper.escapeAttr(defaultNomor)}" class="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-[11px]">
                  </div>
                  <div>
                    <label class="font-bold block mb-1">Tanggal Terbit *</label>
                    <input id="prs-tgl" type="date" value="${defaultTgl}" class="w-full px-3 py-2 border border-slate-300 rounded-xl">
                  </div>
                </div>
              </div>
            </div>

            <!-- KOP SURAT & LOGO DESA -->
            <details class="gov-card p-4 text-xs group" open>
              <summary class="font-bold text-sm text-[#1E3A8A] cursor-pointer flex items-center justify-between list-none">
                <span class="flex items-center gap-2"><i data-lucide="landmark" class="w-4 h-4 text-[#2563EB]"></i> Kop Surat &amp; Logo Desa</span>
                <span class="text-[11px] font-semibold text-[#2563EB] group-open:hidden">Atur</span>
              </summary>
              <div class="space-y-2.5 mt-3 pt-3 border-t border-slate-100">
                <div class="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div id="kop-logo-thumb" class="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1 flex-shrink-0">
                    ${PdfQrHelper.getLogoSvg("w-10 h-10", profil?.logo_url, "thumbLogo")}
                  </div>
                  <div class="flex-1 min-w-0 space-y-1">
                    <p class="font-bold text-[11px] text-[#1E293B]">Logo Instansi Kop Surat</p>
                    <div class="flex flex-wrap gap-1.5">
                      <label class="px-2.5 py-1 bg-[#2563EB] hover:bg-[#1E3A8A] text-white font-bold rounded-lg cursor-pointer text-[11px]">
                        Ganti Logo
                        <input id="inp-upload-logo" type="file" accept="image/png,image/jpeg,image/svg+xml" class="hidden">
                      </label>
                      <button type="button" id="btn-reset-logo" class="px-2.5 py-1 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg text-[11px]">Logo Default</button>
                    </div>
                  </div>
                </div>

                <div><label class="font-semibold block mb-0.5 text-[11px]">Baris 1 (Pemerintah Kab/Kota)</label><input id="kop-instansi-1" type="text" value="${PdfQrHelper.escapeAttr(initFormat.kop.instansi1)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-[11px]"></div>
                <div><label class="font-semibold block mb-0.5 text-[11px]">Baris 2 (Kecamatan)</label><input id="kop-instansi-2" type="text" value="${PdfQrHelper.escapeAttr(initFormat.kop.instansi2)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-[11px]"></div>
                <div><label class="font-semibold block mb-0.5 text-[11px]">Baris 3 (Nama Pemerintah Desa)</label><input id="kop-instansi-3" type="text" value="${PdfQrHelper.escapeAttr(initFormat.kop.instansi3)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-[11px] font-bold"></div>
                <div><label class="font-semibold block mb-0.5 text-[11px]">Alamat Kantor Desa</label><input id="kop-alamat" type="text" value="${PdfQrHelper.escapeAttr(initFormat.kop.alamat)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-[11px]"></div>
                <div><label class="font-semibold block mb-0.5 text-[11px]">Kontak / Email Kop</label><input id="kop-kontak" type="text" value="${PdfQrHelper.escapeAttr(initFormat.kop.kontak)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-[11px]"></div>
              </div>
            </details>

            <!-- PENANDATANGAN & TTE -->
            <div class="gov-card p-4 space-y-2.5">
              <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                <span class="font-bold text-sm text-[#1E3A8A]">Penandatangan &amp; TTE</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isNonFisik ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}">
                  ${isNonFisik ? 'TTE Barcode Kades' : 'Tanpa TTD (Basah)'}
                </span>
              </div>

              ${!isNonFisik ? `
                <div class="flex gap-1.5">
                  <button type="button" id="btn-preset-kades" class="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-[11px]">Kepala Desa</button>
                  <button type="button" id="btn-preset-sekdes" class="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-[11px]">a.n. Sekdes</button>
                </div>
              ` : ''}

              <div><label class="font-semibold block mb-0.5 text-[11px]">Jabatan Penandatangan</label><input id="prs-ttd-jab" type="text" value="${PdfQrHelper.escapeAttr(defaultTtdJab)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"></div>
              <div><label class="font-semibold block mb-0.5 text-[11px]">Nama Penandatangan</label><input id="prs-ttd-nama" type="text" value="${PdfQrHelper.escapeAttr(defaultTtdNama)}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-semibold"></div>
              <div><label class="font-semibold block mb-0.5 text-[11px]">NIP (Opsional)</label><input id="prs-ttd-nip" type="text" value="${PdfQrHelper.escapeAttr(defaultTtdNip)}" placeholder="Kosongkan jika tanpa NIP" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"></div>
            </div>

            <!-- SISIPKAN VARIABEL WARGA CEPAT -->
            <div class="gov-card p-4 space-y-2">
              <p class="font-bold text-xs text-[#1E3A8A]">Sisipkan Data Pemohon ke Kursor</p>
              <div class="flex flex-wrap gap-1.5">
                ${chipData.map(c => `
                  <button type="button" data-insert-text="${PdfQrHelper.escapeAttr(c.val)}" class="insert-chip-btn px-2 py-1 rounded-lg bg-[#EFF6FF] hover:bg-blue-100 text-[#1E3A8A] font-semibold text-[11px] border border-blue-200">
                    + ${c.label}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- AKSI PENERBITAN -->
            <div class="gov-card p-4 space-y-2.5">
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="Admin.simpanDraft('${active.id}', '${tpl.id || ''}')" class="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-[#1E293B] font-bold rounded-xl">Simpan Draft</button>
                <button type="button" id="btn-preview-full-surat" class="py-2 px-3 bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] font-bold rounded-xl">Pratinjau Penuh</button>
              </div>
              ${!isNonFisik && active.jenis_surat?.butuh_persetujuan && active.status !== 'Disetujui' && active.status !== 'Siap Diambil' ? `
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" onclick="Admin.ajukanPersetujuan('${active.id}')" class="py-2 px-2 bg-[#0B2559] text-white font-bold rounded-xl text-[11px]">Menunggu Persetujuan</button>
                  <button type="button" onclick="Admin.setujuiPejabat('${active.id}')" class="py-2 px-2 bg-[#FEB52B] text-[#0B2559] font-extrabold rounded-xl text-[11px]">Tandai Disetujui</button>
                </div>
              ` : ''}
              <button type="button" onclick="Admin.terbitkanSekarang('${active.id}', '${tpl.id || ''}')" class="w-full py-2.5 px-4 bg-[#1C5DDC] hover:bg-[#0B2559] text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2">
                <i data-lucide="${isNonFisik ? 'badge-check' : 'printer'}" class="w-4 h-4"></i>
                ${isNonFisik ? 'TTE Barcode Kepala Desa & Terbitkan' : 'Terbitkan & Buat Kode Pengambilan'}
              </button>
              <div class="grid grid-cols-2 gap-2 pt-1">
                <button type="button" id="btn-print-live" class="py-2 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-[#0B2559] font-bold rounded-xl flex items-center justify-center gap-1.5">
                  <i data-lucide="printer" class="w-3.5 h-3.5"></i> Cetak
                </button>
                <button type="button" id="btn-pdf-live" class="py-2 px-3 bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold rounded-xl flex items-center justify-center gap-1.5">
                  <i data-lucide="download" class="w-3.5 h-3.5 text-[#FEB52B]"></i> Unduh PDF
                </button>
              </div>
              <button type="button" onclick="Admin.notifyWargaWa('${active.id}')" class="w-full py-2 px-3 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] border border-amber-300 font-extrabold rounded-xl flex items-center justify-center gap-1.5">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i> Kirim Notif WA Status ke Pemohon
              </button>
            </div>
          </div>

          <!-- PANEL KANAN: RIBBON WORD + KERTAS A4/F4 WYSIWYG -->
          <div class="xl:col-span-8 space-y-3">
            <!-- MICROSOFT WORD-LIKE RIBBON TOOLBAR -->
            <div class="word-ribbon space-y-2">
              <div class="flex flex-wrap items-center gap-1">
                <button type="button" data-cmd="undo" title="Undo" class="word-tb-btn word-exec-btn">↶ Undo</button>
                <button type="button" data-cmd="redo" title="Redo" class="word-tb-btn word-exec-btn">↷ Redo</button>
                <span class="w-px h-5 bg-slate-300 mx-1"></span>

                <select id="wb-font" title="Jenis Font" class="px-2 py-1 text-[11px] font-semibold border border-slate-300 rounded-lg bg-white">
                  <option value="times" ${initFormat.fontFamily === 'times' ? 'selected' : ''}>Times New Roman</option>
                  <option value="georgia" ${initFormat.fontFamily === 'georgia' ? 'selected' : ''}>Georgia</option>
                  <option value="arial" ${initFormat.fontFamily === 'arial' ? 'selected' : ''}>Arial</option>
                </select>
                <select id="wb-size" title="Ukuran Huruf" class="px-2 py-1 text-[11px] font-semibold border border-slate-300 rounded-lg bg-white">
                  ${[10, 11, 12, 13, 14].map(s => `<option value="${s}" ${Number(initFormat.fontSizePt) === s ? 'selected' : ''}>${s} pt</option>`).join('')}
                </select>
                <select id="wb-spacing" title="Spasi Baris" class="px-2 py-1 text-[11px] font-semibold border border-slate-300 rounded-lg bg-white">
                  ${[1.15, 1.5, 1.8, 2.0].map(sp => `<option value="${sp}" ${Number(initFormat.lineHeight) === sp ? 'selected' : ''}>Spasi ${sp}</option>`).join('')}
                </select>
                <span class="w-px h-5 bg-slate-300 mx-1"></span>

                <button type="button" data-cmd="bold" title="Tebal (Ctrl+B)" class="word-tb-btn word-exec-btn font-extrabold px-2.5">B</button>
                <button type="button" data-cmd="italic" title="Miring (Ctrl+I)" class="word-tb-btn word-exec-btn italic font-serif px-2.5">I</button>
                <button type="button" data-cmd="underline" title="Garis Bawah (Ctrl+U)" class="word-tb-btn word-exec-btn underline px-2.5">U</button>
                <span class="w-px h-5 bg-slate-300 mx-1"></span>

                <button type="button" data-cmd="justifyLeft" data-align="left" title="Rata Kiri" class="word-tb-btn word-exec-btn">Kiri</button>
                <button type="button" data-cmd="justifyCenter" data-align="center" title="Rata Tengah" class="word-tb-btn word-exec-btn">Tengah</button>
                <button type="button" data-cmd="justifyRight" data-align="right" title="Rata Kanan" class="word-tb-btn word-exec-btn">Kanan</button>
                <button type="button" data-cmd="justifyFull" data-align="justify" title="Rata Kanan-Kiri (Justify)" class="word-tb-btn word-exec-btn is-active">Justify</button>
                <span class="w-px h-5 bg-slate-300 mx-1"></span>

                <button type="button" data-cmd="insertUnorderedList" title="Daftar Bullet" class="word-tb-btn word-exec-btn">• List</button>
                <button type="button" data-cmd="insertOrderedList" title="Daftar Bernomor" class="word-tb-btn word-exec-btn">1. List</button>
                <button type="button" data-cmd="outdent" title="Kurangi Indent" class="word-tb-btn word-exec-btn">⇤</button>
                <button type="button" data-cmd="indent" title="Tambah Indent" class="word-tb-btn word-exec-btn">⇥</button>
              </div>

              <div class="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-200">
                <button type="button" id="wb-tidy" class="word-tb-btn bg-[#EFF6FF] border border-blue-300 text-[#1E3A8A] font-bold hover:bg-blue-100">
                  ✨ Rapikan Format Surat
                </button>
                <button type="button" id="wb-add-kv" class="word-tb-btn bg-white border border-slate-300 text-slate-800">
                  + Baris Data ( : )
                </button>
                <button type="button" id="wb-add-para" class="word-tb-btn bg-white border border-slate-300 text-slate-800">
                  + Paragraf
                </button>
                <button type="button" id="wb-toggle-indent" class="word-tb-btn ${initFormat.firstLineIndent ? 'is-active' : 'bg-white border border-slate-300'}">
                  Tab Paragraf
                </button>
                <button type="button" id="wb-reset-tpl" class="word-tb-btn text-amber-800 bg-amber-50 border border-amber-200">
                  Reset Template
                </button>

                <div class="flex items-center gap-1.5 ml-auto text-[11px]">
                  <select id="wb-paper" title="Ukuran Kertas" class="px-2 py-1 font-semibold border border-slate-300 rounded-lg bg-white">
                    <option value="a4" ${initFormat.paperSize === 'a4' ? 'selected' : ''}>Kertas A4</option>
                    <option value="f4" ${initFormat.paperSize === 'f4' ? 'selected' : ''}>Kertas F4</option>
                  </select>
                  <select id="wb-margin" title="Margin Kertas" class="px-2 py-1 font-semibold border border-slate-300 rounded-lg bg-white">
                    <option value="normal" ${initFormat.marginPreset === 'normal' ? 'selected' : ''}>Margin Normal</option>
                    <option value="narrow" ${initFormat.marginPreset === 'narrow' ? 'selected' : ''}>Margin Sempit</option>
                    <option value="wide" ${initFormat.marginPreset === 'wide' ? 'selected' : ''}>Margin Lebar</option>
                  </select>
                  <select id="wb-zoom" title="Zoom Tampilan" class="px-2 py-1 font-semibold border border-slate-300 rounded-lg bg-white">
                    <option value="80">80%</option>
                    <option value="95" selected>95%</option>
                    <option value="100">100%</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- KANVAS KERTAS WORD INTERAKTIF -->
            <div class="word-workspace-bg">
              <div class="flex items-center justify-between text-[11px] text-slate-600 font-medium mb-2 px-1">
                <span>Klik langsung pada isi surat di bawah untuk mengedit seperti Microsoft Word</span>
                <span class="font-bold text-[#1E3A8A]">${isNonFisik ? 'TTE Barcode Kepala Desa Aktif' : 'Tanpa TTD / Tanpa Barcode (TTD Basah di Kantor)'}</span>
              </div>
              <div id="live-letter-preview-wrap"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    renderLivePaper(false);

    // Prevent toolbar buttons from stealing selection focus in contenteditable
    container.querySelectorAll('.word-exec-btn, #wb-add-kv, #wb-add-para, #wb-tidy, .insert-chip-btn').forEach(btn => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
    });

    const focusEditorEndIfNeeded = () => {
      const ed = document.getElementById('word-editor-body');
      if (!ed) return null;
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !ed.contains(sel.anchorNode)) {
        ed.focus();
      }
      return ed;
    };

    // Rich formatting commands
    container.querySelectorAll('.word-exec-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ed = focusEditorEndIfNeeded();
        if (!ed) return;
        const cmd = btn.getAttribute('data-cmd');
        const alignVal = btn.getAttribute('data-align');
        document.execCommand(cmd, false, null);
        if (alignVal) {
          this._editorState.formatOpts.defaultAlign = alignVal;
          container.querySelectorAll('.word-exec-btn[data-align]').forEach(b => b.classList.toggle('is-active', b === btn));
        }
        syncKontenFromDom();
      });
    });

    // Insert aligned Label : Value row
    document.getElementById('wb-add-kv')?.addEventListener('click', () => {
      const ed = focusEditorEndIfNeeded();
      if (!ed) return;
      const sel = window.getSelection();
      const anchorEl = sel?.anchorNode?.nodeType === Node.ELEMENT_NODE ? sel.anchorNode : sel?.anchorNode?.parentElement;
      const existingTr = anchorEl?.closest('tr');
      const newTr = document.createElement('tr');
      newTr.innerHTML = `<td class="kv-label">Keterangan</td><td class="kv-sep">:</td><td class="kv-val">Isi data</td>`;

      if (existingTr && existingTr.closest('table.surat-kv-table')) {
        existingTr.after(newTr);
      } else {
        const tbl = document.createElement('table');
        tbl.className = 'surat-kv-table';
        const tbody = document.createElement('tbody');
        tbody.appendChild(newTr);
        tbl.appendChild(tbody);
        if (sel && sel.rangeCount && ed.contains(sel.anchorNode)) {
          const range = sel.getRangeAt(0);
          range.collapse(false);
          range.insertNode(tbl);
        } else {
          ed.appendChild(tbl);
        }
      }

      // Focus the new label cell
      const labelCell = newTr.querySelector('.kv-label');
      if (labelCell && window.getSelection) {
        const r = document.createRange();
        r.selectNodeContents(labelCell);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
      }
      syncKontenFromDom();
    });

    // Insert new paragraph
    document.getElementById('wb-add-para')?.addEventListener('click', () => {
      const ed = focusEditorEndIfNeeded();
      if (!ed) return;
      const p = document.createElement('p');
      p.style.textAlign = this._editorState.formatOpts.defaultAlign || 'justify';
      if (this._editorState.formatOpts.firstLineIndent) p.style.textIndent = '2.2em';
      p.textContent = 'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.';
      ed.appendChild(p);
      syncKontenFromDom();
    });

    // Insert citizen data chip at cursor
    container.querySelectorAll('.insert-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const ed = focusEditorEndIfNeeded();
        if (!ed) return;
        const val = btn.getAttribute('data-insert-text') || '';
        document.execCommand('insertText', false, val);
        syncKontenFromDom();
      });
    });

    // Auto-tidy / Rapikan Surat
    document.getElementById('wb-tidy')?.addEventListener('click', () => {
      syncKontenFromDom();
      this._editorState.kontenHtml = PdfQrHelper.tidyEditorHtml(
        this._editorState.kontenHtml,
        this._editorState.formatOpts
      );
      renderLivePaper(false);
      App.showToast('Format surat berhasil dirapikan (margin, spasi, paragraf & titik dua sejajar).', 'success');
    });

    // Toggle first-line paragraph indent
    document.getElementById('wb-toggle-indent')?.addEventListener('click', (e) => {
      syncKontenFromDom();
      const next = !this._editorState.formatOpts.firstLineIndent;
      this._editorState.formatOpts.firstLineIndent = next;
      e.currentTarget.classList.toggle('is-active', next);
      this._editorState.kontenHtml = PdfQrHelper.tidyEditorHtml(
        this._editorState.kontenHtml,
        this._editorState.formatOpts
      );
      renderLivePaper(false);
    });

    // Reset Template
    document.getElementById('wb-reset-tpl')?.addEventListener('click', () => {
      const plain = mergePlaceholders(tpl.konten_template);
      this._editorState.kontenHtml = PdfQrHelper.autoFormatToRichHtml(plain, this._editorState.formatOpts);
      renderLivePaper(false);
      App.showToast('Isi surat dikembalikan ke template resmi.', 'info');
    });

    // Ribbon selects (font, size, spacing, paper, margin, zoom)
    const bindFormatSelect = (id, key, isNum = false) => {
      document.getElementById(id)?.addEventListener('change', (e) => {
        this._editorState.formatOpts[key] = isNum ? Number(e.target.value) : e.target.value;
        renderLivePaper(true);
      });
    };
    bindFormatSelect('wb-font', 'fontFamily');
    bindFormatSelect('wb-size', 'fontSizePt', true);
    bindFormatSelect('wb-spacing', 'lineHeight', true);
    bindFormatSelect('wb-paper', 'paperSize');
    bindFormatSelect('wb-margin', 'marginPreset');
    document.getElementById('wb-zoom')?.addEventListener('change', (e) => {
      this._editorState.zoom = Number(e.target.value);
      renderLivePaper(true);
    });

    // Kop inputs & Logo Upload
    ['kop-instansi-1', 'kop-instansi-2', 'kop-instansi-3', 'kop-alamat', 'kop-kontak'].forEach((id, idx) => {
      const keys = ['instansi1', 'instansi2', 'instansi3', 'alamat', 'kontak'];
      document.getElementById(id)?.addEventListener('input', (e) => {
        this._editorState.formatOpts.kop[keys[idx]] = e.target.value;
        renderLivePaper(true);
      });
    });

    document.getElementById('inp-upload-logo')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 1024 * 1024) {
        App.showToast('Ukuran logo maksimal 1 MB.', 'warning');
        return;
      }
      const dataUrl = await db.fileToDataUrl(file);
      const updated = await db.saveProfilDesa({ logo_url: dataUrl });
      this._editorState.profil = updated;
      PdfQrHelper._logoCache = {};
      const thumb = document.getElementById('kop-logo-thumb');
      if (thumb) thumb.innerHTML = PdfQrHelper.getLogoSvg("w-10 h-10", dataUrl, "thumbLogo");
      renderLivePaper(true);
      App.showToast('Logo Kop Surat berhasil diperbarui.', 'success');
    });

    document.getElementById('btn-reset-logo')?.addEventListener('click', async () => {
      const updated = await db.saveProfilDesa({ logo_url: null });
      this._editorState.profil = updated;
      PdfQrHelper._logoCache = {};
      const thumb = document.getElementById('kop-logo-thumb');
      if (thumb) thumb.innerHTML = PdfQrHelper.getLogoSvg("w-10 h-10", null, "thumbLogo");
      renderLivePaper(true);
      App.showToast('Logo dikembalikan ke lambang resmi default.', 'info');
    });

    // Signer presets (for physical letters)
    document.getElementById('btn-preset-kades')?.addEventListener('click', () => {
      document.getElementById('prs-ttd-jab').value = `Kepala ${namaDesa}`;
      document.getElementById('prs-ttd-nama').value = profil?.nama_kades || kadesRecord?.nama || "Johan Harmoko";
      document.getElementById('prs-ttd-nip').value = kadesRecord?.nip || "";
      renderLivePaper(true);
    });
    document.getElementById('btn-preset-sekdes')?.addEventListener('click', () => {
      document.getElementById('prs-ttd-jab').value = `a.n. Kepala ${namaDesa}\nSekretaris Desa`;
      document.getElementById('prs-ttd-nama').value = sekdesRecord?.nama || "Siti Aminah, S.AP";
      document.getElementById('prs-ttd-nip').value = sekdesRecord?.nip || "19820415 200801 2 011";
      renderLivePaper(true);
    });

    // Fast header updates without wiping editor cursor
    document.getElementById('prs-nomor')?.addEventListener('input', (e) => {
      const el = document.getElementById('preview-nomor-surat');
      if (el) el.textContent = `Nomor: ${e.target.value || '-'}`;
      clearTimeout(qrDebounceTimer);
      qrDebounceTimer = setTimeout(renderTteQrInEditor, 160);
    });
    document.getElementById('prs-judul')?.addEventListener('input', (e) => {
      const el = document.getElementById('preview-judul-surat');
      if (el) el.textContent = e.target.value || active.jenis_surat?.nama_surat || 'SURAT KETERANGAN';
    });
    ['prs-tgl', 'prs-ttd-nama', 'prs-ttd-jab', 'prs-ttd-nip'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', () => renderLivePaper(true));
    });

    // Preview Modal, Print, PDF
    const buildLiveDraftOverrides = () => {
      const payload = this.collectSuratPayload(tpl.id || '');
      return {
        allowDraft: true,
        suratTerbit: payload,
        formatOpts: payload.format_surat,
        ttdJabatan: payload.penandatangan_jabatan,
        ttdNama: payload.penandatangan_nama,
        ttdNip: payload.penandatangan_nip
      };
    };

    document.getElementById('btn-preview-full-surat')?.addEventListener('click', () => {
      const payload = this.collectSuratPayload(tpl.id || '');
      const html = PdfQrHelper.buildLetterPreviewHtml({
        profil: this._editorState.profil,
        kontak: this._editorState.kontak,
        pengajuan: active,
        nomorSurat: payload.nomor_surat,
        tanggalTerbit: payload.tanggal_terbit,
        judulSurat: payload.judul_surat,
        konten: payload.konten_final,
        kontenHtml: payload.konten_html,
        ttdJabatan: payload.penandatangan_jabatan,
        ttdNama: payload.penandatangan_nama,
        ttdNip: payload.penandatangan_nip,
        formatOpts: payload.format_surat,
        qrContainerId: 'modal-tte-qr',
        editable: false,
        showWetGuide: false
      });
      App.openModal(`Pratinjau Resmi — ${payload.judul_surat}`, html);
      PdfQrHelper.renderPaperQrs('modal-tte-qr', active, payload, this._editorState.profil, isNonFisik);
    });

    document.getElementById('btn-print-live')?.addEventListener('click', () => {
      PdfQrHelper.printLetter(active, buildLiveDraftOverrides());
    });
    document.getElementById('btn-pdf-live')?.addEventListener('click', () => {
      PdfQrHelper.downloadSuratPdf(active, buildLiveDraftOverrides());
    });

    document.getElementById('proses-select-pgj')?.addEventListener('change', (e) => {
      this.switchTab('proses', { pengajuanId: e.target.value });
    });
  },

  collectSuratPayload(tplId) {
    const ed = document.getElementById('word-editor-body');
    const rawHtml = ed ? ed.innerHTML : (this._editorState?.kontenHtml || '');
    const kontenHtml = PdfQrHelper.sanitizeRichHtml(rawHtml);
    const kontenPlain = PdfQrHelper.htmlToPlainText(kontenHtml, true);
    const formatOpts = JSON.parse(JSON.stringify(this._editorState?.formatOpts || {}));
    const isNonFisik = this._editorState?.isNonFisik !== false;

    return {
      template_id: tplId || null,
      judul_surat: document.getElementById('prs-judul')?.value?.trim() || '',
      nomor_surat: document.getElementById('prs-nomor')?.value?.trim() || '',
      tanggal_terbit: document.getElementById('prs-tgl')?.value || '',
      konten_final: kontenPlain,
      konten_html: kontenHtml,
      format_surat: formatOpts,
      tte_aktif: isNonFisik,
      penandatangan_nama: document.getElementById('prs-ttd-nama')?.value?.trim() || '',
      penandatangan_jabatan: document.getElementById('prs-ttd-jab')?.value?.trim() || '',
      penandatangan_nip: document.getElementById('prs-ttd-nip')?.value?.trim() || ''
    };
  },

  async simpanDraft(pengajuanId, tplId) {
    await db.saveDraftSurat(pengajuanId, this.collectSuratPayload(tplId));
    App.showToast("Draft surat berhasil disimpan.", "success");
  },

  async notifyWargaWa(pengajuanId, opts = {}) {
    const p = await db.getPengajuanById(pengajuanId);
    if (!p) {
      App.showToast("Data pengajuan tidak ditemukan.", "error");
      return;
    }
    App.openSuratWaNotifModal(p, {
      direction: 'to_warga',
      allowPhoneEdit: true,
      ...opts
    });
  },

  async ajukanPersetujuan(pengajuanId) {
    const updated = await db.updateStatusPengajuan(pengajuanId, 'Menunggu Persetujuan', 'Menunggu persetujuan pejabat berwenang.', db.getSession()?.user?.nama_lengkap);
    App.showWaNotifToast({
      title: 'Status: Menunggu Persetujuan',
      summary: `Notifikasi status siap dikirim ke WA ${updated?.penduduk?.nama_lengkap || 'Pemohon'}.`,
      pengajuan: updated,
      direction: 'to_warga'
    });
    this.switchTab('proses', { pengajuanId });
  },

  async setujuiPejabat(pengajuanId) {
    const updated = await db.updateStatusPengajuan(pengajuanId, 'Disetujui', 'Telah disetujui oleh pejabat berwenang.', db.getSession()?.user?.nama_lengkap);
    App.showWaNotifToast({
      title: 'Surat Disetujui Pejabat!',
      summary: `Notifikasi persetujuan siap dikirim ke WA ${updated?.penduduk?.nama_lengkap || 'Pemohon'}.`,
      pengajuan: updated,
      direction: 'to_warga'
    });
    this.switchTab('proses', { pengajuanId });
  },

  async terbitkanSekarang(pengajuanId, tplId) {
    try {
      const payload = this.collectSuratPayload(tplId);
      if (!payload.nomor_surat) {
        App.showToast("Nomor surat wajib diisi.", "warning");
        return;
      }
      const res = await db.terbitkanSurat(pengajuanId, payload, db.getSession()?.user?.nama_lengkap);
      const isNonFisik = res?.metode_pengambilan !== 'fisik';
      await this.switchTab('arsip');
      App.showWaNotifToast({
        title: isNonFisik ? 'Surat TTE Resmi Terbit!' : 'Surat Fisik Siap Diambil!',
        summary: `Kirim notif WhatsApp ke ${res?.penduduk?.nama_lengkap || 'Pemohon'}.`,
        pengajuan: res,
        direction: 'to_warga',
        actionLabel: 'Kirim Notif WA'
      });
      await App.openSuratWaNotifModal(res, {
        direction: 'to_warga',
        allowPhoneEdit: true,
        title: isNonFisik ? `Surat TTE Terbit — Kirim Notif WA (${res.nomor_tiket})` : `Surat Siap Diambil — Kirim Notif WA (${res.nomor_tiket})`,
        subtitle: isNonFisik
          ? 'Beritahu pemohon via WhatsApp bahwa surat TTE resmi sudah terbit dan dapat diunduh.'
          : 'Beritahu pemohon via WhatsApp nomor kode pengambilan untuk mengambil surat fisik di kantor desa.'
      });
    } catch (err) {
      App.showToast(err.message, "error");
    }
  },

  async renderPengambilan(container) {
    const all = await db.getPengajuanList();
    const fisikList = all.filter(p => p.metode_pengambilan === 'fisik' && p.kode_pengambilan);

    container.innerHTML = `
      <div class="space-y-6">
        <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Validasi Pengambilan Surat Fisik</h1>
        <div class="gov-card p-6 max-w-2xl space-y-4">
          <h2 class="font-bold text-sm text-[#1E3A8A]">Input / Scan Kode Pengambilan</h2>
          <form id="form-validasi-kode" class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input id="inp-kode-ambil" type="text" required placeholder="Contoh: AMB-2611-8472" class="px-3.5 py-2.5 border border-slate-300 rounded-xl font-mono uppercase">
            <input id="inp-nama-pengambil" type="text" required placeholder="Nama Penerima di Loket" class="px-3.5 py-2.5 border border-slate-300 rounded-xl">
            <button type="submit" class="px-4 py-2.5 bg-[#16A34A] hover:bg-emerald-700 text-white font-bold rounded-xl">Validasi & Serahkan</button>
          </form>
        </div>

        <div class="gov-card overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[#64748B]">
              <tr><th class="p-3.5">Kode Unik</th><th class="p-3.5">Pemohon</th><th class="p-3.5">Jenis Surat</th><th class="p-3.5">Status Ambil</th><th class="p-3.5">Petugas / Waktu</th><th class="p-3.5 text-right">WA</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${fisikList.map(p => `
                <tr>
                  <td class="p-3.5 font-mono font-bold text-[#1C5DDC]">${p.kode_pengambilan.kode_unik}</td>
                  <td class="p-3.5 font-semibold">${p.penduduk?.nama_lengkap || '-'}</td>
                  <td class="p-3.5">${p.jenis_surat?.nama_surat || '-'}</td>
                  <td class="p-3.5">${p.kode_pengambilan.status_pengambilan === 'sudah_diambil' ? '<span class="badge-status status-selesai">Sudah Diambil</span>' : '<span class="badge-status status-siap">Belum Diambil</span>'}</td>
                  <td class="p-3.5 text-[#64748B]">${p.kode_pengambilan.waktu_diambil ? `${p.kode_pengambilan.nama_petugas_validasi} (${new Date(p.kode_pengambilan.waktu_diambil).toLocaleString('id-ID')})` : '-'}</td>
                  <td class="p-3.5 text-right"><button type="button" onclick="Admin.notifyWargaWa('${p.id}')" class="px-2.5 py-1 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] font-bold rounded-lg">Notif WA</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('form-validasi-kode')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const kode = document.getElementById('inp-kode-ambil').value;
      const penerima = document.getElementById('inp-nama-pengambil').value;
      const res = await db.validasiPenyerahanKode(kode, penerima, db.getSession()?.user?.nama_lengkap);
      if (res.success && res.pengajuan) {
        await this.switchTab('pengambilan');
        App.showWaNotifToast({
          title: `Serah Terima Selesai (${res.pengajuan.nomor_tiket})`,
          summary: res.message,
          pengajuan: res.pengajuan,
          direction: 'to_warga',
          actionLabel: 'Kirim Notif WA'
        });
      } else {
        App.showToast(res.message, "error");
      }
    });
  },

  async renderArsip(container) {
    const all = await db.getPengajuanList();
    const arsip = all.filter(p => p.surat_terbit && !p.surat_terbit.status_draft);
    container.innerHTML = `
      <div class="space-y-5">
        <div>
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Arsip Surat Terbit</h1>
          <p class="text-xs text-[#64748B] mt-0.5">Surat nonfisik otomatis ber-TTE Barcode Kepala Desa; surat fisik siap dicetak tanpa TTD untuk tanda tangan basah di kantor.</p>
        </div>
        <div class="gov-card overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[#64748B]">
              <tr><th class="p-3.5">Nomor Surat</th><th class="p-3.5">Pemohon</th><th class="p-3.5">Jenis Surat</th><th class="p-3.5">Metode &amp; TTD</th><th class="p-3.5">Tgl Terbit</th><th class="p-3.5">Status</th><th class="p-3.5 text-right">Aksi</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${arsip.map(p => {
                const nonFisik = p.metode_pengambilan !== 'fisik';
                return `
                <tr>
                  <td class="p-3.5 font-mono font-bold text-[#1E3A8A]">${p.surat_terbit.nomor_surat}</td>
                  <td class="p-3.5 font-semibold">${p.penduduk?.nama_lengkap || '-'}</td>
                  <td class="p-3.5">${p.jenis_surat?.nama_surat || '-'}</td>
                  <td class="p-3.5">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${nonFisik ? 'bg-[#EFF6FF] text-[#1E3A8A]' : 'bg-amber-50 text-amber-800'}">
                      ${nonFisik ? 'Nonfisik • TTE Kades' : 'Fisik • TTD Basah Kantor'}
                    </span>
                  </td>
                  <td class="p-3.5">${PdfQrHelper.formatIndonesianDate(p.surat_terbit.tanggal_terbit)}</td>
                  <td class="p-3.5">${App.renderStatusBadge(p.status)}</td>
                  <td class="p-3.5 text-right space-x-1 whitespace-nowrap">
                    <button onclick="Admin.notifyWargaWa('${p.id}')" class="px-2.5 py-1 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] font-bold rounded-lg">Notif WA</button>
                    <button onclick="Admin.previewArsip('${p.id}')" class="px-2.5 py-1 bg-[#EFF6FF] text-[#1C5DDC] font-bold rounded-lg">Lihat</button>
                    <button onclick="Admin.printArsip('${p.id}')" class="px-2.5 py-1 bg-slate-100 text-[#0B2559] font-bold rounded-lg">Cetak</button>
                    <button onclick="Admin.downloadArsip('${p.id}')" class="px-2.5 py-1 bg-[#0B2559] text-white font-bold rounded-lg">PDF</button>
                  </td>
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  async previewArsip(id) {
    const p = await db.getPengajuanById(id);
    if (!p || !p.surat_terbit) return;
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
      ttdNip: sig.nip,
      formatOpts: st.format_surat,
      qrContainerId: 'arsip-modal-tte-qr',
      editable: false,
      showWetGuide: false
    });
    App.openModal(`Dokumen Resmi — ${st.nomor_surat}`, `
      <div class="space-y-4">
        <div class="flex flex-wrap justify-end gap-2">
          <button onclick="Admin.printArsip('${p.id}')" class="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0B2559] text-xs font-bold rounded-xl">Cetak Surat</button>
          <button onclick="Admin.downloadArsip('${p.id}')" class="px-3.5 py-1.5 bg-[#1C5DDC] hover:bg-[#0B2559] text-white text-xs font-bold rounded-xl">Unduh PDF</button>
        </div>
        <div class="overflow-x-auto">${html}</div>
      </div>
    `);
    PdfQrHelper.renderPaperQrs('arsip-modal-tte-qr', p, st, profil, sig.isNonFisik);
  },

  async printArsip(id) {
    const p = await db.getPengajuanById(id);
    if (p) PdfQrHelper.printLetter(p);
  },

  async downloadArsip(id) {
    const p = await db.getPengajuanById(id);
    if (p) PdfQrHelper.downloadSuratPdf(p);
  },

  async renderJenisSurat(container) {
    const list = await db.getJenisSurat(false);
    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Manajemen Jenis Surat & Field Dinamis</h1>
            <p class="text-xs text-[#64748B]">Perubahan di sini langsung memengaruhi formulir pengajuan warga.</p>
          </div>
          <button onclick="Admin.openJenisModal()" class="px-4 py-2 bg-[#2563EB] text-white text-xs font-bold rounded-xl">+ Tambah Jenis Surat</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${list.map(j => `
            <div class="gov-card p-5 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-mono font-bold text-[#2563EB]">${j.kode_surat}</span>
                <span class="px-2 py-0.5 text-[11px] font-bold rounded ${j.status_aktif ? 'bg-emerald-50 text-[#16A34A]' : 'bg-slate-100 text-slate-500'}">${j.status_aktif ? 'Aktif' : 'Nonaktif'}</span>
              </div>
              <h3 class="font-bold text-sm text-[#1E293B]">${j.nama_surat}</h3>
              <p class="text-xs text-[#64748B]">${(j.form_fields || []).length} Field Formulir • Estimasi: ${j.estimasi_waktu}</p>
              <div class="pt-2 flex gap-2">
                <button onclick="Admin.openJenisModal('${j.id}')" class="px-3 py-1.5 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold rounded-lg">Edit & Atur Field</button>
                <button onclick="Admin.toggleJenisAktif('${j.id}', ${!j.status_aktif})" class="px-3 py-1.5 bg-slate-100 text-xs font-bold rounded-lg">${j.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  async toggleJenisAktif(id, state) {
    const list = await db.getJenisSurat(false);
    const item = list.find(x => x.id === id);
    if (item) {
      item.status_aktif = state;
      await db.saveJenisSurat(item);
      App.showToast(`Layanan ${state ? 'diaktifkan' : 'dinonaktifkan'}.`, "info");
      this.switchTab('jenis');
    }
  },

  async openJenisModal(id = null) {
    const list = await db.getJenisSurat(false);
    const item = id ? list.find(x => x.id === id) : {
      kode_surat: "", nama_surat: "", kategori: "Kependudukan", deskripsi: "", estimasi_waktu: "1 Hari Kerja", butuh_persetujuan: false, status_aktif: true,
      form_fields: [{ name: "keperluan", label: "Keperluan Pengajuan", type: "text", required: true, placeholder: "Contoh: Administrasi" }]
    };

    App.openModal(id ? 'Edit Jenis Surat & Formulir Dinamis' : 'Tambah Jenis Surat Baru', `
      <form id="form-jenis-modal" class="space-y-4 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="font-bold block mb-1">Kode Surat *</label><input id="jm-kode" type="text" required value="${item.kode_surat}" class="w-full px-3 py-2 border rounded-xl"></div>
          <div><label class="font-bold block mb-1">Estimasi Waktu</label><input id="jm-est" type="text" value="${item.estimasi_waktu}" class="w-full px-3 py-2 border rounded-xl"></div>
        </div>
        <div><label class="font-bold block mb-1">Nama Layanan Surat *</label><input id="jm-nama" type="text" required value="${item.nama_surat}" class="w-full px-3 py-2 border rounded-xl"></div>
        <div><label class="font-bold block mb-1">Deskripsi</label><textarea id="jm-desk" rows="2" class="w-full px-3 py-2 border rounded-xl">${item.deskripsi || ''}</textarea></div>
        <label class="inline-flex items-center gap-2 font-semibold"><input id="jm-persetujuan" type="checkbox" ${item.butuh_persetujuan ? 'checked' : ''}> Memerlukan tahap persetujuan pejabat sebelum terbit</label>
        <div>
          <label class="font-bold block mb-1">Konfigurasi Field Formulir (JSON Array)</label>
          <textarea id="jm-fields" rows="6" class="w-full px-3 py-2 border rounded-xl font-mono text-[11px]">${JSON.stringify(item.form_fields || [], null, 2)}</textarea>
          <p class="text-[11px] text-[#64748B] mt-1">Tipe didukung: text, number, date, textarea, select, radio.</p>
        </div>
        <button type="submit" class="w-full py-2.5 bg-[#2563EB] text-white font-bold rounded-xl">Simpan Jenis Surat</button>
      </form>
    `);

    document.getElementById('form-jenis-modal')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      let parsedFields = [];
      try {
        parsedFields = JSON.parse(document.getElementById('jm-fields').value);
      } catch (err) {
        App.showToast("Format JSON field formulir tidak valid.", "error");
        return;
      }
      await db.saveJenisSurat({
        ...item,
        kode_surat: document.getElementById('jm-kode').value.trim().toUpperCase(),
        nama_surat: document.getElementById('jm-nama').value.trim(),
        estimasi_waktu: document.getElementById('jm-est').value.trim(),
        deskripsi: document.getElementById('jm-desk').value.trim(),
        butuh_persetujuan: document.getElementById('jm-persetujuan').checked,
        form_fields: parsedFields
      });
      App.closeModal();
      App.showToast("Jenis surat berhasil disimpan.", "success");
      this.switchTab('jenis');
    });
  },

  async renderPersyaratan(container) {
    const jenisList = await db.getJenisSurat(false);
    if (!this.selectedJenisForReq && jenisList.length) this.selectedJenisForReq = jenisList[0].id;
    const reqs = await db.getPersyaratanSurat(this.selectedJenisForReq);

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Manajemen Persyaratan Dokumen</h1>
          <select id="req-select-jenis" class="px-3.5 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-white">
            ${jenisList.map(j => `<option value="${j.id}" ${j.id === this.selectedJenisForReq ? 'selected' : ''}>${j.nama_surat}</option>`).join('')}
          </select>
        </div>

        <form id="form-add-req" class="gov-card p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
          <div class="sm:col-span-2"><label class="font-bold block mb-1">Nama Dokumen *</label><input id="req-nama" type="text" required placeholder="Contoh: Scan KTP" class="w-full px-3 py-2 border rounded-xl"></div>
          <div><label class="font-bold block mb-1">Format</label><input id="req-format" type="text" value="pdf,jpg,jpeg,png" class="w-full px-3 py-2 border rounded-xl"></div>
          <div><label class="font-bold block mb-1">Maks (KB)</label><input id="req-max" type="number" value="2048" class="w-full px-3 py-2 border rounded-xl"></div>
          <button type="submit" class="py-2 px-4 bg-[#2563EB] text-white font-bold rounded-xl">+ Tambah Syarat</button>
        </form>

        <div class="gov-card divide-y divide-slate-100">
          ${reqs.map(r => `
            <div class="p-4 flex items-center justify-between text-xs">
              <div>
                <p class="font-bold text-[#1E293B]">${r.nama_dokumen} ${r.wajib ? '<span class="text-[#DC2626]">(Wajib)</span>' : '(Opsional)'}</p>
                <p class="text-[#64748B]">Format: ${r.format_diizinkan.toUpperCase()} • Maks: ${r.maks_ukuran_kb} KB</p>
              </div>
              <button onclick="Admin.hapusPersyaratan('${r.id}')" class="px-3 py-1 bg-red-50 text-[#DC2626] font-bold rounded-lg">Hapus</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('req-select-jenis')?.addEventListener('change', (e) => {
      this.selectedJenisForReq = e.target.value;
      this.switchTab('persyaratan');
    });

    document.getElementById('form-add-req')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await db.savePersyaratanSurat({
        jenis_surat_id: this.selectedJenisForReq,
        nama_dokumen: document.getElementById('req-nama').value.trim(),
        format_diizinkan: document.getElementById('req-format').value.trim(),
        maks_ukuran_kb: Number(document.getElementById('req-max').value) || 2048,
        wajib: true
      });
      App.showToast("Persyaratan berhasil ditambahkan.", "success");
      this.switchTab('persyaratan');
    });
  },

  async hapusPersyaratan(id) {
    await db.deletePersyaratanSurat(id);
    App.showToast("Persyaratan dihapus.", "info");
    this.switchTab('persyaratan');
  },

  async renderPengguna(container) {
    const { users, penduduk } = await db.getUsersAndPenduduk();
    this._cachedUsersData = { users, penduduk };
    const sess = db.getSession();
    const wargaCount = users.filter(u => u.role !== 'admin').length;
    const adminCount = users.filter(u => u.role === 'admin').length;
    const aktifCount = users.filter(u => u.status_aktif !== false).length;

    container.innerHTML = `
      <div class="space-y-5 motion-activity">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-extrabold text-[#0B2559]">Manajemen Akun <span class="highlight-motion-gold">Warga &amp; Admin</span></h1>
            <p class="text-xs text-[#64748B] mt-0.5">Kelola akun warga dan petugas desa: tambah akun, edit data kependudukan, ubah sandi, hingga hapus akun.</p>
          </div>
          <button type="button" onclick="Admin.openUserFormModal(null)" class="px-4 py-2.5 bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-xs font-extrabold rounded-xl shadow-sm inline-flex items-center gap-1.5 transition">
            <i data-lucide="user-plus" class="w-4 h-4 text-[#FEB52B]"></i> + Tambah Akun
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="gov-card p-4 border-t-2 border-t-[#0B2559]"><p class="text-[11px] text-slate-500 font-medium">Total Akun</p><p class="text-2xl font-extrabold text-[#0B2559] mt-0.5">${users.length}</p></div>
          <div class="gov-card p-4 border-t-2 border-t-[#1C5DDC]"><p class="text-[11px] text-slate-500 font-medium">Akun Warga</p><p class="text-2xl font-extrabold text-[#1C5DDC] mt-0.5">${wargaCount}</p></div>
          <div class="gov-card p-4 border-t-2 border-t-[#FEB52B]"><p class="text-[11px] text-slate-500 font-medium">Akun Admin / Petugas</p><p class="text-2xl font-extrabold text-[#0B2559] mt-0.5">${adminCount}</p></div>
          <div class="gov-card p-4 border-t-2 border-t-sky-500"><p class="text-[11px] text-slate-500 font-medium">Status Aktif</p><p class="text-2xl font-extrabold text-[#0284C7] mt-0.5">${aktifCount}</p></div>
        </div>

        <div class="gov-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div class="sm:col-span-2">
            <input id="adm-user-q" type="text" placeholder="Cari nama, email, NIK, atau dusun..." class="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white">
          </div>
          <select id="adm-user-role" class="px-3.5 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-[#0B2559]">
            <option value="semua">Semua Role Akun</option>
            <option value="warga">Hanya Warga</option>
            <option value="admin">Hanya Admin / Petugas</option>
          </select>
        </div>

        <div id="adm-users-table-wrap" class="gov-card overflow-x-auto"></div>
      </div>
    `;

    const renderTable = () => {
      const q = (document.getElementById('adm-user-q')?.value || '').trim().toLowerCase();
      const roleFilter = document.getElementById('adm-user-role')?.value || 'semua';
      const filtered = users.filter(u => {
        if (roleFilter !== 'semua' && u.role !== roleFilter) return false;
        if (!q) return true;
        const p = penduduk.find(x => x.user_id === u.id);
        return (
          (u.nama_lengkap || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (p?.nik || '').includes(q) ||
          (p?.dusun || '').toLowerCase().includes(q)
        );
      });

      const wrap = document.getElementById('adm-users-table-wrap');
      if (!wrap) return;
      wrap.innerHTML = `
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-[#64748B]">
            <tr>
              <th class="p-3.5">Pengguna &amp; Status</th>
              <th class="p-3.5">Email &amp; No. WA</th>
              <th class="p-3.5">Role</th>
              <th class="p-3.5">NIK &amp; Dusun</th>
              <th class="p-3.5 text-right">Aksi CRUD</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${filtered.length === 0 ? `<tr><td colspan="5" class="p-8 text-center text-slate-500">Tidak ada akun pengguna yang sesuai filter.</td></tr>` : filtered.map(u => {
              const p = penduduk.find(x => x.user_id === u.id);
              const isSelf = sess?.user?.id === u.id;
              const isAktif = u.status_aktif !== false;
              const isAdmin = u.role === 'admin';
              return `
                <tr class="hover:bg-[#EFF6FF]/40 transition">
                  <td class="p-3.5">
                    <div class="font-bold text-[#0B2559] flex flex-wrap items-center gap-1.5">
                      <span>${PdfQrHelper.escapeHtml(u.nama_lengkap || '-')}</span>
                      ${isSelf ? `<span class="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#0B2559] text-[10px] font-extrabold">Anda</span>` : ''}
                    </div>
                    <span class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isAktif ? 'bg-blue-50 text-[#1C5DDC]' : 'bg-red-50 text-[#DC2626]'}">${isAktif ? 'Aktif' : 'Nonaktif'}</span>
                  </td>
                  <td class="p-3.5">
                    <div class="font-medium text-slate-700">${PdfQrHelper.escapeHtml(u.email)}</div>
                    <div class="text-[11px] text-slate-500">${PdfQrHelper.escapeHtml(p?.no_telepon || '-')}</div>
                  </td>
                  <td class="p-3.5">
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${isAdmin ? 'bg-[#0B2559] text-[#FEB52B]' : 'bg-[#EFF6FF] text-[#1C5DDC]'}">
                      ${isAdmin ? 'Admin' : 'Warga'}
                    </span>
                  </td>
                  <td class="p-3.5">
                    <div class="font-mono text-slate-700">${PdfQrHelper.escapeHtml(p?.nik || '-')}</div>
                    <div class="text-[11px] text-slate-500">${PdfQrHelper.escapeHtml(p?.dusun || '-')}</div>
                  </td>
                  <td class="p-3.5 text-right space-x-1 whitespace-nowrap">
                    <button type="button" onclick="Admin.openUserFormModal('${PdfQrHelper.escapeAttr(u.id)}')" class="px-2.5 py-1 bg-[#EFF6FF] hover:bg-blue-100 text-[#1C5DDC] font-bold rounded-lg">Edit Data</button>
                    <button type="button" onclick="Admin.openUserPasswordModal('${PdfQrHelper.escapeAttr(u.id)}')" class="px-2.5 py-1 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] font-bold rounded-lg">Ubah Sandi</button>
                    ${isSelf
                      ? `<span class="inline-block px-2.5 py-1 text-[11px] text-slate-400 font-medium">Aktif</span>`
                      : `<button type="button" onclick="Admin.confirmDeleteUser('${PdfQrHelper.escapeAttr(u.id)}')" class="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-[#DC2626] font-bold rounded-lg">Hapus</button>`}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    };

    document.getElementById('adm-user-q')?.addEventListener('input', renderTable);
    document.getElementById('adm-user-role')?.addEventListener('change', renderTable);
    renderTable();
  },

  async openUserFormModal(userId = null) {
    const data = this._cachedUsersData || await db.getUsersAndPenduduk();
    const u = userId ? data.users.find(x => x.id === userId) : null;
    const p = userId ? data.penduduk.find(x => x.user_id === userId) : null;
    const isEdit = Boolean(u);
    const curRole = u?.role || 'warga';

    App.openModal(isEdit ? `Edit Akun — ${u.nama_lengkap}` : 'Tambah Akun Warga / Admin Baru', `
      <form id="form-adm-user-crud" class="space-y-4 text-xs motion-activity">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#EFF6FF]/60 border border-blue-100">
          <div>
            <label class="block font-bold text-[#0B2559] mb-1">Role Akun *</label>
            <select id="au-role" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold">
              <option value="warga" ${curRole === 'warga' ? 'selected' : ''}>Warga Desa</option>
              <option value="admin" ${curRole === 'admin' ? 'selected' : ''}>Admin / Petugas Desa</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-[#0B2559] mb-1">Status Akun</label>
            <label class="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-xl cursor-pointer">
              <input id="au-aktif" type="checkbox" ${u?.status_aktif !== false ? 'checked' : ''} class="accent-[#1C5DDC]">
              <span class="font-semibold text-[#0B2559]">Akun Aktif (Dapat Login)</span>
            </label>
          </div>
          <div>
            <label class="block font-bold text-[#0B2559] mb-1">Nama Lengkap *</label>
            <input id="au-nama" type="text" required value="${PdfQrHelper.escapeAttr(u?.nama_lengkap || '')}" placeholder="Nama lengkap & gelar (opsional)" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
          </div>
          <div>
            <label class="block font-bold text-[#0B2559] mb-1">Email Akun *</label>
            <input id="au-email" type="email" required value="${PdfQrHelper.escapeAttr(u?.email || '')}" placeholder="email@contoh.id" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
          </div>
          ${!isEdit ? `
            <div class="sm:col-span-2">
              <label class="block font-bold text-[#0B2559] mb-1">Kata Sandi Awal *</label>
              <input id="au-password" type="password" required minlength="6" placeholder="Minimal 6 karakter" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
          ` : ''}
        </div>

        <div id="au-warga-fields" class="space-y-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 ${curRole === 'admin' && !p ? 'hidden' : ''}">
          <p class="font-extrabold text-[11px] uppercase tracking-wider text-[#1C5DDC]">Data Kependudukan Warga</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">NIK (16 Digit) <span id="au-nik-req" class="text-[#DC2626]">*</span></label>
              <input id="au-nik" type="text" maxlength="16" value="${PdfQrHelper.escapeAttr(p?.nik || '')}" placeholder="16 digit NIK" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
            <div>
              <label class="block font-semibold mb-1">No. KK (16 Digit) <span id="au-kk-req" class="text-[#DC2626]">*</span></label>
              <input id="au-kk" type="text" maxlength="16" value="${PdfQrHelper.escapeAttr(p?.no_kk || '')}" placeholder="16 digit No. KK" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
            <div>
              <label class="block font-semibold mb-1">No. Telepon / WhatsApp</label>
              <input id="au-telp" type="tel" value="${PdfQrHelper.escapeAttr(p?.no_telepon || '')}" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
            <div>
              <label class="block font-semibold mb-1">Pekerjaan</label>
              <input id="au-kerja" type="text" value="${PdfQrHelper.escapeAttr(p?.pekerjaan || '')}" placeholder="Contoh: Pengrajin Tempe / Wiraswasta" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
            <div>
              <label class="block font-semibold mb-1">Dusun</label>
              <input id="au-dusun" type="text" value="${PdfQrHelper.escapeAttr(p?.dusun || 'Tembarak Induk')}" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="block font-semibold mb-1">RT</label><input id="au-rt" type="text" value="${PdfQrHelper.escapeAttr(p?.rt || '001')}" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"></div>
              <div><label class="block font-semibold mb-1">RW</label><input id="au-rw" type="text" value="${PdfQrHelper.escapeAttr(p?.rw || '001')}" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"></div>
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold mb-1">Alamat Lengkap</label>
              <input id="au-alamat" type="text" value="${PdfQrHelper.escapeAttr(p?.alamat || '')}" placeholder="Jalan / Dusun, Desa Tembarak" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="App.closeModal()" class="px-4 py-2 border border-slate-300 text-slate-600 font-bold rounded-xl">Batal</button>
          <button type="submit" class="px-5 py-2 bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-extrabold rounded-xl shadow-sm">${isEdit ? 'Simpan Perubahan Akun' : 'Buat Akun Sekarang'}</button>
        </div>
      </form>
    `);

    const syncRoleFields = () => {
      const roleVal = document.getElementById('au-role')?.value || 'warga';
      const wargaFieldsEl = document.getElementById('au-warga-fields');
      const isWarga = roleVal === 'warga';
      wargaFieldsEl?.classList.toggle('hidden', !isWarga && !p);
      const nikEl = document.getElementById('au-nik');
      const kkEl = document.getElementById('au-kk');
      if (nikEl) nikEl.required = isWarga && (!isEdit || Boolean(p));
      if (kkEl) kkEl.required = isWarga && (!isEdit || Boolean(p));
    };
    document.getElementById('au-role')?.addEventListener('change', syncRoleFields);
    syncRoleFields();

    document.getElementById('form-adm-user-crud')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        role: document.getElementById('au-role').value,
        status_aktif: document.getElementById('au-aktif').checked,
        nama_lengkap: document.getElementById('au-nama').value.trim(),
        email: document.getElementById('au-email').value.trim(),
        password: document.getElementById('au-password')?.value || '',
        nik: document.getElementById('au-nik').value.trim(),
        no_kk: document.getElementById('au-kk').value.trim(),
        no_telepon: document.getElementById('au-telp').value.trim(),
        pekerjaan: document.getElementById('au-kerja').value.trim(),
        dusun: document.getElementById('au-dusun').value.trim(),
        rt: document.getElementById('au-rt').value.trim(),
        rw: document.getElementById('au-rw').value.trim(),
        alamat: document.getElementById('au-alamat').value.trim()
      };

      const res = isEdit
        ? await db.adminUpdateAccount(userId, payload)
        : await db.adminCreateAccount(payload);

      if (res.success) {
        App.closeModal();
        App.showToast(isEdit ? 'Data akun berhasil diperbarui.' : 'Akun baru berhasil dibuat.', 'success');
        await this.switchTab('pengguna');
      } else {
        App.showToast(res.message || 'Gagal menyimpan data akun.', 'error');
      }
    });
  },

  async openUserPasswordModal(userId) {
    const data = this._cachedUsersData || await db.getUsersAndPenduduk();
    const u = data.users.find(x => x.id === userId);
    if (!u) return;
    const sess = db.getSession();
    const isSupa = SupabaseManager.isConfigured();
    const isSelf = sess?.user?.id === u.id;
    const canDirectChange = !isSupa || isSelf;

    App.openModal(`Ubah Kata Sandi — ${u.nama_lengkap}`, `
      <form id="form-adm-user-pass" class="space-y-4 text-xs motion-activity">
        <div class="p-3.5 rounded-2xl bg-[#EFF6FF]/70 border border-blue-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="font-bold text-[#0B2559]">${PdfQrHelper.escapeHtml(u.nama_lengkap)}</p>
            <p class="text-[11px] text-slate-600">${PdfQrHelper.escapeHtml(u.email)}</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${u.role === 'admin' ? 'bg-[#0B2559] text-[#FEB52B]' : 'bg-white text-[#1C5DDC] border border-blue-200'}">${u.role}</span>
        </div>

        ${canDirectChange ? `
          <div>
            <label class="block font-bold text-[#0B2559] mb-1">Kata Sandi Baru *</label>
            <input id="aup-pass-new" type="password" required minlength="6" placeholder="Minimal 6 karakter" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white">
          </div>
          <div>
            <label class="block font-bold text-[#0B2559] mb-1">Konfirmasi Kata Sandi Baru *</label>
            <input id="aup-pass-conf" type="password" required minlength="6" placeholder="Ulangi kata sandi baru" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white">
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="App.closeModal()" class="px-4 py-2 border border-slate-300 text-slate-600 font-bold rounded-xl">Batal</button>
            <button type="submit" class="px-5 py-2 bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-extrabold rounded-xl">Simpan Kata Sandi</button>
          </div>
        ` : `
          <div class="p-3.5 rounded-xl bg-[#FEF3C7] border border-amber-300 text-amber-950 space-y-2">
            <p class="font-bold">Mode Supabase Auth Aktif</p>
            <p class="leading-relaxed">Pada arsitektur Supabase frontend, Admin dapat langsung mengirimkan <strong>Link Reset Kata Sandi Resmi</strong> ke email pengguna (<code>${PdfQrHelper.escapeHtml(u.email)}</code>) agar pengguna tersebut membuat sandi baru, atau mengubah sandinya langsung lewat Dashboard Supabase Authentication.</p>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="App.closeModal()" class="px-4 py-2 border border-slate-300 text-slate-600 font-bold rounded-xl">Tutup</button>
            <button type="button" id="btn-adm-send-reset-email" class="px-5 py-2 bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-extrabold rounded-xl inline-flex items-center gap-1.5">
              <i data-lucide="mail" class="w-3.5 h-3.5 text-[#FEB52B]"></i> Kirim Email Reset Sandi
            </button>
          </div>
        `}
      </form>
    `);

    document.getElementById('form-adm-user-pass')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newP = document.getElementById('aup-pass-new')?.value || '';
      const confP = document.getElementById('aup-pass-conf')?.value || '';
      if (newP !== confP) {
        App.showToast('Konfirmasi kata sandi tidak cocok.', 'error');
        return;
      }
      const res = await db.adminUpdatePassword(userId, newP);
      if (res.success) {
        App.closeModal();
        App.showToast(res.message, 'success');
      } else {
        App.showToast(res.message, 'error', 5500);
      }
    });

    document.getElementById('btn-adm-send-reset-email')?.addEventListener('click', async () => {
      const res = await db.requestPasswordReset({ email: u.email });
      if (res.success) {
        App.closeModal();
        App.showToast(res.message, 'success', 5500);
      } else {
        App.showToast(res.message, 'error');
      }
    });
  },

  async confirmDeleteUser(userId) {
    const data = this._cachedUsersData || await db.getUsersAndPenduduk();
    const u = data.users.find(x => x.id === userId);
    if (!u) return;

    App.openModal('Konfirmasi Hapus Akun', `
      <div class="space-y-4 text-xs motion-activity">
        <div class="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 space-y-1.5">
          <p class="font-extrabold text-sm text-[#DC2626]">Hapus Akun ${PdfQrHelper.escapeHtml(u.role.toUpperCase())}: ${PdfQrHelper.escapeHtml(u.nama_lengkap)}?</p>
          <p>Email: <strong>${PdfQrHelper.escapeHtml(u.email)}</strong></p>
          <p class="text-[11px] text-red-800">Tindakan ini akan menghapus data akun dan profil penduduk terkait secara permanen dari portal.</p>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="App.closeModal()" class="px-4 py-2 border border-slate-300 text-slate-600 font-bold rounded-xl">Batal</button>
          <button type="button" id="btn-confirm-del-user" class="px-5 py-2 bg-[#DC2626] hover:bg-red-700 text-white font-extrabold rounded-xl">Ya, Hapus Akun</button>
        </div>
      </div>
    `);

    document.getElementById('btn-confirm-del-user')?.addEventListener('click', async () => {
      const res = await db.adminDeleteAccount(userId);
      if (res.success) {
        App.closeModal();
        App.showToast(res.message, 'success', 5000);
        await this.switchTab('pengguna');
      } else {
        App.showToast(res.message, 'error', 5000);
      }
    });
  },

  async renderKonten(container) {
    const berita = await db.getBerita();
    const pengumuman = await db.getPengumuman();
    container.innerHTML = `
      <div class="space-y-6">
        <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Berita & Pengumuman Desa</h1>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="gov-card p-5 space-y-3">
            <h2 class="font-bold text-sm text-[#1E3A8A]">Tambah Berita Baru</h2>
            <form id="form-adm-berita" class="space-y-2.5 text-xs">
              <input id="ab-judul" type="text" required placeholder="Judul Berita" class="w-full px-3 py-2 border rounded-xl">
              <input id="ab-kategori" type="text" required placeholder="Kategori (mis. Pemerintahan)" class="w-full px-3 py-2 border rounded-xl">
              <textarea id="ab-konten" rows="3" required placeholder="Isi berita..." class="w-full px-3 py-2 border rounded-xl"></textarea>
              <button type="submit" class="px-4 py-2 bg-[#2563EB] text-white font-bold rounded-xl">Terbitkan Berita</button>
            </form>
            <div class="divide-y divide-slate-100 pt-2">
              ${berita.map(b => `<div class="py-2 flex justify-between items-center text-xs"><span class="font-semibold truncate pr-2">${b.judul}</span><button onclick="Admin.hapusBerita('${b.id}')" class="text-[#DC2626] font-bold">Hapus</button></div>`).join('')}
            </div>
          </div>

          <div class="gov-card p-5 space-y-3">
            <h2 class="font-bold text-sm text-[#1E3A8A]">Tambah Pengumuman</h2>
            <form id="form-adm-pengumuman" class="space-y-2.5 text-xs">
              <input id="ap-judul" type="text" required placeholder="Judul Pengumuman" class="w-full px-3 py-2 border rounded-xl">
              <textarea id="ap-konten" rows="3" required placeholder="Isi pengumuman..." class="w-full px-3 py-2 border rounded-xl"></textarea>
              <button type="submit" class="px-4 py-2 bg-[#2563EB] text-white font-bold rounded-xl">Simpan Pengumuman</button>
            </form>
            <div class="divide-y divide-slate-100 pt-2">
              ${pengumuman.map(p => `<div class="py-2 flex justify-between items-center text-xs"><span class="font-semibold truncate pr-2">${p.judul}</span><button onclick="Admin.hapusPengumuman('${p.id}')" class="text-[#DC2626] font-bold">Hapus</button></div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('form-adm-berita')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await db.saveBerita({
        judul: document.getElementById('ab-judul').value,
        kategori: document.getElementById('ab-kategori').value,
        ringkasan: document.getElementById('ab-konten').value.slice(0, 110) + '...',
        konten: document.getElementById('ab-konten').value,
        gambar_url: "assets/img/tembarak-pelayanan.jpg"
      });
      App.showToast("Berita diterbitkan.", "success");
      this.switchTab('konten');
    });

    document.getElementById('form-adm-pengumuman')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await db.savePengumuman({
        judul: document.getElementById('ap-judul').value,
        konten: document.getElementById('ap-konten').value,
        prioritas: "penting"
      });
      App.showToast("Pengumuman disimpan.", "success");
      this.switchTab('konten');
    });
  },

  async hapusBerita(id) {
    await db.deleteBerita(id);
    this.switchTab('konten');
  },

  async hapusPengumuman(id) {
    await db.deletePengumuman(id);
    this.switchTab('konten');
  },

  async renderLaporan(container) {
    const all = await db.getPengajuanList();
    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Laporan Pelayanan Bulanan</h1>
            <p class="text-xs text-[#64748B]">Rekapitulasi pengajuan dan penerbitan surat siap ekspor ke Excel dan PDF.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="Admin.exportExcel()" class="px-4 py-2 bg-[#16A34A] text-white text-xs font-bold rounded-xl">Ekspor Excel (.xlsx)</button>
            <button onclick="Admin.exportPdf()" class="px-4 py-2 bg-[#DC2626] text-white text-xs font-bold rounded-xl">Ekspor PDF</button>
          </div>
        </div>
        <div class="gov-card overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[#64748B]">
              <tr><th class="p-3.5">Tiket</th><th class="p-3.5">Tanggal</th><th class="p-3.5">Pemohon</th><th class="p-3.5">Jenis Surat</th><th class="p-3.5">No. Surat</th><th class="p-3.5">Status</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${all.map(r => `<tr><td class="p-3.5 font-mono">${r.nomor_tiket}</td><td class="p-3.5">${new Date(r.tanggal_diajukan).toLocaleDateString('id-ID')}</td><td class="p-3.5 font-semibold">${r.penduduk?.nama_lengkap || '-'}</td><td class="p-3.5">${r.jenis_surat?.nama_surat || '-'}</td><td class="p-3.5 font-mono">${r.surat_terbit?.nomor_surat || '-'}</td><td class="p-3.5">${App.renderStatusBadge(r.status)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  async exportExcel() {
    const all = await db.getPengajuanList();
    PdfQrHelper.exportLaporanExcel(all);
  },

  async exportPdf() {
    const all = await db.getPengajuanList();
    PdfQrHelper.exportLaporanPdf(all);
  },

  async renderPengaturan(container) {
    const cfg = SupabaseManager.getConfig();
    container.innerHTML = `
      <div class="max-w-2xl space-y-6">
        <h1 class="text-2xl font-extrabold text-[#1E3A8A]">Pengaturan Sistem & Supabase</h1>
        <form id="form-supabase-cfg" class="gov-card p-6 space-y-4 text-xs">
          <h2 class="font-bold text-sm text-[#1E3A8A]">Koneksi Supabase (PostgreSQL, Auth & Storage)</h2>
          <p class="text-[#64748B]">Hanya masukkan <strong>Project URL</strong> dan <strong>Anon Public Key</strong>. Jangan pernah menaruh Service Role Key di frontend.</p>
          <div><label class="font-bold block mb-1">Supabase Project URL</label><input id="cfg-url" type="url" value="${cfg.url || ''}" placeholder="https://xxxxx.supabase.co" class="w-full px-3 py-2 border rounded-xl"></div>
          <div><label class="font-bold block mb-1">Supabase Anon Public Key</label><input id="cfg-key" type="text" value="${cfg.anonKey || ''}" placeholder="eyJhbGci..." class="w-full px-3 py-2 border rounded-xl"></div>
          <div class="flex gap-2">
            <button type="submit" class="px-4 py-2 bg-[#2563EB] text-white font-bold rounded-xl">Simpan & Hubungkan</button>
            <button type="button" onclick="Admin.testSupabase()" class="px-4 py-2 bg-slate-100 font-bold rounded-xl">Uji Koneksi</button>
          </div>
        </form>
        <form id="form-admin-own-pass" class="gov-card p-6 space-y-4 text-xs">
          <h2 class="font-bold text-sm text-[#0B2559]">Keamanan &amp; Ubah Kata Sandi Akun Saya</h2>
          <p class="text-[#64748B]">Perbarui kata sandi akun Petugas / Admin yang sedang aktif digunakan.</p>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label class="font-bold block mb-1">Kata Sandi Saat Ini *</label><input id="adm-own-old-pass" type="password" required placeholder="Sandi saat ini" class="w-full px-3 py-2 border rounded-xl"></div>
            <div><label class="font-bold block mb-1">Kata Sandi Baru *</label><input id="adm-own-new-pass" type="password" required minlength="6" placeholder="Min. 6 karakter" class="w-full px-3 py-2 border rounded-xl"></div>
            <div><label class="font-bold block mb-1">Ulangi Sandi Baru *</label><input id="adm-own-conf-pass" type="password" required minlength="6" placeholder="Ulangi sandi baru" class="w-full px-3 py-2 border rounded-xl"></div>
          </div>
          <button type="submit" class="px-5 py-2 bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold rounded-xl">Perbarui Kata Sandi Saya</button>
        </form>
        <div class="gov-card p-6 space-y-3 text-xs">
          <h2 class="font-bold text-sm text-[#1E3A8A]">Pemeliharaan Data Portal</h2>
          <button onclick="if(confirm('Kembalikan data portal ke pengaturan awal?')){ db.resetToSampleData(); App.showToast('Data berhasil dikembalikan.', 'info'); Admin.switchTab('dashboard'); }" class="px-4 py-2 bg-red-50 text-[#DC2626] font-bold rounded-xl border border-red-200">Kembalikan Data Awal</button>
        </div>
      </div>
    `;

    document.getElementById('form-supabase-cfg')?.addEventListener('submit', (e) => {
      e.preventDefault();
      SupabaseManager.saveConfig(document.getElementById('cfg-url').value, document.getElementById('cfg-key').value);
      App.showToast("Konfigurasi Supabase disimpan.", "success");
      this.switchTab('pengaturan');
    });

    document.getElementById('form-admin-own-pass')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldP = document.getElementById('adm-own-old-pass')?.value || '';
      const newP = document.getElementById('adm-own-new-pass')?.value || '';
      const confP = document.getElementById('adm-own-conf-pass')?.value || '';
      if (newP !== confP) {
        App.showToast('Konfirmasi kata sandi baru tidak cocok.', 'error');
        return;
      }
      const res = await db.changeOwnPassword(oldP, newP);
      if (res.success) {
        App.showToast(res.message, 'success');
        document.getElementById('form-admin-own-pass')?.reset();
      } else {
        App.showToast(res.message, 'error');
      }
    });
  },

  async renderWadul(container) {
    const list = await db.getPengaduan();
    container.innerHTML = `
      <div class="space-y-6 motion-activity">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-extrabold text-[#0B2559]">Wadul Pak Lurah!! — Pengaduan Masyarakat</h1>
            <p class="text-xs text-slate-500">Tindak lanjuti laporan dan aspirasi warga Desa Tembarak.</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#0B2559] text-xs font-bold">${list.length} Laporan Tercatat</span>
        </div>

        <div class="space-y-4">
          ${list.map(w => `
            <div class="gov-card p-5 space-y-3 text-xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-[#0B2559]">${App.escapeHtml(w.nomor_wadul)}</span>
                  <span class="font-bold text-[#1C5DDC]">${App.escapeHtml(w.kategori)}</span>
                  <span class="text-slate-500">• ${App.escapeHtml(w.dusun)}</span>
                </div>
                <span class="px-2.5 py-1 rounded-full font-bold border ${App.getWadulStatusBadge(w.status)}">${App.escapeHtml(w.status)}</span>
              </div>
              <div>
                <h3 class="font-bold text-sm text-[#111827]">${App.escapeHtml(w.judul)}</h3>
                <p class="text-slate-600 mt-1">${App.escapeHtml(w.isi_laporan)}</p>
                <p class="text-[11px] text-slate-500 mt-1.5">Pelapor: <strong>${App.escapeHtml(w.nama_pelapor)}</strong> (${App.escapeHtml(w.no_hp)})</p>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-3 border-t border-slate-100 items-center">
                <select id="admin-wadul-status-${w.id}" class="md:col-span-3 px-3 py-2 border rounded-xl bg-white font-semibold">
                  ${['Diterima', 'Ditindaklanjuti', 'Selesai'].map(st => `<option value="${st}" ${w.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                </select>
                <input id="admin-wadul-note-${w.id}" type="text" value="${App.escapeHtml(w.tanggapan_desa || '')}" placeholder="Tulis tanggapan resmi Pemerintah Desa..." class="md:col-span-7 px-3 py-2 border rounded-xl">
                <button type="button" onclick="Admin.handleWadulUpdate('${w.id}')" class="md:col-span-2 py-2 px-3 bg-[#1C5DDC] hover:bg-[#0B2559] text-white font-bold rounded-xl">Simpan</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  async handleWadulUpdate(id) {
    const status = document.getElementById(`admin-wadul-status-${id}`)?.value || 'Diterima';
    const note = document.getElementById(`admin-wadul-note-${id}`)?.value || '';
    await db.updatePengaduanStatus(id, status, note);
    App.showToast('Status & tanggapan Wadul Pak Lurah diperbarui.', 'success');
    this.switchTab('wadul');
  },

  async testSupabase() {
    const url = document.getElementById('cfg-url').value;
    const key = document.getElementById('cfg-key').value;
    const res = await SupabaseManager.testConnection(url, key);
    App.showToast(res.message, res.success ? "success" : "error");
  }
};

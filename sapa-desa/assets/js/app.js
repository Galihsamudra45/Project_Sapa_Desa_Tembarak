/**
 * SAPA DESA - Main Application Controller (assets/js/app.js)
 */

const App = {
  currentSection: 'beranda',
  charts: {},
  activeBeritaCategory: 'Semua',
  activeDockBeritaCategory: 'Semua',
  activeLayananCategory: 'Semua',
  activePotensiCategory: 'Semua',
  activeGaleriCategory: 'Semua',
  activeBerandaDock: null,
  selectedPotensiDusunId: 'dusun-induk',
  selectedDataDusunId: 'dusun-induk',
  heroSlideIndex: 0,
  heroSlideTimer: null,
  heroClockTimer: null,
  openedAtWib: null,
  lenis: null,
  agendaCalYear: 2026,
  agendaCalMonth: 11, // 0-indexed: 11 = Desember 2026
  agendaSelectedDate: null,
  agendaFilterMode: 'all',
  _cachedPublicData: null,

  async init() {
    this.initLenis();
    this.setupNavigation();
    this.setupScrollTopButton();
    this.setupAuthForms();
    this.setupHeroSearch();
    this.initHeroSlideshow();
    this.initHeroLiveClock();
    this.initHeroWeather();
    Warga.init();
    Admin.init();

    await this.loadPublicData();
    this.syncSessionView();
    this.handleRouteFromHash();
    this.refreshIcons();

    window.addEventListener('hashchange', () => this.handleRouteFromHash());
    window.addEventListener('sapa-data-updated', () => this.loadPublicData());
    window.addEventListener('sapa-auth-changed', () => this.syncSessionView());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeDashboardSidebars();
    });

    const supaClient = SupabaseManager.getClient();
    if (supaClient?.auth?.onAuthStateChange) {
      supaClient.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
          this.openAuthPage('warga', 'reset');
          this.showToast('Silakan masukkan kata sandi baru Anda.', 'info');
        }
      });
    }
  },

  initLenis() {
    const prefersReduced = typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.Lenis && !prefersReduced) {
      this.lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4
      });
      const raf = (time) => {
        this.lenis?.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  },

  scrollToTop() {
    if (this.lenis) {
      this.lenis.scrollTo(0, { duration: 0.9 });
    } else if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  scrollToElement(el, offset = -76) {
    if (!el) return;
    if (this.lenis) {
      this.lenis.scrollTo(el, { offset, duration: 0.85 });
    } else if (el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  toggleDashboardSidebar(role) {
    const sidebar = document.getElementById(`${role}-sidebar`);
    const backdrop = document.getElementById(`${role}-sidebar-backdrop`);
    if (!sidebar) return;
    const isClosed = sidebar.classList.contains('-translate-x-full');
    this.closeDashboardSidebars();
    if (isClosed) {
      sidebar.classList.remove('-translate-x-full');
      backdrop?.classList.remove('hidden');
    }
  },

  closeDashboardSidebars() {
    ['warga', 'admin'].forEach(role => {
      document.getElementById(`${role}-sidebar`)?.classList.add('-translate-x-full');
      document.getElementById(`${role}-sidebar-backdrop`)?.classList.add('hidden');
    });
  },

  setupScrollTopButton() {
    const btn = document.getElementById('scroll-top-btn');
    if (!btn) return;
    const toggle = () => {
      const show = window.scrollY > 260;
      btn.classList.toggle('opacity-0', !show);
      btn.classList.toggle('pointer-events-none', !show);
      btn.classList.toggle('translate-y-2', !show);
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  },

  setupHeroSearch() {
    document.getElementById('hero-search-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = (document.getElementById('hero-search-input')?.value || '').trim().toLowerCase();
      if (!q) {
        this.navigateTo('layanan');
        return;
      }
      const [jenisList, berita, agenda, pengajuanList] = await Promise.all([
        db.getJenisSurat(true),
        db.getBerita(),
        db.getAgenda(),
        db.getPengajuanList()
      ]);
      const matchLayanan = jenisList.filter(j =>
        j.nama_surat.toLowerCase().includes(q) ||
        j.kode_surat.toLowerCase().includes(q) ||
        (j.deskripsi || '').toLowerCase().includes(q)
      );
      const looksLikeTicketQuery = q.includes('reg-') || /\d{3,}/.test(q);
      const matchTiket = looksLikeTicketQuery
        ? pengajuanList.filter(p => (p.nomor_tiket || '').toLowerCase().includes(q))
        : [];
      const matchBerita = berita.filter(b =>
        b.judul.toLowerCase().includes(q) ||
        (b.ringkasan || '').toLowerCase().includes(q) ||
        (b.kategori || '').toLowerCase().includes(q)
      );
      const matchAgenda = agenda.filter(a =>
        a.judul.toLowerCase().includes(q) ||
        (a.lokasi || '').toLowerCase().includes(q)
      );

      this.openModal(`Hasil Pencarian: "${document.getElementById('hero-search-input').value}"`, `
        <div class="space-y-5 text-xs">
          ${matchTiket.length ? `
            <div class="p-3.5 rounded-2xl bg-[#EFF6FF] border border-blue-200 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <h4 class="font-bold text-sm text-[#0B2559]">Tracking Status Tiket (${matchTiket.length})</h4>
                <span class="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#0B2559] text-[10px] font-bold">Terintegrasi WA</span>
              </div>
              <div class="space-y-2">
                ${matchTiket.map(p => `
                  <div class="p-3 rounded-xl bg-white border border-blue-100 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-mono font-bold text-[#1C5DDC]">${this.escapeHtml(p.nomor_tiket)}</span>
                        ${this.renderStatusBadge(p.status)}
                      </div>
                      <p class="font-bold text-[#0B2559] mt-0.5">${this.escapeHtml(p.jenis_surat?.nama_surat || 'Surat Keterangan')}</p>
                    </div>
                    <button type="button" onclick="App.quickTrackByTiket('${this.escapeAttr(p.nomor_tiket)}')" class="px-3.5 py-2 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold inline-flex items-center gap-1.5">
                      <i data-lucide="radar" class="w-3.5 h-3.5 text-[#FEB52B]"></i> Lacak &amp; Notif WA
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <div>
            <h4 class="font-bold text-sm text-[#1E3A8A] mb-2">Layanan Surat (${matchLayanan.length})</h4>
            ${matchLayanan.length === 0 ? `<p class="text-[#64748B]">Tidak ada layanan surat yang cocok.</p>` : `
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${matchLayanan.map(j => `
                  <div class="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <p class="font-bold text-[#1E293B]">${j.nama_surat}</p>
                      <p class="text-[11px] text-[#64748B]">${j.kategori} • ${j.estimasi_waktu}</p>
                    </div>
                    <button onclick="App.closeModal(); App.openDetailLayanan('${j.id}')" class="px-3 py-1.5 bg-[#2563EB] text-white font-bold rounded-lg">Detail</button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
          <div>
            <h4 class="font-bold text-sm text-[#1E3A8A] mb-2">Berita &amp; Informasi (${matchBerita.length})</h4>
            ${matchBerita.length === 0 ? `<p class="text-[#64748B]">Tidak ada berita yang cocok.</p>` : `
              <div class="space-y-2">
                ${matchBerita.map(b => `
                  <div onclick="App.openBeritaDetail('${b.id}')" class="p-3 rounded-xl border border-slate-200 hover:bg-[#EFF6FF] cursor-pointer">
                    <span class="text-[10px] font-bold text-[#2563EB] uppercase">${b.kategori}</span>
                    <p class="font-bold text-[#1E293B] mt-0.5">${b.judul}</p>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
          <div>
            <h4 class="font-bold text-sm text-[#1E3A8A] mb-2">Agenda Kegiatan (${matchAgenda.length})</h4>
            ${matchAgenda.length === 0 ? `<p class="text-[#64748B]">Tidak ada agenda yang cocok.</p>` : `
              <div class="space-y-2">
                ${matchAgenda.map(a => `
                  <div onclick="App.closeModal(); App.navigateTo('informasi'); App.switchInfoTab('agenda');" class="p-3 rounded-xl border border-slate-200 hover:bg-[#EFF6FF] cursor-pointer">
                    <p class="font-bold text-[#1E293B]">${a.judul}</p>
                    <p class="text-[11px] text-[#64748B]">${PdfQrHelper.formatIndonesianDate(a.tanggal)} • ${a.lokasi}</p>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      `);
    });
  },

  initHeroSlideshow() {
    const slides = Array.from(document.querySelectorAll('.hero-bg-slide'));
    if (!slides.length) return;

    const goToSlide = (idx) => {
      this.heroSlideIndex = (idx + slides.length) % slides.length;
      slides.forEach((img, i) => {
        img.classList.toggle('is-active', i === this.heroSlideIndex);
      });
    };

    if (this.heroSlideTimer) clearInterval(this.heroSlideTimer);
    goToSlide(0);
    this.heroSlideTimer = setInterval(() => {
      goToSlide(this.heroSlideIndex + 1);
    }, 4500);
  },

  toggleHeroPopover(id) {
    if (id === 'mobile-weather-modal') {
      const w = this._lastWeatherData;
      const forecastHtml = document.getElementById('hero-weather-forecast')?.innerHTML || '';
      const temp = document.getElementById('hero-weather-temp')?.textContent || '--°C';
      const summary = document.getElementById('hero-weather-summary')?.textContent || 'Desa Tembarak';
      this.openModal('Cuaca & Ramalan — Desa Tembarak', `
        <div class="space-y-3 text-xs">
          <div class="p-3 rounded-xl bg-[#EFF6FF] flex items-center justify-between">
            <div><div class="font-bold text-[#0B2559]">${summary}</div><div class="text-slate-500">Kec. Kertosono, Kab. Nganjuk</div></div>
            <div class="text-2xl font-extrabold text-[#1C5DDC]">${temp}</div>
          </div>
          <div class="space-y-1.5">${forecastHtml || (w ? '' : 'Memuat ramalan...')}</div>
        </div>
      `);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const willOpen = !el.classList.contains('is-open');
    document.querySelectorAll('.hero-popover').forEach(p => p.classList.remove('is-open'));
    if (willOpen) el.classList.add('is-open');
  },

  getJakartaTimeParts(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).formatToParts(now).reduce((acc, p) => {
      if (p.type !== 'literal') acc[p.type] = p.value;
      return acc;
    }, {});

    const dayMap = { Sun: 'Min', Mon: 'Sen', Tue: 'Sel', Wed: 'Rab', Thu: 'Kam', Fri: 'Jum', Sat: 'Sab' };
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const rawHour = Number(parts.hour);
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = Number(parts.minute);
    const second = Number(parts.second);
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    const ss = String(second).padStart(2, '0');
    const monthIdx = Math.max(0, Number(parts.month) - 1);
    const dayIndo = dayMap[parts.weekday] || parts.weekday;
    const dateLabel = `${dayIndo}, ${Number(parts.day)} ${monthNames[monthIdx]} ${parts.year}`;

    const isWorkday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(parts.weekday);
    const totalMinutes = hour * 60 + minute;
    const isOpen = isWorkday && totalMinutes >= 8 * 60 && totalMinutes < 15 * 60 + 30;

    return {
      isOpen,
      isWorkday,
      timeOnly: `${hh}:${mm}:${ss} WIB`,
      shortTime: `${hh}:${mm} WIB`,
      dateLabel,
      fullClock: `${dateLabel} • ${hh}:${mm}:${ss} WIB`
    };
  },

  initHeroLiveClock() {
    if (!this.openedAtWib) {
      const initParts = this.getJakartaTimeParts(new Date());
      this.openedAtWib = `${initParts.dateLabel}, ${initParts.timeOnly}`;
    }
    if (!this._heroPopoverOutsideBound) {
      this._heroPopoverOutsideBound = true;
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.hero-popover-trigger')) {
          document.querySelectorAll('.hero-popover').forEach(p => p.classList.remove('is-open'));
        }
      });
    }
    this.updateHeroClockStatus();
    if (this.heroClockTimer) clearInterval(this.heroClockTimer);
    this.heroClockTimer = setInterval(() => this.updateHeroClockStatus(), 1000);
  },

  updateHeroClockStatus() {
    const info = this.getJakartaTimeParts(new Date());
    const dot = document.getElementById('hero-service-dot');
    const label = document.getElementById('hero-service-status-label');
    const clock = document.getElementById('hero-live-clock');
    const openedEl = document.getElementById('hero-opened-at');
    const detailBadge = document.getElementById('hero-clock-badge-detail');
    const detailMsg = document.getElementById('hero-service-detail-msg');
    const mobileDot = document.getElementById('mobile-clock-dot');
    const mobileStatus = document.getElementById('mobile-clock-status-label');
    const mobileTime = document.getElementById('mobile-clock-time');

    if (clock) clock.textContent = `${info.dateLabel} • ${info.timeOnly}`;
    if (mobileTime) mobileTime.textContent = info.shortTime;
    if (openedEl) openedEl.textContent = this.openedAtWib || `${info.dateLabel}, ${info.timeOnly}`;

    if (info.isOpen) {
      if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-[#19AE5D] animate-pulse';
      if (label) {
        label.textContent = 'Pelayanan Buka';
        label.className = 'font-extrabold text-emerald-700';
      }
      if (detailBadge) {
        detailBadge.textContent = 'Pelayanan Buka';
        detailBadge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800';
      }
      if (detailMsg) {
        detailMsg.textContent = 'Loket Balai Desa Tembarak sedang buka (Senin–Jumat, 08.00–15.30 WIB). Anda juga dapat mengajukan surat daring sekarang.';
      }
      if (mobileDot) mobileDot.className = 'w-2 h-2 rounded-full bg-[#19AE5D]';
      if (mobileStatus) {
        mobileStatus.textContent = 'Pelayanan Buka';
        mobileStatus.className = 'font-bold text-emerald-700';
      }
    } else {
      if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-[#FC351C]';
      if (label) {
        label.textContent = 'Pelayanan Tutup';
        label.className = 'font-extrabold text-[#DC2626]';
      }
      if (detailBadge) {
        detailBadge.textContent = 'Pelayanan Tutup';
        detailBadge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800';
      }
      if (detailMsg) {
        detailMsg.textContent = 'Loket Balai Desa saat ini tutup (Jam layanan: Senin–Jumat, 08.00–15.30 WIB). Pengajuan surat daring tetap dapat dikirim 24 jam dan diproses di hari kerja.';
      }
      if (mobileDot) mobileDot.className = 'w-2 h-2 rounded-full bg-[#FC351C]';
      if (mobileStatus) {
        mobileStatus.textContent = 'Pelayanan Tutup';
        mobileStatus.className = 'font-bold text-[#DC2626]';
      }
    }
  },

  getWeatherMeta(code) {
    const c = Number(code);
    if (c === 0) return { label: 'Cerah', icon: 'sun', color: 'text-amber-500' };
    if (c === 1 || c === 2) return { label: 'Cerah Berawan', icon: 'cloud-sun', color: 'text-amber-400' };
    if (c === 3 || c === 45 || c === 48) return { label: 'Berawan', icon: 'cloud', color: 'text-slate-400' };
    if (c >= 51 && c <= 57) return { label: 'Gerimis', icon: 'cloud-rain', color: 'text-sky-400' };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) {
      return { label: c === 80 || c === 61 ? 'Hujan Ringan' : 'Hujan', icon: 'cloud-rain', color: 'text-sky-500' };
    }
    if (c >= 95) return { label: 'Hujan Petir', icon: 'cloud-lightning', color: 'text-indigo-500' };
    return { label: 'Berawan', icon: 'cloud-sun', color: 'text-amber-400' };
  },

  async initHeroWeather() {
    const fallback = {
      source: 'Perkiraan Lokal',
      current: { temperature_2m: 29, apparent_temperature: 32, relative_humidity_2m: 78, wind_speed_10m: 9, weather_code: 2 },
      daily: {
        time: ['Hari Ini', 'Besok', 'Lusa'],
        weather_code: [2, 80, 1],
        temperature_2m_max: [32, 31, 33],
        temperature_2m_min: [24, 24, 24],
        precipitation_probability_max: [30, 65, 20]
      }
    };

    try {
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), 6000);
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=-7.6053&longitude=112.1007&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FJakarta&forecast_days=3';
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(tid);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data?.current) throw new Error('Data cuaca tidak lengkap');
      this.renderHeroWeather({ ...data, source: 'Live Open-Meteo' });
    } catch (err) {
      this.renderHeroWeather(fallback);
    }
  },

  renderHeroWeather(data) {
    const cur = data.current || {};
    const daily = data.daily || {};
    const meta = this.getWeatherMeta(cur.weather_code);
    const temp = Math.round(Number(cur.temperature_2m ?? 29));
    const feels = Math.round(Number(cur.apparent_temperature ?? temp));
    const humidity = Math.round(Number(cur.relative_humidity_2m ?? 75));
    const wind = Math.round(Number(cur.wind_speed_10m ?? 8));

    this._lastWeatherData = data;
    const iconWrap = document.getElementById('hero-weather-icon-wrap');
    if (iconWrap) iconWrap.innerHTML = `<i data-lucide="${meta.icon}" class="w-3.5 h-3.5 ${meta.color}"></i>`;
    const tempEl = document.getElementById('hero-weather-temp');
    if (tempEl) tempEl.textContent = `${temp}°C`;
    const sumEl = document.getElementById('hero-weather-summary');
    if (sumEl) sumEl.textContent = `${meta.label} • Tembarak`;
    const mobWeather = document.getElementById('mobile-weather-label');
    if (mobWeather) mobWeather.textContent = `${temp}°C • ${meta.label} • Tembarak`;
    const srcEl = document.getElementById('hero-weather-source');
    if (srcEl) srcEl.textContent = data.source || 'Live';
    const feelsEl = document.getElementById('hero-weather-feels');
    if (feelsEl) feelsEl.textContent = `${feels}°C`;
    const humEl = document.getElementById('hero-weather-humidity');
    if (humEl) humEl.textContent = `${humidity}%`;
    const windEl = document.getElementById('hero-weather-wind');
    if (windEl) windEl.textContent = `${wind} km/j`;

    const forecastEl = document.getElementById('hero-weather-forecast');
    if (forecastEl && Array.isArray(daily.time)) {
      const labels = ['Hari Ini', 'Besok', 'Lusa'];
      forecastEl.innerHTML = daily.time.slice(0, 3).map((dStr, idx) => {
        const dMeta = this.getWeatherMeta(daily.weather_code?.[idx]);
        const tMin = Math.round(Number(daily.temperature_2m_min?.[idx] ?? 24));
        const tMax = Math.round(Number(daily.temperature_2m_max?.[idx] ?? 32));
        const rain = daily.precipitation_probability_max?.[idx];
        let dayName = labels[idx] || dStr;
        if (idx > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dStr)) {
          const dt = new Date(`${dStr}T12:00:00+07:00`);
          dayName = `${labels[idx]} (${dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })})`;
        }
        return `
          <div class="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg bg-slate-50">
            <div class="flex items-center gap-2 min-w-0">
              <i data-lucide="${dMeta.icon}" class="w-4 h-4 ${dMeta.color} flex-shrink-0"></i>
              <div class="min-w-0">
                <div class="font-semibold text-[11px] text-slate-800 truncate">${dayName}</div>
                <div class="text-[10px] text-slate-500">${dMeta.label}${rain !== undefined ? ` • Hujan ${rain}%` : ''}</div>
              </div>
            </div>
            <span class="font-bold text-[11px] text-[#0B2559] whitespace-nowrap">${tMin}–${tMax}°C</span>
          </div>
        `;
      }).join('');
    }
    this.refreshIcons();
  },

  getInitials(nama = '') {
    const clean = String(nama).split(',')[0].trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DS';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  },

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  },

  normalizePhoneDigits(raw = '') {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (digits.startsWith('8')) return '62' + digits;
    return digits;
  },

  normalizeWhatsAppNumber(raw = '') {
    return this.normalizePhoneDigits(raw) || '6285871668132';
  },

  formatWhatsAppDisplay(raw = '') {
    const intl = this.normalizeWhatsAppNumber(raw);
    const local = intl.startsWith('62') ? '0' + intl.slice(2) : intl;
    if (local.length === 12) return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
    if (local.length === 11) return `${local.slice(0, 4)}-${local.slice(4, 7)}-${local.slice(7)}`;
    return local;
  },

  buildWhatsAppUrl(message = '', customPhone = null) {
    const raw = customPhone || this._cachedPublicData?.kontak?.whatsapp || '6285871668132';
    const phone = this.normalizeWhatsAppNumber(raw);
    const cleanMsg = String(message || '').trim();
    return cleanMsg
      ? `https://wa.me/${phone}?text=${encodeURIComponent(cleanMsg)}`
      : `https://wa.me/${phone}`;
  },

  openWhatsApp(message = '', customPhone = null) {
    const url = this.buildWhatsAppUrl(message, customPhone);
    window.open(url, '_blank', 'noopener,noreferrer');
  },

  buildSuratWaMessage(pengajuan, opts = {}) {
    if (!pengajuan) return 'Halo Admin Pelayanan Desa Tembarak, Kec. Kertosono.';
    const direction = opts.direction || 'to_admin';
    const status = opts.statusOverride || pengajuan.status || 'Diajukan';
    const nama = pengajuan.penduduk?.nama_lengkap || 'Warga Desa Tembarak';
    const nik = pengajuan.penduduk?.nik ? ` (NIK: ${pengajuan.penduduk.nik})` : '';
    const noHp = pengajuan.penduduk?.no_telepon || '-';
    const jenis = pengajuan.jenis_surat?.nama_surat || 'Surat Keterangan';
    const metode = pengajuan.metode_pengambilan === 'fisik' ? 'Fisik (Ambil & TTD Basah di Kantor Desa)' : 'Nonfisik (PDF Digital + TTE Kades)';
    const catatan = opts.customNote !== undefined ? opts.customNote : (pengajuan.catatan_petugas || '');
    const noSurat = pengajuan.surat_terbit?.nomor_surat || '';
    const kodeAmbil = pengajuan.kode_pengambilan?.kode_unik || '';
    const waktu = new Date().toLocaleString('id-ID');

    if (direction === 'to_warga') {
      const header = `[SAPA DESA TEMBARAK - NOTIFIKASI STATUS SURAT]`;
      let statusDesc = `Status pengajuan surat Anda saat ini: *${status}*.`;
      if (status === 'Diajukan') {
        statusDesc = `Pengajuan surat Anda telah diterima sistem dan menunggu pemeriksaan petugas.`;
      } else if (status === 'Sedang Diverifikasi') {
        statusDesc = `Berkas pengajuan Anda sedang diperiksa oleh Petugas Pelayanan Desa Tembarak.`;
      } else if (status === 'Perlu Revisi') {
        statusDesc = `Berkas pengajuan memerlukan perbaikan. Mohon unggah dokumen revisi pada menu *Tracking Surat* di portal SAPA DESA.`;
      } else if (status === 'Diproses') {
        statusDesc = `Verifikasi berkas telah disetujui dan surat sedang dalam proses penyusunan.`;
      } else if (status === 'Menunggu Persetujuan') {
        statusDesc = `Draft surat telah disiapkan dan sedang menunggu persetujuan pejabat desa.`;
      } else if (status === 'Disetujui') {
        statusDesc = `Pengajuan surat Anda telah disetujui dan segera diterbitkan.`;
      } else if (status === 'Terbit Digital') {
        statusDesc = `Surat digital resmi telah *TERBIT* dengan TTE Kepala Desa. Silakan unduh PDF melalui menu *Dokumen Saya* di SAPA DESA.`;
      } else if (status === 'Siap Diambil') {
        statusDesc = `Surat fisik Anda telah selesai dicetak & siap diambil di Balai Desa Tembarak pada jam layanan.`;
      } else if (status === 'Selesai') {
        statusDesc = `Surat fisik telah diserahkan dan pengajuan dinyatakan *SELESAI*.`;
      } else if (status === 'Ditolak') {
        statusDesc = `Mohon maaf, pengajuan surat belum dapat diproses lebih lanjut.`;
      }
      const lines = [
        header,
        `Yth. *${nama}*,`,
        statusDesc,
        ``,
        `• No. Tiket: *${pengajuan.nomor_tiket}*`,
        `• Jenis Surat: ${jenis}`,
        `• Metode: ${metode}`,
        noSurat ? `• Nomor Surat: *${noSurat}*` : '',
        kodeAmbil ? `• Kode Pengambilan: *${kodeAmbil}*` : '',
        catatan ? `• Catatan Petugas: ${catatan}` : '',
        `• Diperbarui: ${waktu} WIB`,
        ``,
        `Pantau detail progres di menu *Tracking Surat* portal SAPA DESA Tembarak.`
      ].filter(Boolean);
      return lines.join('\n');
    }

    const lines = [
      `[SAPA DESA TEMBARAK - ${status === 'Diajukan' ? 'PENGAJUAN SURAT BARU' : 'TRACKING & KONFIRMASI SURAT'}]`,
      `Halo Admin Pelayanan Desa Tembarak, Kec. Kertosono.`,
      `Saya *${nama}*${nik} menyampaikan status pengajuan surat:`,
      `• No. Tiket: *${pengajuan.nomor_tiket}*`,
      `• Jenis Surat: ${jenis}`,
      `• Metode: ${metode}`,
      `• Status Saat Ini: *${status}*`,
      noHp !== '-' ? `• No. WA Pemohon: ${noHp}` : '',
      noSurat ? `• Nomor Surat: ${noSurat}` : '',
      kodeAmbil ? `• Kode Pengambilan: ${kodeAmbil}` : '',
      pengajuan.keperluan ? `• Keperluan: ${pengajuan.keperluan}` : '',
      catatan ? `• Catatan: ${catatan}` : '',
      `• Waktu: ${waktu} WIB`
    ].filter(Boolean);
    return lines.join('\n');
  },

  showToast(message, type = 'success', duration = 3500, action = null) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const colorMap = {
      success: { border: '#1C5DDC', icon: 'check-circle-2', text: 'text-[#1C5DDC]' },
      error: { border: '#DC2626', icon: 'alert-circle', text: 'text-[#DC2626]' },
      warning: { border: '#D97706', icon: 'alert-triangle', text: 'text-[#D97706]' },
      info: { border: '#0284C7', icon: 'info', text: 'text-[#0284C7]' },
      whatsapp: { border: '#0B2559', icon: 'message-circle', text: 'text-[#0B2559]' }
    };
    const cfg = colorMap[type] || colorMap.info;
    const el = document.createElement('div');
    el.className = 'toast-item motion-activity';
    el.style.borderLeftColor = cfg.border;

    const iconEl = document.createElement('i');
    iconEl.setAttribute('data-lucide', cfg.icon);
    iconEl.className = `${cfg.text} w-5 h-5 flex-shrink-0`;

    const msgWrap = document.createElement('div');
    msgWrap.className = 'flex-1 min-w-0 text-xs font-medium text-[#0B2559]';
    msgWrap.innerHTML = message;

    el.appendChild(iconEl);
    el.appendChild(msgWrap);

    if (action && action.label) {
      const actBtn = document.createElement('button');
      actBtn.type = 'button';
      actBtn.className = 'px-2.5 py-1.5 rounded-lg bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] text-[11px] font-extrabold whitespace-nowrap flex-shrink-0 transition';
      actBtn.textContent = action.label;
      actBtn.addEventListener('click', () => {
        if (typeof action.onClick === 'function') action.onClick();
        el.remove();
      });
      el.appendChild(actBtn);
    }

    container.appendChild(el);
    this.refreshIcons();
    setTimeout(() => el.remove(), duration);
  },

  showWaNotifToast({ title, summary, pengajuan, direction = 'to_admin', customPhone = null, statusOverride = null, actionLabel = 'Kirim Notif WA' }) {
    const safeTitle = this.escapeHtml(title || 'Notifikasi WhatsApp Siap');
    const safeSummary = this.escapeHtml(summary || '');
    const html = `
      <div class="space-y-0.5">
        <div class="flex items-center gap-1.5">
          <span class="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#0B2559] text-[9px] font-extrabold uppercase tracking-wider">Notif WA</span>
          <span class="font-bold text-[#0B2559]">${safeTitle}</span>
        </div>
        ${safeSummary ? `<p class="text-[11px] text-slate-600 leading-snug">${safeSummary}</p>` : ''}
      </div>
    `;
    this.showToast(html, 'whatsapp', 7000, {
      label: actionLabel,
      onClick: () => {
        if (pengajuan) {
          this.openSuratWaNotifModal(pengajuan, {
            direction,
            customPhone,
            statusOverride,
            allowPhoneEdit: direction === 'to_warga'
          });
        }
      }
    });
  },

  async openSuratWaNotifModal(pengajuanOrId, opts = {}) {
    const p = typeof pengajuanOrId === 'string'
      ? await db.getPengajuanById(pengajuanOrId)
      : pengajuanOrId;
    if (!p) {
      this.showToast('Data pengajuan tidak ditemukan.', 'error');
      return;
    }
    const kontak = this._cachedPublicData?.kontak || await db.getKontakDesa();
    const direction = opts.direction || 'to_admin';
    const isToWarga = direction === 'to_warga';
    const adminWaRaw = kontak?.whatsapp || '6285871668132';
    const citizenWaRaw = opts.customPhone || p.penduduk?.no_telepon || '';
    const defaultPhoneRaw = isToWarga ? citizenWaRaw : adminWaRaw;
    const defaultPhoneDisplay = isToWarga ? citizenWaRaw : this.formatWhatsAppDisplay(adminWaRaw);
    const msgText = this.buildSuratWaMessage(p, opts);
    const modalTitle = opts.title || (isToWarga ? `Kirim Notifikasi WA ke Pemohon — ${p.nomor_tiket}` : `Notifikasi WhatsApp Pengajuan — ${p.nomor_tiket}`);
    const subtitle = opts.subtitle || (isToWarga
      ? `Sampaikan pembaruan status "${opts.statusOverride || p.status}" langsung ke nomor WhatsApp pemohon (${p.penduduk?.nama_lengkap || 'Warga'}).`
      : `Teruskan notifikasi pengajuan atau konfirmasi tracking langsung ke WhatsApp Admin Pelayanan Desa Tembarak.`);
    const sess = db.getSession();

    this.openModal(modalTitle, `
      <div class="space-y-4 text-xs motion-activity">
        <div class="p-4 rounded-2xl bg-gradient-to-br from-[#0B2559] to-[#1C5DDC] text-white flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[10px] font-extrabold uppercase tracking-wider">
              <i data-lucide="message-circle" class="w-3 h-3"></i> Integrasi Notifikasi WA
            </span>
            <h3 class="text-base font-extrabold">${this.escapeHtml(p.jenis_surat?.nama_surat || 'Surat Keterangan')}</h3>
            <p class="text-[11px] text-blue-100">${this.escapeHtml(subtitle)}</p>
          </div>
          <div class="text-right space-y-1">
            <div class="font-mono font-bold text-[#FEB52B] text-xs">${this.escapeHtml(p.nomor_tiket)}</div>
            <div>${this.renderStatusBadge(opts.statusOverride || p.status)}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#EFF6FF]/60 border border-blue-100 rounded-2xl p-3.5">
          <div>
            <span class="text-[11px] text-slate-500 block">Penerima Notif WA</span>
            <strong class="text-[#0B2559]">${isToWarga ? this.escapeHtml(p.penduduk?.nama_lengkap || 'Pemohon Warga') : 'Admin Pelayanan Desa Tembarak'}</strong>
          </div>
          <div>
            <label class="text-[11px] font-bold text-[#0B2559] block mb-1">Nomor WhatsApp Tujuan ${isToWarga ? '(Pemohon)' : '(Desa)'}</label>
            <input id="wa-notif-phone-input" type="tel" value="${this.escapeAttr(defaultPhoneDisplay)}" placeholder="Contoh: 085871668132" ${(opts.allowPhoneEdit === false && defaultPhoneRaw) ? 'readonly' : ''} class="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0B2559]">
          </div>
        </div>

        ${isToWarga && !this.normalizePhoneDigits(citizenWaRaw) ? `
          <div class="p-3 rounded-xl bg-[#FEF3C7] border border-amber-300 text-amber-900 text-[11px] font-medium flex items-center gap-2">
            <i data-lucide="alert-triangle" class="w-4 h-4 flex-shrink-0 text-[#D97706]"></i>
            <span>Nomor WhatsApp pemohon belum tercatat di profil. Silakan isi nomor HP pemohon di kolom atas sebelum mengirim.</span>
          </div>
        ` : ''}

        <div>
          <label class="block text-xs font-bold text-[#0B2559] mb-1.5">Isi Pesan Notifikasi WhatsApp (Dapat Diedit)</label>
          <textarea id="wa-notif-msg-input" rows="8" class="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl bg-white text-slate-800 leading-relaxed font-sans">${this.escapeHtml(msgText)}</textarea>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div class="flex flex-wrap gap-2">
            <button type="button" id="wa-notif-copy-btn" class="px-3.5 py-2 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 text-[#1C5DDC] font-bold inline-flex items-center gap-1.5 transition">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i> Salin Pesan
            </button>
            ${opts.showTrackingBtn && sess?.user?.role === 'warga' ? `
              <button type="button" id="wa-notif-track-btn" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0B2559] font-bold inline-flex items-center gap-1.5 transition">
                <i data-lucide="radar" class="w-3.5 h-3.5"></i> Buka Tracking Status
              </button>
            ` : ''}
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="App.closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50">Tutup</button>
            <button type="button" id="wa-notif-send-btn" class="px-5 py-2 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-extrabold shadow-sm inline-flex items-center gap-2 transition">
              <i data-lucide="message-circle" class="w-4 h-4 text-[#FEB52B]"></i> Kirim Notif ke WhatsApp
            </button>
          </div>
        </div>
      </div>
    `);

    document.getElementById('wa-notif-copy-btn')?.addEventListener('click', async () => {
      const txt = document.getElementById('wa-notif-msg-input')?.value || '';
      try {
        await navigator.clipboard?.writeText(txt);
        this.showToast('Pesan notifikasi WhatsApp disalin.', 'success');
      } catch (e) {
        this.showToast('Teks pesan siap dikirim melalui tombol WhatsApp.', 'info');
      }
    });

    document.getElementById('wa-notif-track-btn')?.addEventListener('click', () => {
      this.closeModal();
      Warga.switchTab('tracking', { pengajuanId: p.id });
    });

    document.getElementById('wa-notif-send-btn')?.addEventListener('click', async () => {
      const rawPhone = document.getElementById('wa-notif-phone-input')?.value || '';
      const cleanDigits = this.normalizePhoneDigits(rawPhone);
      if (isToWarga && !cleanDigits) {
        this.showToast('Harap masukkan nomor WhatsApp pemohon terlebih dahulu.', 'warning');
        return;
      }
      const msgVal = document.getElementById('wa-notif-msg-input')?.value || msgText;
      const targetPhone = cleanDigits || adminWaRaw;
      await db.recordWaNotif({
        pengajuan_id: p.id,
        tujuan: isToWarga ? 'warga' : 'admin',
        target_phone: targetPhone,
        status_terkait: opts.statusOverride || p.status,
        pesan: msgVal,
        pengirim: sess?.user?.nama_lengkap || (isToWarga ? 'Petugas Desa' : 'Warga')
      });
      this.openWhatsApp(msgVal, targetPhone);
      this.showToast(`Membuka WhatsApp (${this.formatWhatsAppDisplay(targetPhone)}) untuk tiket ${p.nomor_tiket}.`, 'success');
      if (typeof opts.onAfterSend === 'function') opts.onAfterSend();
    });
  },

  async quickTrackByTiket(tiketRaw = '') {
    const clean = String(tiketRaw || '').trim().toUpperCase();
    if (!clean) {
      this.showToast('Masukkan nomor tiket surat terlebih dahulu (contoh: REG-2026-0001).', 'warning');
      return;
    }
    const p = await db.getPengajuanById(clean);
    if (!p) {
      this.showToast(`Nomor tiket "${clean}" tidak ditemukan.`, 'error');
      return;
    }
    const sess = db.getSession();
    const riwayatHtml = (p.riwayat || []).slice().reverse().map(r => `
      <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2">
        <div>
          <span class="font-bold text-[#0B2559]">${this.escapeHtml(r.status)}</span>
          <p class="text-[11px] text-slate-600 mt-0.5">${this.escapeHtml(r.catatan || '-')}</p>
        </div>
        <span class="text-[10px] text-slate-400 whitespace-nowrap">${new Date(r.created_at).toLocaleString('id-ID')}</span>
      </div>
    `).join('');

    this.openModal(`Tracking Status & Notif WA — ${p.nomor_tiket}`, `
      <div class="space-y-4 text-xs motion-activity">
        <div class="p-4 rounded-2xl bg-gradient-to-br from-[#0B2559] to-[#1C5DDC] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#FEB52B]">Status Pengajuan Real-Time</span>
            <h3 class="text-base font-extrabold mt-0.5">${this.escapeHtml(p.jenis_surat?.nama_surat || 'Surat Keterangan')}</h3>
            <p class="text-[11px] text-blue-100 mt-0.5">Tiket: <span class="font-mono font-bold text-white">${this.escapeHtml(p.nomor_tiket)}</span> • ${p.metode_pengambilan === 'fisik' ? 'Fisik (Kantor Desa)' : 'Nonfisik (PDF + TTE)'}</p>
          </div>
          ${this.renderStatusBadge(p.status)}
        </div>

        <div class="p-3.5 rounded-xl bg-[#EFF6FF] border border-blue-100 text-[#0B2559]">
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#1C5DDC] block mb-0.5">Catatan Status Terbaru</span>
          <p class="font-medium">${this.escapeHtml(p.catatan_petugas || 'Menunggu proses petugas.')}</p>
        </div>

        <div class="space-y-2 max-h-52 overflow-y-auto pr-1">
          <h4 class="font-bold text-[#0B2559]">Timeline Progres (${(p.riwayat || []).length} Tahap)</h4>
          ${riwayatHtml || '<p class="text-slate-500">Belum ada riwayat status.</p>'}
        </div>

        <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <button type="button" onclick="App.openSuratWaNotifModal('${this.escapeAttr(p.id)}', { direction: 'to_admin' })" class="px-4 py-2.5 rounded-xl bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] font-extrabold inline-flex items-center gap-2 shadow-xs transition">
            <i data-lucide="message-circle" class="w-4 h-4"></i> Kirim / Tanya Status via Notif WA
          </button>
          ${sess?.isLoggedIn && sess.user.role === 'warga'
            ? `<button type="button" onclick="App.closeModal(); App.enterDashboard(); Warga.switchTab('tracking', { pengajuanId: '${this.escapeAttr(p.id)}' })" class="px-4 py-2.5 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold">Buka di Dashboard Warga</button>`
            : `<button type="button" onclick="App.closeModal(); App.openAuthPage('warga', 'login')" class="px-4 py-2.5 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold">Masuk Akun Warga</button>`}
        </div>
      </div>
    `);
  },

  openModal(title, html) {
    const modal = document.getElementById('global-modal');
    document.getElementById('global-modal-title').textContent = title;
    document.getElementById('global-modal-body').innerHTML = html;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    this.refreshIcons();
  },

  closeModal() {
    const modal = document.getElementById('global-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    const body = document.getElementById('global-modal-body');
    if (body) body.innerHTML = '';
  },

  getYouTubeVideoId(url) {
    if (!url) return 'QKRMfvjttvw';
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) {
        return u.pathname.replace(/^\//, '').split('/')[0] || 'QKRMfvjttvw';
      }
      if (u.pathname.includes('/embed/')) {
        return u.pathname.split('/embed/')[1].split('/')[0] || 'QKRMfvjttvw';
      }
      if (u.pathname.includes('/shorts/')) {
        return u.pathname.split('/shorts/')[1].split('/')[0] || 'QKRMfvjttvw';
      }
      return u.searchParams.get('v') || 'QKRMfvjttvw';
    } catch (e) {
      return 'QKRMfvjttvw';
    }
  },

  getYouTubeEmbedUrl(url) {
    const id = this.getYouTubeVideoId(url);
    return `https://www.youtube.com/embed/${id}?rel=0&playsinline=1`;
  },

  isHttpServeOrigin() {
    return /^https?:$/i.test(window.location.protocol);
  },

  renderYouTubePlayerInto(containerEl, { url, watchUrl, judul, sumber, forceEmbed = false } = {}) {
    if (!containerEl) return;
    const videoId = this.getYouTubeVideoId(url || watchUrl);
    const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1`;
    const targetWatchUrl = watchUrl || `https://www.youtube.com/watch?v=${videoId}`;
    const safeTitle = judul || 'Profil Desa Tembarak - Kecamatan Kertosono - Kabupaten Nganjuk';
    const safeSumber = sumber || 'BINA PEMDES KAB. NGANJUK';

    if (this.isHttpServeOrigin() || forceEmbed) {
      containerEl.innerHTML = `
        <iframe
          src="${embedUrl}"
          title="${safeTitle}"
          class="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen>
        </iframe>
      `;
      return;
    }

    // Mode file:// memicu YouTube Error 153 karena browser tidak mengirim HTTP Referer.
    // Tampilkan kartu poster interaktif yang langsung membuka video asli di YouTube.
    containerEl.innerHTML = `
      <div class="relative w-full h-full bg-slate-950 select-none overflow-hidden group">
        <img src="assets/img/tembarak-tk.jpg" alt="${safeTitle}" class="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition duration-500">
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-slate-950/60"></div>

        <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <span class="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm border border-white/15 text-[10px] font-semibold text-amber-300">
            Mode File Lokal (file://) • 09:23
          </span>
          <button type="button" data-force-yt="1" class="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-[10px] font-semibold text-white transition">
            Coba Embed
          </button>
        </div>

        <a href="${targetWatchUrl}" target="_blank" rel="noopener noreferrer" class="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 text-center">
          <div class="w-16 h-11 rounded-2xl bg-[#FF0000] group-hover:bg-[#CC0000] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition">
            <i data-lucide="play" class="w-6 h-6 fill-current ml-0.5"></i>
          </div>
          <span class="mt-3 px-4 py-1.5 rounded-full bg-white/95 text-[#0B2559] text-xs font-extrabold shadow-md">
            Putar Video Profil di YouTube
          </span>
        </a>

        <div class="absolute bottom-3 left-3 right-3 z-10 pointer-events-none">
          <p class="text-white font-bold text-xs sm:text-sm line-clamp-1">${safeTitle}</p>
          <p class="text-slate-300 text-[11px]">Kanal: ${safeSumber}</p>
        </div>
      </div>
    `;
    const forceBtn = containerEl.querySelector('[data-force-yt="1"]');
    if (forceBtn) {
      forceBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.renderYouTubePlayerInto(containerEl, { url, watchUrl, judul, sumber, forceEmbed: true });
      });
    }
    this.refreshIcons();
  },

  async openVideoProfilModal() {
    const profil = this._cachedPublicData?.profil || await db.getProfilDesa();
    const url = profil?.video_profil_url || 'https://www.youtube.com/embed/QKRMfvjttvw';
    const watchUrl = profil?.video_profil_watch_url || 'https://www.youtube.com/watch?v=QKRMfvjttvw';
    const judul = profil?.video_profil_judul || 'Profil Desa Tembarak - Kecamatan Kertosono - Kabupaten Nganjuk';
    const sumber = profil?.video_profil_sumber || 'BINA PEMDES KAB. NGANJUK';
    const highlights = Array.isArray(profil?.video_highlights) ? profil.video_highlights : [];

    this.openModal(`Video Profil Resmi — ${profil?.nama_desa || 'Desa Tembarak'}`, `
      <div class="space-y-4">
        <div id="modal-video-player-wrap" class="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200"></div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p class="font-bold text-[#0B2559]">${judul}</p>
            <p class="text-[#64748B]">Kanal: ${sumber}${!this.isHttpServeOrigin() ? ' • Jalankan lewat http://localhost agar pemutar tampil inline tanpa Error 153.' : ''}</p>
          </div>
          <a href="${watchUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl bg-[#FC351C] hover:bg-[#E02810] text-white font-bold inline-flex items-center gap-1.5">
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Buka di YouTube
          </a>
        </div>
        ${highlights.length ? `
          <div class="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2">
            <p class="text-xs font-bold text-[#0B2559]">Sorotan Potensi &amp; Fasilitas dalam Video:</p>
            <ul class="space-y-1.5 text-xs text-slate-600">
              ${highlights.map(item => `<li class="flex items-start gap-2"><i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-[#19AE5D] flex-shrink-0 mt-0.5"></i><span>${item}</span></li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `);
    this.renderYouTubePlayerInto(document.getElementById('modal-video-player-wrap'), {
      url,
      watchUrl,
      judul,
      sumber
    });
  },

  renderStatusBadge(status) {
    const map = {
      'Diajukan': 'status-diajukan',
      'Sedang Diverifikasi': 'status-diverifikasi',
      'Perlu Revisi': 'status-revisi',
      'Diproses': 'status-diproses',
      'Menunggu Persetujuan': 'status-menunggu',
      'Disetujui': 'status-disetujui',
      'Siap Diambil': 'status-siap',
      'Terbit Digital': 'status-terbit',
      'Selesai': 'status-selesai',
      'Ditolak': 'status-ditolak'
    };
    return `<span class="badge-status ${map[status] || 'status-diajukan'}">${status}</span>`;
  },

  setupNavigation() {
    document.querySelectorAll('[data-nav-target]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigateTo(el.getAttribute('data-nav-target'));
        document.getElementById('mobile-drawer')?.classList.add('hidden');
      });
    });

    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      document.getElementById('mobile-drawer')?.classList.toggle('hidden');
    });

    document.getElementById('search-layanan-input')?.addEventListener('input', () => {
      this.renderKatalogLayanan();
    });
  },

  handleRouteFromHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
    const search = window.location?.search || '';
    if (raw.includes('type=recovery') || raw.includes('access_token=') || search.includes('type=recovery')) {
      this.navigateTo('auth', { updateHash: false });
      this.switchAuthTab('reset');
      return;
    }
    if (!raw) {
      this.navigateTo('beranda', { updateHash: false });
      return;
    }
    const [page, subTab] = raw.split('/');
    const validPages = ['beranda', 'layanan', 'informasi', 'potensi', 'statistik', 'profil', 'detail-layanan', 'auth'];
    if (!validPages.includes(page)) {
      this.navigateTo('beranda', { updateHash: false });
      return;
    }
    if (page === 'detail-layanan' && !document.getElementById('detail-layanan-container')?.innerHTML.trim()) {
      this.navigateTo('layanan', { updateHash: false });
      return;
    }
    this.navigateTo(page, { updateHash: false });
    if (page === 'informasi' && ['berita', 'pengumuman', 'agenda'].includes(subTab)) {
      this.switchInfoTab(subTab);
    }
    if (page === 'potensi' && ['potensi', 'galeri'].includes(subTab)) {
      this.switchPotensiTab(subTab);
    }
  },

  navigateTo(section, options = {}) {
    const { updateHash = true } = options;
    this.currentSection = section;
    document.getElementById('mobile-drawer')?.classList.add('hidden');
    document.getElementById('public-app-view').classList.remove('hidden');
    document.getElementById('warga-dashboard-view').classList.add('hidden');
    document.getElementById('admin-dashboard-view').classList.add('hidden');

    document.querySelectorAll('.app-section').forEach(sec => sec.classList.add('hidden'));
    document.getElementById(`section-${section}`)?.classList.remove('hidden');

    const activeSection = section === 'detail-layanan' ? 'layanan' : section;
    document.querySelectorAll('.desktop-nav-link, .mobile-nav-link').forEach(btn => {
      btn.classList.toggle('nav-link-active', btn.getAttribute('data-nav-target') === activeSection);
    });

    if (updateHash && window.location.hash !== `#${section}`) {
      history.pushState(null, '', `#${section}`);
    }

    if (section === 'statistik') this.renderCharts();
    this.scrollToTop();
    this.refreshIcons();
  },

  backToPublic() {
    this.closeDashboardSidebars();
    this.navigateTo('beranda');
  },

  syncSessionView() {
    const sess = db.getSession();
    const authActions = document.getElementById('navbar-auth-actions');
    if (authActions) {
      if (sess?.isLoggedIn) {
        const label = sess.user.role === 'admin' ? 'Dashboard Admin' : 'Dashboard Warga';
        authActions.innerHTML = `
          <button onclick="App.enterDashboard()" class="px-4 py-2 text-xs font-bold text-white bg-[#1C5DDC] hover:bg-[#0B2559] rounded-full shadow-sm transition">${label}</button>
          <button onclick="App.logout()" class="px-3.5 py-2 text-xs font-bold text-[#DC2626] bg-white hover:bg-red-50 border border-red-200 rounded-full transition">Keluar</button>
        `;
      } else {
        authActions.innerHTML = `
          <button onclick="App.openAuthPage('warga', 'login')" class="px-5 py-2 text-xs font-bold text-white bg-[#1C5DDC] hover:bg-[#0B2559] rounded-full shadow-sm transition">Masuk</button>
        `;
      }
    }
  },

  enterDashboard() {
    const sess = db.getSession();
    if (!sess?.isLoggedIn) {
      this.openAuthPage('warga', 'login');
      return;
    }
    document.getElementById('public-app-view').classList.add('hidden');
    if (sess.user.role === 'admin') {
      document.getElementById('warga-dashboard-view').classList.add('hidden');
      document.getElementById('admin-dashboard-view').classList.remove('hidden');
      Admin.switchTab('dashboard');
    } else {
      document.getElementById('admin-dashboard-view').classList.add('hidden');
      document.getElementById('warga-dashboard-view').classList.remove('hidden');
      Warga.switchTab('dashboard');
    }
  },

  togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    if (btn) {
      btn.innerHTML = `<i data-lucide="${reveal ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
      this.refreshIcons();
    }
  },

  handleAjukanShortcut(jenisId = null) {
    const sess = db.getSession();
    if (sess?.isLoggedIn && sess.user.role === 'warga') {
      document.getElementById('public-app-view').classList.add('hidden');
      document.getElementById('warga-dashboard-view').classList.remove('hidden');
      Warga.switchTab('ajukan', { jenisId });
    } else {
      this.showToast("Silakan masuk akun warga terlebih dahulu untuk mengajukan surat.", "info");
      this.openAuthPage('warga', 'login');
    }
  },

  openAuthPage(actor = 'warga', mode = 'login') {
    this.navigateTo('auth');
    const validModes = ['login', 'register', 'forgot', 'reset'];
    this.switchAuthTab(validModes.includes(mode) ? mode : 'login');
  },

  switchAuthTab(tab = 'login') {
    const normalized = tab === 'warga-register' ? 'register' : tab;
    document.getElementById('form-login-unified')?.classList.toggle('hidden', normalized !== 'login');
    document.getElementById('form-register-warga')?.classList.toggle('hidden', normalized !== 'register');
    document.getElementById('form-forgot-password')?.classList.toggle('hidden', normalized !== 'forgot');
    document.getElementById('form-reset-password')?.classList.toggle('hidden', normalized !== 'reset');

    if (normalized === 'forgot') {
      const isSupa = SupabaseManager.isConfigured();
      const localBox = document.getElementById('forgot-local-verify-box');
      const descEl = document.getElementById('forgot-desc-text');
      const labelEl = document.getElementById('forgot-submit-label');
      localBox?.classList.toggle('hidden', isSupa);
      ['forgot-verify-id', 'forgot-new-password', 'forgot-confirm-password'].forEach(id => {
        const inp = document.getElementById(id);
        if (inp) inp.required = !isSupa;
      });
      if (descEl) {
        descEl.textContent = isSupa
          ? 'Masukkan email akun terdaftar Anda. Kami akan mengirimkan tautan atur ulang kata sandi ke email tersebut.'
          : 'Masukkan email, verifikasi NIK (16 digit) atau Nomor WA terdaftar, lalu buat kata sandi baru Anda.';
      }
      if (labelEl) {
        labelEl.textContent = isSupa ? 'Kirim Link Reset ke Email' : 'Verifikasi & Simpan Sandi Baru';
      }
    }
    this.refreshIcons();
  },

  setupAuthForms() {
    document.getElementById('form-login-unified')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email')?.value || '';
      const pass = document.getElementById('login-password')?.value || '';
      const res = await db.login(email, pass, null);
      if (res.success) {
        const roleLabel = res.session?.user?.role === 'admin' ? 'Petugas / Admin' : 'Warga';
        this.showToast(`Selamat datang (${roleLabel}).`, "success");
        this.enterDashboard();
      } else {
        this.showToast(res.message, "error");
      }
    });

    document.getElementById('form-register-warga')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await db.registerWarga({
        nama_lengkap: document.getElementById('reg-nama').value.trim(),
        nik: document.getElementById('reg-nik').value.trim(),
        no_kk: document.getElementById('reg-kk').value.trim(),
        no_telepon: document.getElementById('reg-telp').value.trim(),
        tempat_lahir: document.getElementById('reg-tpt-lahir').value.trim(),
        tanggal_lahir: document.getElementById('reg-tgl-lahir').value,
        jenis_kelamin: document.getElementById('reg-jk').value,
        pekerjaan: document.getElementById('reg-pekerjaan').value.trim(),
        alamat: document.getElementById('reg-alamat').value.trim(),
        rt: document.getElementById('reg-rt').value.trim(),
        rw: document.getElementById('reg-rw').value.trim(),
        dusun: document.getElementById('reg-dusun').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        password: document.getElementById('reg-password').value
      });
      if (res.success) {
        this.showToast("Registrasi berhasil! Selamat datang di SAPA DESA.", "success");
        this.enterDashboard();
      } else {
        this.showToast(res.message, "error");
      }
    });

    document.getElementById('form-forgot-password')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email')?.value.trim() || '';
      const verifyId = document.getElementById('forgot-verify-id')?.value.trim() || '';
      const newPassword = document.getElementById('forgot-new-password')?.value || '';
      const confirmPassword = document.getElementById('forgot-confirm-password')?.value || '';

      if (!SupabaseManager.isConfigured() && newPassword !== confirmPassword) {
        this.showToast('Konfirmasi kata sandi baru tidak cocok.', 'error');
        return;
      }

      const res = await db.requestPasswordReset({ email, verifyId, newPassword });
      if (res.success) {
        this.showToast(res.message, 'success', 5500);
        document.getElementById('form-forgot-password')?.reset();
        this.switchAuthTab('login');
      } else {
        this.showToast(res.message, 'error', 5000);
      }
    });

    document.getElementById('form-reset-password')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPass = document.getElementById('reset-new-password')?.value || '';
      const confPass = document.getElementById('reset-confirm-password')?.value || '';
      if (newPass !== confPass) {
        this.showToast('Konfirmasi kata sandi tidak cocok.', 'error');
        return;
      }
      const res = await db.completeSupabasePasswordRecovery(newPass);
      if (res.success) {
        this.showToast(res.message, 'success', 5000);
        document.getElementById('form-reset-password')?.reset();
        this.switchAuthTab('login');
      } else {
        this.showToast(res.message, 'error');
      }
    });
  },

  async logout() {
    await db.logout();
    this.showToast("Anda telah keluar dari sistem.", "info");
    this.navigateTo('beranda');
  },

  async loadPublicData() {
    const [profil, kontak, perangkat, jenisList, berita, pengumuman, agenda, stat, galeri, potensi, petaDusun] = await Promise.all([
      db.getProfilDesa(),
      db.getKontakDesa(),
      db.getPerangkatDesa(),
      db.getJenisSurat(true),
      db.getBerita(),
      db.getPengumuman(),
      db.getAgenda(),
      db.getStatistik(),
      db.getGaleriDesa(),
      db.getPotensiDesa(),
      db.getPetaDusun()
    ]);

    document.querySelectorAll('.village-name-display').forEach(el => el.textContent = profil.nama_desa);
    document.querySelectorAll('.village-location-display').forEach(el => el.textContent = `${profil.nama_desa}, ${profil.kecamatan}, ${profil.kabupaten}`);
    document.getElementById('profil-tagline-text').textContent = profil.tagline;
    document.getElementById('profil-sejarah-text').textContent = profil.sejarah;
    document.getElementById('profil-visi-text').textContent = profil.visi;
    document.getElementById('profil-misi-list').innerHTML = (profil.misi || []).map((m, i) => `<li class="flex gap-2"><span class="font-bold text-[#2563EB]">${i + 1}.</span><span>${m}</span></li>`).join('');

    // Profil Sambutan Kepala Desa
    const kadesFoto = document.getElementById('profil-kades-foto');
    const kadesInitials = document.getElementById('profil-kades-initials');
    if (kadesFoto && profil.foto_kades_url) {
      kadesFoto.src = profil.foto_kades_url;
      kadesFoto.classList.remove('hidden');
      kadesInitials?.classList.add('hidden');
    } else {
      kadesFoto?.classList.add('hidden');
      if (kadesInitials) {
        kadesInitials.textContent = this.getInitials(profil.nama_kades || 'Johan Harmoko');
        kadesInitials.classList.remove('hidden');
      }
    }
    const kadesNama = document.getElementById('profil-kades-nama');
    if (kadesNama) kadesNama.textContent = profil.nama_kades || '-';
    const kadesSambutan = document.getElementById('profil-kades-sambutan');
    if (kadesSambutan) kadesSambutan.textContent = `"${profil.sambutan_kades || ''}"`;

    const setElText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || '-'; };
    setElText('profil-luas-text', profil.luas_wilayah);
    setElText('profil-tinggi-text', profil.ketinggian);
    setElText('profil-dusun-text', (stat?.rt_count && stat?.rw_count) ? `${stat.rt_count} RT / ${stat.rw_count} RW` : (profil.jumlah_dusun ? `${profil.jumlah_dusun} Wilayah` : '-'));
    setElText('profil-utara-text', profil.batas_utara);
    setElText('profil-selatan-text', profil.batas_selatan);
    setElText('profil-timur-text', profil.batas_timur);
    setElText('profil-barat-text', profil.batas_barat);

    // Video Profil Desa
    const vidWrap = document.getElementById('profil-video-player-wrap');
    const vidWatchUrl = profil.video_profil_watch_url || 'https://www.youtube.com/watch?v=QKRMfvjttvw';
    const vidTitle = profil.video_profil_judul || 'Profil Desa Tembarak - Kecamatan Kertosono - Kabupaten Nganjuk';
    const vidSumber = profil.video_profil_sumber || 'BINA PEMDES KAB. NGANJUK';
    this.renderYouTubePlayerInto(vidWrap, {
      url: profil.video_profil_url,
      watchUrl: vidWatchUrl,
      judul: vidTitle,
      sumber: vidSumber
    });
    const vidNote = document.getElementById('profil-video-note');
    if (vidNote) {
      vidNote.innerHTML = this.isHttpServeOrigin()
        ? 'Jika pemutar terhalang ekstensi/jaringan, klik tombol <strong>Buka di YouTube</strong> di kanan atas.'
        : 'Anda membuka web melalui berkas lokal (<code>file://</code>). YouTube memblokir embed pada <code>file://</code> (Error 153); klik tombol merah di atas untuk memutar di YouTube, atau jalankan web lewat server lokal (<code>http://localhost</code> / Live Server).';
    }
    const vidLink = document.getElementById('profil-video-link');
    if (vidLink) vidLink.href = vidWatchUrl;
    setElText('profil-video-judul', vidTitle);
    setElText('profil-video-sumber', vidSumber);
    const vidHighlights = document.getElementById('profil-video-highlights');
    if (vidHighlights) {
      const items = Array.isArray(profil.video_highlights) ? profil.video_highlights : [];
      vidHighlights.innerHTML = items.map(item => `
        <li class="flex items-start gap-2">
          <i data-lucide="check-circle-2" class="w-4 h-4 text-[#1C5DDC] flex-shrink-0 mt-0.5"></i>
          <span>${item}</span>
        </li>
      `).join('');
    }

    document.getElementById('kontak-alamat-text').textContent = kontak.alamat;
    document.getElementById('kontak-jam-text').textContent = kontak.jam_operasional;
    document.getElementById('kontak-telepon-text').textContent = kontak.telepon;
    document.getElementById('kontak-email-text').textContent = kontak.email;
    document.getElementById('footer-alamat-text').textContent = kontak.alamat;
    const defaultWaUrl = this.buildWhatsAppUrl(
      'Halo Admin Pelayanan Desa Tembarak, Kec. Kertosono. Saya ingin bertanya mengenai layanan administrasi desa.',
      kontak.whatsapp
    );
    const footerWaLink = document.getElementById('footer-wa-link');
    if (footerWaLink) footerWaLink.href = defaultWaUrl;
    const footerWaText = document.getElementById('footer-wa-text');
    if (footerWaText) footerWaText.textContent = this.formatWhatsAppDisplay(kontak.whatsapp);
    const mapFrame = document.getElementById('kontak-maps-iframe');
    if (mapFrame && kontak.maps_embed) mapFrame.src = kontak.maps_embed;

    document.getElementById('perangkat-grid').innerHTML = this.buildPerangkatCardsHtml(perangkat);

    setElText('stat-total-penduduk', stat.total_penduduk.toLocaleString('id-ID'));
    setElText('stat-total-kk', stat.jumlah_kk.toLocaleString('id-ID'));
    setElText('stat-laki', stat.laki_laki.toLocaleString('id-ID'));
    setElText('stat-perempuan', stat.perempuan.toLocaleString('id-ID'));

    this._cachedPublicData = { profil, kontak, perangkat, jenisList, berita, pengumuman, agenda, stat, galeri, potensi, petaDusun };

    // Navbar & Footer Official Crest Logo
    const navLogo = document.getElementById('navbar-logo-slot');
    if (navLogo && window.PdfQrHelper) {
      navLogo.innerHTML = PdfQrHelper.getLogoSvg('w-9 h-9', profil.logo_url, 'navLogoCrest');
    }
    const footerLogo = document.getElementById('footer-logo-slot');
    if (footerLogo && window.PdfQrHelper) {
      footerLogo.innerHTML = PdfQrHelper.getLogoSvg('w-10 h-10', profil.logo_url, 'footerLogoCrest');
    }

    // Active Dock Panel if opened
    if (this.activeBerandaDock) await this.renderBerandaDockPanel();

    // Dedicated Pages
    await this.renderKatalogLayanan();
    this.renderInformasiSection(berita, pengumuman, agenda);
    this.renderPotensiSection(potensi, galeri, petaDusun);
    this.renderStatistikMapPanel();
    this.refreshIcons();
  },

  renderAgendaInto({ calEl, listEl, labelEl, filtersSelector, agenda, modePrefix = 'page' }) {
    if (!calEl || !listEl) return;

    const months = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
    const year = this.agendaCalYear;
    const month = this.agendaCalMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const eventDates = new Set(agenda.map(a => a.tanggal));

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(`<span></span>`);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hasEvent = eventDates.has(iso);
      const isSelected = this.agendaSelectedDate === iso;
      cells.push(`
        <button type="button" onclick="App.toggleAgendaDate('${iso}')" class="calendar-day-btn ${hasEvent ? 'has-event' : 'text-slate-700 hover:bg-slate-100'} ${isSelected ? 'is-selected' : ''}">
          ${d}
        </button>
      `);
    }

    calEl.innerHTML = `
      <div class="flex items-center justify-between mb-4">
        <button type="button" onclick="App.shiftAgendaMonth(-1)" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
        <span class="font-extrabold text-xs tracking-wider text-[#1E3A8A]">${months[month]} ${year}</span>
        <button type="button" onclick="App.shiftAgendaMonth(1)" class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
      </div>
      <div class="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#64748B] mb-2">
        <span class="text-rose-500">Min</span><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span>
      </div>
      <div class="grid grid-cols-7 gap-1 place-items-center">
        ${cells.join('')}
      </div>
      <p class="text-[11px] text-[#64748B] mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
        <span class="w-3 h-3 rounded-full bg-[#DCFCE7] border border-emerald-400 inline-block"></span> Tanggal bertanda hijau memiliki agenda resmi desa.
      </p>
    `;

    document.querySelectorAll(`${filtersSelector} button[data-agenda-filter]`).forEach(btn => {
      const mode = btn.getAttribute('data-agenda-filter');
      const active = this.agendaFilterMode === mode && !this.agendaSelectedDate;
      btn.className = active
        ? 'px-3 py-1.5 rounded-lg font-bold bg-[#1C5DDC] text-white shadow-xs'
        : 'px-3 py-1.5 rounded-lg font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200';
      btn.onclick = () => {
        this.agendaSelectedDate = null;
        this.agendaFilterMode = mode;
        this.refreshAllAgendaViews();
      };
    });

    let visible = [...agenda];
    if (this.agendaSelectedDate) {
      visible = agenda.filter(a => a.tanggal === this.agendaSelectedDate);
      if (labelEl) labelEl.textContent = `Tanggal terpilih: ${PdfQrHelper.formatIndonesianDate(this.agendaSelectedDate)}`;
    } else if (this.agendaFilterMode === 'week') {
      visible = agenda.slice(0, 2);
      if (labelEl) labelEl.textContent = 'Agenda terdekat pekan ini';
    } else if (this.agendaFilterMode === 'month') {
      const ym = `${year}-${String(month + 1).padStart(2, '0')}`;
      visible = agenda.filter(a => (a.tanggal || '').startsWith(ym));
      if (labelEl) labelEl.textContent = `Agenda bulan ${months[month]} ${year}`;
    } else {
      if (labelEl) labelEl.textContent = 'Menampilkan seluruh agenda terjadwal';
    }

    listEl.innerHTML = visible.length === 0
      ? `<div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-[#64748B]">Tidak ada agenda pada tanggal/periode ini. <button type="button" onclick="App.toggleAgendaDate(null)" class="text-[#2563EB] font-bold hover:underline ml-1">Tampilkan Semua</button></div>`
      : visible.map(a => `
        <div class="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-blue-200 transition flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <h4 class="font-bold text-sm text-[#0F172A]">${a.judul}</h4>
            <p class="text-xs text-slate-500">${a.deskripsi || ''}</p>
            <div class="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#64748B]">
              <span class="inline-flex items-center gap-1"><i data-lucide="calendar" class="w-3.5 h-3.5 text-[#2563EB]"></i> ${PdfQrHelper.formatIndonesianDate(a.tanggal)}</span>
              <span class="inline-flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5 text-[#2563EB]"></i> ${a.jam_mulai} - ${a.jam_selesai} WIB</span>
              <span class="inline-flex items-center gap-1"><i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#2563EB]"></i> ${a.lokasi}</span>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-blue-100 text-[10px] font-bold uppercase tracking-wider">${modePrefix === 'dock' ? 'Agenda' : 'Terjadwal'}</span>
        </div>
      `).join('');
  },

  refreshAllAgendaViews() {
    if (!this._cachedPublicData) return;
    this.renderAgendaPageSection(this._cachedPublicData.agenda);
    if (this.activeBerandaDock === 'agenda') {
      this.renderAgendaInto({
        calEl: document.getElementById('dock-agenda-calendar'),
        listEl: document.getElementById('dock-agenda-list'),
        labelEl: document.getElementById('dock-agenda-date-label'),
        filtersSelector: '#dock-agenda-filters',
        agenda: this._cachedPublicData.agenda,
        modePrefix: 'dock'
      });
    }
    this.refreshIcons();
  },

  renderAgendaPageSection(agenda) {
    this.renderAgendaInto({
      calEl: document.getElementById('agenda-calendar'),
      listEl: document.getElementById('agenda-list'),
      labelEl: document.getElementById('agenda-date-label'),
      filtersSelector: '#agenda-filters',
      agenda,
      modePrefix: 'page'
    });
  },

  shiftAgendaMonth(delta) {
    let m = this.agendaCalMonth + delta;
    let y = this.agendaCalYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    this.agendaCalMonth = m;
    this.agendaCalYear = y;
    this.agendaSelectedDate = null;
    this.refreshAllAgendaViews();
  },

  toggleAgendaDate(iso) {
    this.agendaSelectedDate = (this.agendaSelectedDate === iso || !iso) ? null : iso;
    this.refreshAllAgendaViews();
  },

  renderPotensiSection(potensi, galeri, petaDusun = null) {
    const mapWrap = document.getElementById('page-potensi-map-wrap');
    const dusunList = petaDusun || this._cachedPublicData?.petaDusun;
    if (mapWrap && dusunList?.length) {
      mapWrap.innerHTML = `<div id="page-potensi-map-container">${this.buildAnimatedDusunMapHtml({
        mode: 'potensi',
        mountPrefix: 'page',
        dusunList,
        stat: this._cachedPublicData?.stat,
        selectedId: this.selectedPotensiDusunId
      })}</div>`;
    }

    const potFilterEl = document.getElementById('potensi-kategori-filters');
    const potGridEl = document.getElementById('potensi-list-grid');
    if (potFilterEl && potGridEl) {
      const potCats = ['Semua', ...new Set(potensi.map(p => p.kategori).filter(Boolean))];
      potFilterEl.innerHTML = potCats.map(c => `
        <button onclick="App.filterPotensiCat('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${this.activePotensiCategory === c ? 'bg-[#1C5DDC] text-white shadow-xs' : 'bg-white border border-slate-200 text-[#64748B] hover:border-blue-300'}">${c}</button>
      `).join('');
      const potFiltered = this.activePotensiCategory === 'Semua' ? potensi : potensi.filter(p => p.kategori === this.activePotensiCategory);
      potGridEl.innerHTML = potFiltered.map(pt => this.renderPotensiCard(pt)).join('');
    }

    const galFilterEl = document.getElementById('galeri-kategori-filters');
    const galGridEl = document.getElementById('galeri-list-grid');
    if (galFilterEl && galGridEl) {
      const galCats = ['Semua', ...new Set(galeri.map(g => g.kategori).filter(Boolean))];
      galFilterEl.innerHTML = galCats.map(c => `
        <button onclick="App.filterGaleriCat('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${this.activeGaleriCategory === c ? 'bg-[#1C5DDC] text-white shadow-xs' : 'bg-white border border-slate-200 text-[#64748B] hover:border-blue-300'}">${c}</button>
      `).join('');
      const galFiltered = this.activeGaleriCategory === 'Semua' ? galeri : galeri.filter(g => g.kategori === this.activeGaleriCategory);
      galGridEl.innerHTML = galFiltered.map(g => this.renderGaleriCard(g)).join('');
    }
  },

  filterPotensiCat(cat) {
    this.activePotensiCategory = cat;
    if (this._cachedPublicData) {
      this.renderPotensiSection(this._cachedPublicData.potensi, this._cachedPublicData.galeri);
      this.refreshIcons();
    }
  },

  filterGaleriCat(cat) {
    this.activeGaleriCategory = cat;
    if (this._cachedPublicData) {
      this.renderPotensiSection(this._cachedPublicData.potensi, this._cachedPublicData.galeri);
      this.refreshIcons();
    }
  },

  switchPotensiTab(tab) {
    ['potensi', 'galeri'].forEach(t => {
      document.getElementById(`potensi-panel-${t}`)?.classList.toggle('hidden', t !== tab);
      const btn = document.getElementById(`potensi-tab-${t}`);
      if (!btn) return;
      btn.classList.toggle('bg-[#1C5DDC]', t === tab);
      btn.classList.toggle('text-white', t === tab);
      btn.classList.toggle('text-[#64748B]', t !== tab);
    });
    this.refreshIcons();
  },

  renderPotensiCard(pt) {
    return `
      <article class="gov-card gov-card-hover overflow-hidden flex flex-col justify-between">
        <div>
          <div class="relative h-44 overflow-hidden">
            <img src="${pt.gambar_url}" alt="${pt.judul}" class="w-full h-full object-cover transition duration-300 hover:scale-105">
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#1E3A8A] text-[11px] font-bold shadow-sm">${pt.kategori}</span>
          </div>
          <div class="p-5 space-y-2">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center flex-shrink-0">
                <i data-lucide="${pt.ikon || 'sparkles'}" class="w-4 h-4"></i>
              </div>
              <h3 class="font-bold text-sm text-[#1E293B] leading-snug">${pt.judul}</h3>
            </div>
            <p class="text-xs text-[#64748B] leading-relaxed">${pt.ringkasan}</p>
          </div>
        </div>
        <div class="px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
          <span class="font-bold text-[#16A34A] bg-emerald-50 px-2.5 py-1 rounded-lg">${pt.indikator}</span>
          <span class="text-[#64748B] flex items-center gap-1"><i data-lucide="map-pin" class="w-3 h-3"></i> ${pt.lokasi}</span>
        </div>
      </article>
    `;
  },

  renderGaleriCard(g) {
    return `
      <div onclick="App.openGaleriModal('${g.id}')" class="gov-card gov-card-hover overflow-hidden cursor-pointer group">
        <div class="relative h-48 overflow-hidden">
          <img src="${g.gambar_url}" alt="${g.judul}" class="w-full h-full object-cover transition duration-300 group-hover:scale-105">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FEB52B] text-[#111827] text-[10px] font-bold">${g.kategori}</span>
          <div class="absolute bottom-3 left-3 right-3 text-white">
            <h3 class="font-bold text-sm leading-snug">${g.judul}</h3>
            <p class="text-[11px] text-slate-200 mt-0.5 flex items-center gap-1"><i data-lucide="map-pin" class="w-3 h-3"></i> ${g.lokasi}</p>
          </div>
        </div>
      </div>
    `;
  },

  async openGaleriModal(id) {
    const list = await db.getGaleriDesa();
    const g = list.find(x => x.id === id);
    if (!g) return;
    this.openModal(g.judul, `
      <div class="space-y-4">
        <img src="${g.gambar_url}" alt="${g.judul}" class="w-full max-h-[60vh] object-cover rounded-xl">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] font-bold">${g.kategori}</span>
          <span class="text-[#64748B] flex items-center gap-1"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${g.lokasi}</span>
        </div>
        <p class="text-sm text-[#1E293B] leading-relaxed">${g.deskripsi}</p>
      </div>
    `);
  },

  renderServiceCard(j) {
    return `
      <div class="gov-card gov-card-hover p-5 flex flex-col justify-between gap-4">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#1C5DDC] flex items-center justify-center flex-shrink-0">
                <i data-lucide="${j.icon || 'file-text'}" class="w-4 h-4"></i>
              </div>
              <span class="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#1C5DDC] text-[11px] font-bold">${j.kode_surat}</span>
            </div>
            <span class="text-[11px] text-[#64748B] font-medium">${j.estimasi_waktu}</span>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">${j.kategori || 'Umum'}</span>
            <h3 class="font-bold text-base text-[#111827] mt-0.5">${j.nama_surat}</h3>
          </div>
          <p class="text-xs text-[#64748B] line-clamp-2">${j.deskripsi}</p>
        </div>
        <div class="flex gap-2 pt-2 border-t border-slate-100">
          <button onclick="App.openDetailLayanan('${j.id}')" class="flex-1 py-2 text-xs font-bold text-[#1C5DDC] bg-[#EFF6FF] hover:bg-blue-100 rounded-xl transition">Detail & Syarat</button>
          <button onclick="App.handleAjukanShortcut('${j.id}')" class="flex-1 py-2 text-xs font-bold text-white bg-[#1C5DDC] hover:bg-[#0B2559] rounded-xl transition">Ajukan</button>
        </div>
      </div>
    `;
  },

  async filterLayananCat(cat) {
    this.activeLayananCategory = cat;
    await this.renderKatalogLayanan();
    this.refreshIcons();
  },

  async renderKatalogLayanan() {
    const q = (document.getElementById('search-layanan-input')?.value || '').toLowerCase();
    const allList = await db.getJenisSurat(true);
    const categories = ['Semua', ...new Set(allList.map(j => j.kategori).filter(Boolean))];
    const filterContainer = document.getElementById('layanan-kategori-filters');
    if (filterContainer) {
      filterContainer.innerHTML = categories.map(c => `
        <button onclick="App.filterLayananCat('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${this.activeLayananCategory === c ? 'bg-[#1C5DDC] text-white shadow-xs' : 'bg-white border border-slate-200 text-[#64748B] hover:border-blue-300'}">${c}</button>
      `).join('');
    }

    const list = allList.filter(j => {
      const matchSearch = j.nama_surat.toLowerCase().includes(q) || j.kode_surat.toLowerCase().includes(q) || (j.deskripsi || '').toLowerCase().includes(q);
      const matchCat = this.activeLayananCategory === 'Semua' || j.kategori === this.activeLayananCategory;
      return matchSearch && matchCat;
    });
    const grid = document.getElementById('layanan-catalog-grid');
    if (grid) {
      grid.innerHTML = list.length
        ? list.map(j => this.renderServiceCard(j)).join('')
        : `<div class="col-span-full gov-card p-8 text-center text-sm text-[#64748B]">Tidak ada layanan surat yang cocok dengan pencarian Anda.</div>`;
    }
  },

  async openDetailLayanan(jenisId) {
    const list = await db.getJenisSurat(true);
    const j = list.find(x => x.id === jenisId);
    if (!j) return;
    const reqs = await db.getPersyaratanSurat(jenisId);

    document.getElementById('detail-layanan-container').innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <span class="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#2563EB] text-xs font-bold">${j.kode_surat} • ${j.kategori}</span>
            <h1 class="text-2xl font-extrabold text-[#1E3A8A] mt-2">${j.nama_surat}</h1>
            <p class="text-sm text-[#64748B] mt-1">${j.deskripsi}</p>
          </div>
          <div class="text-right text-xs space-y-1">
            <p><span class="text-[#64748B]">Estimasi:</span> <strong>${j.estimasi_waktu}</strong></p>
            <p><span class="text-[#64748B]">Biaya:</span> <strong class="text-[#16A34A]">${j.biaya}</strong></p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="font-bold text-sm text-[#1E3A8A] mb-3">Persyaratan Dokumen</h3>
            <ul class="space-y-2 text-xs">
              ${reqs.map(r => `
                <li class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-[#1E293B]">${r.nama_dokumen} ${r.wajib ? '<span class="text-[#DC2626]">*Wajib</span>' : '(Opsional)'}</div>
                  <div class="text-[#64748B] mt-0.5">Format: ${r.format_diizinkan.toUpperCase()} • Maks ${r.maks_ukuran_kb} KB</div>
                </li>
              `).join('')}
            </ul>
          </div>
          <div>
            <h3 class="font-bold text-sm text-[#1E3A8A] mb-3">Prosedur Pelayanan</h3>
            <ol class="space-y-2 text-xs text-[#64748B]">
              ${(j.prosedur || []).map((step, i) => `
                <li class="flex gap-2.5 p-3 rounded-xl bg-[#EFF6FF]">
                  <span class="w-5 h-5 rounded-full bg-[#2563EB] text-white font-bold flex items-center justify-center flex-shrink-0">${i + 1}</span>
                  <span class="text-[#1E293B]">${step}</span>
                </li>
              `).join('')}
            </ol>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <a href="${this.buildWhatsAppUrl(`Halo Admin Desa Tembarak, saya ingin bertanya mengenai persyaratan layanan "${j.nama_surat}".`)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] border border-amber-300 font-bold text-xs sm:text-sm rounded-xl inline-flex items-center gap-2 transition">
            <i data-lucide="message-circle" class="w-4 h-4 text-[#0B2559]"></i> Tanya Syarat via WA
          </a>
          <button onclick="App.handleAjukanShortcut('${j.id}')" class="px-6 py-3 bg-[#2563EB] hover:bg-[#1E3A8A] text-white font-bold text-sm rounded-xl shadow">
            Ajukan ${j.nama_surat} Sekarang
          </button>
        </div>
      </div>
    `;
    this.navigateTo('detail-layanan');
    this.refreshIcons();
  },

  renderBeritaCard(b) {
    return `
      <article onclick="App.openBeritaDetail('${b.id}')" class="gov-card gov-card-hover overflow-hidden flex flex-col justify-between cursor-pointer group">
        <div>
          <div class="overflow-hidden">
            <img src="${b.gambar_url}" alt="${b.judul}" class="w-full h-44 object-cover transition duration-300 group-hover:scale-105">
          </div>
          <div class="p-5 space-y-2">
            <div class="flex items-center justify-between text-[11px] text-[#64748B]">
              <span class="font-bold text-[#FC351C]">${b.kategori}</span>
              <span>${PdfQrHelper.formatIndonesianDate(b.tanggal)}</span>
            </div>
            <h3 class="font-bold text-sm text-[#111827] group-hover:text-[#1C5DDC] transition line-clamp-2">${b.judul}</h3>
            <p class="text-xs text-[#64748B] line-clamp-2 leading-relaxed">${b.ringkasan}</p>
          </div>
        </div>
        <div class="px-5 pb-4 pt-1">
          <span class="inline-flex items-center gap-1 text-xs font-bold text-[#1C5DDC]">Baca Selengkapnya <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></span>
        </div>
      </article>
    `;
  },

  async openBeritaDetail(id) {
    const list = await db.getBerita();
    const b = list.find(x => x.id === id);
    if (!b) return;
    this.openModal(b.judul, `
      <div class="space-y-4">
        <img src="${b.gambar_url}" class="w-full h-56 object-cover rounded-xl">
        <div class="text-xs text-[#64748B]">${b.kategori} • ${new Date(b.tanggal).toLocaleDateString('id-ID')} • Oleh ${b.penulis}</div>
        <div class="text-sm text-[#1E293B] whitespace-pre-line leading-relaxed">${b.konten}</div>
      </div>
    `);
  },

  renderInformasiSection(berita, pengumuman, agenda) {
    const categories = ['Semua', ...new Set(berita.map(b => b.kategori))];
    document.getElementById('berita-kategori-filters').innerHTML = categories.map(c => `
      <button onclick="App.filterBeritaCat('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${this.activeBeritaCategory === c ? 'bg-[#1C5DDC] text-white shadow-xs' : 'bg-white border border-slate-200 text-[#64748B] hover:border-blue-300'}">${c}</button>
    `).join('');

    const filteredBerita = this.activeBeritaCategory === 'Semua' ? berita : berita.filter(b => b.kategori === this.activeBeritaCategory);
    document.getElementById('berita-list-grid').innerHTML = filteredBerita.map(b => this.renderBeritaCard(b)).join('');

    document.getElementById('info-panel-pengumuman').innerHTML = pengumuman.map(p => `
      <div class="gov-card p-5 border-l-4 border-l-[#FC351C]">
        <div class="flex items-center justify-between text-xs text-[#64748B] mb-1">
          <span class="font-bold text-[#FC351C] uppercase">${p.prioritas}</span>
          <span>${PdfQrHelper.formatIndonesianDate(p.tanggal)}</span>
        </div>
        <h3 class="font-bold text-base text-[#111827]">${p.judul}</h3>
        <p class="text-xs text-[#64748B] mt-1 leading-relaxed">${p.konten}</p>
      </div>
    `).join('');

    this.renderAgendaPageSection(agenda);
  },

  async filterBeritaCat(cat) {
    this.activeBeritaCategory = cat;
    const [berita, pengumuman, agenda] = await Promise.all([db.getBerita(), db.getPengumuman(), db.getAgenda()]);
    this.renderInformasiSection(berita, pengumuman, agenda);
    this.refreshIcons();
  },

  switchInfoTab(tab) {
    ['berita', 'pengumuman', 'agenda'].forEach(t => {
      document.getElementById(`info-panel-${t}`)?.classList.toggle('hidden', t !== tab);
      const btn = document.getElementById(`info-tab-${t}`);
      if (!btn) return;
      btn.classList.toggle('bg-[#1C5DDC]', t === tab);
      btn.classList.toggle('text-white', t === tab);
      btn.classList.toggle('text-[#64748B]', t !== tab);
    });
    this.refreshIcons();
  },

  async renderCharts() {
    if (!window.Chart) return;
    const stat = await db.getStatistik();
    Object.values(this.charts).forEach(c => c?.destroy());

    this.charts.gender = new Chart(document.getElementById('chart-gender'), {
      type: 'doughnut',
      data: {
        labels: ['Laki-laki', 'Perempuan'],
        datasets: [{ data: [stat.laki_laki, stat.perempuan], backgroundColor: ['#1C5DDC', '#FEB52B'], borderWidth: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: '64%' }
    });

    this.charts.edu = new Chart(document.getElementById('chart-education'), {
      type: 'bar',
      data: {
        labels: stat.data_pendidikan.map(x => x.label),
        datasets: [{ label: 'Penduduk', data: stat.data_pendidikan.map(x => x.jumlah), backgroundColor: '#0B2559', borderRadius: 8 }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    this.charts.jobs = new Chart(document.getElementById('chart-jobs'), {
      type: 'bar',
      data: {
        labels: stat.data_pekerjaan.map(x => x.label),
        datasets: [{ label: 'Penduduk', data: stat.data_pekerjaan.map(x => x.jumlah), backgroundColor: '#1C5DDC', borderRadius: 8 }]
      },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false }
    });

    this.charts.dusun = new Chart(document.getElementById('chart-dusun'), {
      type: 'bar',
      data: {
        labels: stat.data_dusun.map(x => x.label),
        datasets: [{ label: 'Penduduk', data: stat.data_dusun.map(x => x.jumlah), backgroundColor: '#FEB52B', borderRadius: 8 }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  },

  escapeHtml(text = '') {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  escapeAttr(text = '') {
    return this.escapeHtml(text);
  },

  buildPerangkatCardsHtml(perangkat = []) {
    return (perangkat || []).map(p => `
      <div class="gov-card p-5 text-center space-y-2.5">
        ${p.foto_url
          ? `<img src="${p.foto_url}" alt="${this.escapeHtml(p.nama)}" class="w-20 h-20 rounded-full object-cover object-top mx-auto border-2 border-[#1C5DDC]/30 shadow-xs">`
          : `<div class="w-16 h-16 rounded-full bg-gradient-to-br from-[#0B2559] to-[#1C5DDC] text-white font-extrabold text-base tracking-wide flex items-center justify-center mx-auto border-2 border-[#EFF6FF] shadow-xs">${this.getInitials(p.nama)}</div>`
        }
        <h3 class="font-bold text-sm text-[#1E293B]">${this.escapeHtml(p.nama)}</h3>
        <p class="text-xs font-bold text-[#2563EB]">${this.escapeHtml(p.jabatan)}</p>
        <p class="text-[11px] text-[#64748B]">${p.nip && p.nip !== '-' ? `NIP/Ket: ${this.escapeHtml(p.nip)}` : 'Perangkat Desa Tembarak'}</p>
      </div>
    `).join('');
  },

  getLayananIconTheme(kodeSurat = '') {
    const blue1 = { bg: 'bg-[#EFF6FF]', ring: 'border-blue-200', text: 'text-[#1C5DDC]', accentBg: 'bg-[#0B2559]' };
    const blue2 = { bg: 'bg-[#E0F2FE]', ring: 'border-sky-200', text: 'text-[#0284C7]', accentBg: 'bg-[#1C5DDC]' };
    const yellow1 = { bg: 'bg-[#FEF3C7]', ring: 'border-amber-200', text: 'text-[#D97706]', accentBg: 'bg-[#0B2559]' };
    const yellow2 = { bg: 'bg-[#FEF9C3]', ring: 'border-yellow-300', text: 'text-[#B45309]', accentBg: 'bg-[#1C5DDC]' };
    const map = {
      DOMISILI: { ...blue2, icon: 'home', accentIcon: 'map-pin' },
      SKU: { ...yellow1, icon: 'store', accentIcon: 'trending-up' },
      SKTM: { ...blue1, icon: 'heart-handshake', accentIcon: 'sparkles' },
      SKCK: { ...yellow2, icon: 'shield-check', accentIcon: 'check' },
      KELAHIRAN: { ...blue2, icon: 'baby', accentIcon: 'heart' },
      KEMATIAN: { ...yellow1, icon: 'file-minus', accentIcon: 'clock' },
      NIKAH: { ...blue1, icon: 'heart', accentIcon: 'users' },
      PINDAH: { ...yellow2, icon: 'truck', accentIcon: 'navigation' },
      BELUM_NIKAH: { ...blue2, icon: 'user-check', accentIcon: 'check-circle-2' },
      PENGHASILAN: { ...yellow1, icon: 'wallet', accentIcon: 'banknote' },
      KEHILANGAN: { ...blue1, icon: 'alert-triangle', accentIcon: 'search' },
      KTP_KK: { ...yellow2, icon: 'credit-card', accentIcon: 'user' },
      IZIN_KERAMAIAN: { ...blue2, icon: 'megaphone', accentIcon: 'calendar' },
      WARIS_TANAH: { ...yellow1, icon: 'landmark', accentIcon: 'map' }
    };
    return map[kodeSurat] || { ...blue1, icon: 'file-text', accentIcon: 'file' };
  },

  buildLayananCircularButtonsHtml(jenisList = []) {
    return (jenisList || []).map(j => {
      const t = this.getLayananIconTheme(j.kode_surat);
      const label = (j.nama_surat || '').replace(/^Surat Keterangan /i, 'SK ').replace(/^Surat Pengantar /i, 'Pengantar ');
      return `
        <button type="button" onclick="App.openDetailLayanan('${j.id}')" title="${this.escapeHtml(j.nama_surat)}" class="group p-3 sm:p-3.5 rounded-2xl border border-transparent hover:border-slate-300 hover:bg-slate-50/90 hover:shadow-xs transition flex flex-col items-center text-center gap-2.5">
          <div class="relative w-16 h-16 rounded-full ${t.bg} border-2 ${t.ring} flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform duration-200">
            <i data-lucide="${t.icon}" class="w-7 h-7 ${t.text}"></i>
            <span class="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full ${t.accentBg} text-white border-2 border-white flex items-center justify-center shadow-xs">
              <i data-lucide="${t.accentIcon}" class="w-3 h-3"></i>
            </span>
          </div>
          <span class="text-xs font-semibold text-slate-700 group-hover:text-[#0B2559] leading-snug">${this.escapeHtml(label)}</span>
        </button>
      `;
    }).join('');
  },

  buildAnimatedDusunMapHtml({ mode = 'potensi', mountPrefix = 'dock', dusunList = [], stat = null, selectedId = 'dusun-induk' } = {}) {
    const safeList = Array.isArray(dusunList) && dusunList.length ? dusunList : [];
    if (!safeList.length) return '';
    const active = safeList.find(d => d.id === selectedId) || safeList[0];
    const totalPenduduk = Number(stat?.total_penduduk) || safeList.reduce((acc, d) => acc + Number(d.penduduk || 0), 0) || 4280;
    const isDataMode = mode === 'data';

    const pctTotal = Math.round((Number(active.penduduk) / totalPenduduk) * 1000) / 10;
    const malePct = Math.round((Number(active.laki_laki) / Math.max(1, Number(active.penduduk))) * 100);
    const femalePct = 100 - malePct;

    return `
      <div class="space-y-4">
        <!-- Quick Dusun Selector Pills -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1.5">
            ${safeList.map(d => {
              const isSel = d.id === active.id;
              return `
                <button type="button" onclick="App.selectDusunMap('${mode}', '${d.id}', '${mountPrefix}')" class="px-3 py-1.5 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 ${isSel ? 'text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'}" style="${isSel ? `background-color:${d.warna};` : ''}">
                  <span class="w-2 h-2 rounded-full ${isSel ? 'bg-white' : ''}" style="${!isSel ? `background-color:${d.warna};` : ''}"></span>
                  <span>${this.escapeHtml(d.nama)}</span>
                </button>
              `;
            }).join('')}
          </div>
          <span class="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-[#1C5DDC] animate-pulse"></span> Klik titik pada peta animasi desa
          </span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <!-- Interactive Animated Village Vector Map -->
          <div class="lg:col-span-7">
            <div class="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-gradient-to-br from-[#EFF6FF] via-[#FFFFFF] to-[#FFFBEB] border border-blue-200/70 shadow-inner select-none">
              <svg viewBox="0 0 640 400" class="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-label="Peta Animasi Desa Tembarak">
                <defs>
                  <pattern id="sawahGrid-${mountPrefix}-${mode}" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#BBF7D0" stroke-width="0.9" opacity="0.65" />
                  </pattern>
                </defs>

                <!-- Base zones & rice fields on East/South -->
                <rect x="0" y="0" width="640" height="400" fill="url(#sawahGrid-${mountPrefix}-${mode})" opacity="0.5" />
                <path d="M 380,45 L 545,45 L 515,365 L 350,365 Z" fill="#DCFCE7" opacity="0.68" />
                <path d="M 75,220 L 245,220 L 235,345 L 75,335 Z" fill="#FEF3C7" opacity="0.45" />
                <path d="M 135,55 L 330,55 L 330,170 L 135,170 Z" fill="#E0F2FE" opacity="0.48" />
                <path d="M 215,155 L 395,155 L 385,295 L 220,295 Z" fill="#EFF6FF" opacity="0.62" />

                <!-- Dashed Desa Tembarak Outer Boundary -->
                <path d="M 72,48 L 512,42 L 492,356 L 78,352 Z" fill="none" stroke="#1C5DDC" stroke-width="2" stroke-dasharray="7 5" opacity="0.45" />

                <!-- Sungai Brantas (East Animated River Flow) -->
                <path d="M 555,-10 C 520,85 575,180 532,275 C 508,330 540,380 518,415" fill="none" stroke="#93C5FD" stroke-width="26" stroke-linecap="round" opacity="0.55" />
                <path d="M 555,-10 C 520,85 575,180 532,275 C 508,330 540,380 518,415" fill="none" stroke="#0284C7" stroke-width="14" stroke-linecap="round" opacity="0.5" />
                <path d="M 555,-10 C 520,85 575,180 532,275 C 508,330 540,380 518,415" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" class="map-river-flow" />

                <!-- Main Village Roads & Animated Route Connectors -->
                <path d="M 50,210 Q 250,205 565,190" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" />
                <path d="M 50,210 Q 250,205 565,190" fill="none" stroke="#64748B" stroke-width="4" stroke-linecap="round" opacity="0.35" />
                <path d="M 288,220 L 210,98 M 288,220 L 140,260 M 288,220 L 442,180" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" />
                <path d="M 288,220 L 210,98 M 288,220 L 140,260 M 288,220 L 442,180" fill="none" stroke="#1C5DDC" stroke-width="2.2" stroke-linecap="round" opacity="0.55" class="map-road-dash" />

                <!-- Neighborhood / Geographic Labels -->
                <text x="320" y="24" text-anchor="middle" fill="#64748B" font-size="10" font-weight="700">UTARA: DESA PELEM</text>
                <text x="300" y="384" text-anchor="middle" fill="#64748B" font-size="10" font-weight="700">SELATAN: DESA DRENGES</text>
                <text x="36" y="196" fill="#64748B" font-size="9.5" font-weight="700" transform="rotate(-90 36 196)">BARAT: DESA KEPUH</text>
                <text x="582" y="215" fill="#0369A1" font-size="10" font-weight="800" transform="rotate(-84 582 215)">SUNGAI BRANTAS</text>
                <text x="295" y="198" text-anchor="middle" fill="#475569" font-size="9" font-weight="700">Jl. Imam Bonjol Tembarak</text>

                <!-- Compass Rose -->
                <g transform="translate(592, 42)">
                  <circle cx="0" cy="0" r="16" fill="#FFFFFF" fill-opacity="0.92" stroke="#CBD5E1" stroke-width="1.2" />
                  <polygon points="0,-10 3.5,2 0,-1 -3.5,2" fill="#FEB52B" />
                  <polygon points="0,10 3.5,-2 0,1 -3.5,-2" fill="#0B2559" />
                  <text x="0" y="-12" text-anchor="middle" fill="#0B2559" font-size="7.5" font-weight="800">U</text>
                </g>
              </svg>

              <!-- Legend Overlay Top-Left -->
              <div class="hidden sm:block absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-sm border border-blue-100 shadow-xs text-[10px]">
                <div class="font-extrabold text-[#0B2559]">${isDataMode ? 'Peta Statistik Penduduk per Dusun' : 'Peta Sebaran Potensi Dusun'}</div>
                <div class="text-slate-500">Desa Tembarak • 111,47 Ha (25 RT / 10 RW)</div>
              </div>

              <!-- Animated Dusun Marker Hotspots -->
              ${safeList.map(d => {
                const isSel = d.id === active.id;
                const dShare = Math.round((Number(d.penduduk) / totalPenduduk) * 100);
                const topPill = isDataMode
                  ? `${Number(d.penduduk).toLocaleString('id-ID')} Jiwa (${dShare}%)`
                  : d.potensi_badge;
                return `
                  <button type="button" onclick="App.selectDusunMap('${mode}', '${d.id}', '${mountPrefix}')" style="left: ${d.x_pct}%; top: ${d.y_pct}%;" class="map-hotspot ${isSel ? 'is-selected' : ''} absolute flex flex-col items-center focus:outline-none">
                    <div class="mb-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg shadow-md border text-[9px] sm:text-[10px] font-extrabold whitespace-nowrap transition ${isSel ? 'bg-[#0B2559] text-white border-[#FEB52B]' : 'bg-white/95 text-[#0B2559] border-blue-200/70 hover:border-[#1C5DDC]'}">
                      ${isDataMode
                        ? `<span class="${isSel ? 'text-[#FEB52B]' : 'text-[#1C5DDC]'}">${topPill}</span>`
                        : `<span>${this.escapeHtml(d.nama)}</span>`}
                    </div>
                    <div class="relative flex items-center justify-center">
                      <span class="map-pin-pulse absolute w-9 h-9 sm:w-10 sm:h-10 rounded-full" style="background-color: ${d.warna}; opacity: 0.35;"></span>
                      <span class="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white" style="background-color: ${d.warna};">
                        <i data-lucide="${d.ikon || 'map-pin'}" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>
                      </span>
                    </div>
                    <span class="mt-1 px-2 py-0.5 rounded-full bg-white/95 text-slate-700 border border-slate-200/80 text-[8px] sm:text-[9px] font-bold shadow-xs whitespace-nowrap">
                      ${isDataMode ? `${this.escapeHtml(d.nama)} • ${d.kk} KK` : this.escapeHtml(d.rw_range)}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Interactive Inspector Side Panel -->
          <div class="lg:col-span-5 flex flex-col">
            ${isDataMode ? `
              <div class="gov-card p-5 flex-1 flex flex-col justify-between gap-4 border-t-4" style="border-top-color: ${active.warna};">
                <div class="space-y-4">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EFF6FF] text-[#1C5DDC]">${this.escapeHtml(active.rw_range)} • ${active.rt_count} RT</span>
                      <h3 class="font-extrabold text-base sm:text-lg text-[#0B2559] mt-1">${this.escapeHtml(active.nama)}</h3>
                    </div>
                    <div class="text-right">
                      <span class="block text-[10px] text-slate-400 font-semibold">Proporsi Desa</span>
                      <span class="text-sm font-extrabold text-[#19AE5D]">${pctTotal}%</span>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                      <span class="text-[11px] text-slate-500">Jumlah Penduduk</span>
                      <p class="text-xl font-extrabold text-[#0B2559] mt-0.5">${Number(active.penduduk).toLocaleString('id-ID')} <span class="text-xs font-semibold text-slate-500">Jiwa</span></p>
                    </div>
                    <div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                      <span class="text-[11px] text-slate-500">Kepala Keluarga</span>
                      <p class="text-xl font-extrabold text-[#1C5DDC] mt-0.5">${Number(active.kk).toLocaleString('id-ID')} <span class="text-xs font-semibold text-slate-500">KK</span></p>
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between text-[11px] font-semibold">
                      <span class="text-[#1C5DDC]">Laki-laki: ${Number(active.laki_laki).toLocaleString('id-ID')} (${malePct}%)</span>
                      <span class="text-[#D97706]">Perempuan: ${Number(active.perempuan).toLocaleString('id-ID')} (${femalePct}%)</span>
                    </div>
                    <div class="w-full h-2.5 rounded-full bg-amber-200 overflow-hidden flex">
                      <div class="bg-[#1C5DDC] h-full transition-all duration-500" style="width: ${malePct}%;"></div>
                    </div>
                  </div>

                  <div class="space-y-2 text-xs pt-2 border-t border-slate-100">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-slate-500">Pekerjaan Dominan:</span>
                      <strong class="text-slate-800 text-right">${this.escapeHtml(active.pekerjaan_dominan)}</strong>
                    </div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-slate-500">Pendidikan Dominan:</span>
                      <strong class="text-slate-800 text-right">${this.escapeHtml(active.pendidikan_dominan)}</strong>
                    </div>
                  </div>
                </div>

                <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span class="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">Data Resmi Wilayah Desa Tembarak</span>
                  ${mountPrefix === 'dock' ? `<button type="button" onclick="App.navigateTo('statistik')" class="text-xs font-bold text-[#1C5DDC] hover:underline inline-flex items-center gap-1">Lihat Grafik Chart <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>` : ''}
                </div>
              </div>
            ` : `
              <div class="gov-card overflow-hidden flex-1 flex flex-col justify-between border-t-4" style="border-top-color: ${active.warna};">
                <div>
                  <div class="relative h-40 overflow-hidden bg-slate-900">
                    <img src="${active.gambar_url}" alt="${this.escapeHtml(active.nama)}" class="w-full h-full object-cover">
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/20 to-transparent"></div>
                    <div class="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FEB52B] text-[#111827]">${this.escapeHtml(active.rw_range)}</span>
                      <h3 class="font-extrabold text-base mt-1 leading-tight">${this.escapeHtml(active.nama)}</h3>
                    </div>
                  </div>
                  <div class="p-4 sm:p-5 space-y-3">
                    <div>
                      <p class="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">Potensi Unggulan Dusun</p>
                      <h4 class="font-bold text-sm text-[#0B2559] mt-0.5">${this.escapeHtml(active.potensi_judul)}</h4>
                      <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${this.escapeHtml(active.potensi_ringkas)}</p>
                    </div>
                    <ul class="space-y-1.5 text-xs text-slate-700">
                      ${(active.potensi_poin || []).map(pt => `
                        <li class="flex items-start gap-2">
                          <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-[#1C5DDC] flex-shrink-0 mt-0.5"></i>
                          <span>${this.escapeHtml(pt)}</span>
                        </li>
                      `).join('')}
                    </ul>
                  </div>
                </div>
                <div class="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span class="font-bold text-slate-500">${Number(active.penduduk).toLocaleString('id-ID')} Penduduk</span>
                  ${mountPrefix === 'dock' ? `<button type="button" onclick="App.navigateTo('potensi')" class="font-bold text-[#1C5DDC] hover:underline inline-flex items-center gap-1">Semua Potensi &amp; Galeri <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>` : ''}
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  },

  selectDusunMap(mode, dusunId, mountPrefix = 'dock') {
    if (mode === 'data') this.selectedDataDusunId = dusunId;
    else this.selectedPotensiDusunId = dusunId;

    const targetId = `${mountPrefix}-${mode}-map-container`;
    const container = document.getElementById(targetId);
    if (container && this._cachedPublicData?.petaDusun) {
      container.innerHTML = this.buildAnimatedDusunMapHtml({
        mode,
        mountPrefix,
        dusunList: this._cachedPublicData.petaDusun,
        stat: this._cachedPublicData.stat,
        selectedId: dusunId
      });
      this.refreshIcons();
    }
  },

  renderStatistikMapPanel() {
    const wrap = document.getElementById('page-statistik-map-wrap');
    if (wrap && this._cachedPublicData?.petaDusun) {
      wrap.innerHTML = `
        <div class="gov-card p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 class="text-base sm:text-lg font-extrabold text-[#0B2559]">Peta Interaktif Angka Statistik per Dusun</h2>
              <p class="text-xs text-slate-500">Arahkan atau klik masing-masing dusun untuk melihat angka kependudukan terperinci.</p>
            </div>
          </div>
          <div id="page-data-map-container">
            ${this.buildAnimatedDusunMapHtml({
              mode: 'data',
              mountPrefix: 'page',
              dusunList: this._cachedPublicData.petaDusun,
              stat: this._cachedPublicData.stat,
              selectedId: this.selectedDataDusunId
            })}
          </div>
        </div>
      `;
    }
  },

  toggleBerandaDock(tab) {
    if (this.activeBerandaDock === tab) {
      this.closeBerandaDock();
      return;
    }
    this.activeBerandaDock = tab;
    this.renderBerandaDockPanel();
  },

  closeBerandaDock() {
    this.activeBerandaDock = null;
    const panel = document.getElementById('beranda-dock-panel');
    if (panel) {
      panel.classList.add('hidden');
      panel.innerHTML = '';
    }
    document.querySelectorAll('.beranda-dock-btn').forEach(btn => btn.classList.remove('is-active'));
  },

  filterDockBeritaCat(cat) {
    this.activeDockBeritaCategory = cat;
    if (this.activeBerandaDock === 'berita') {
      this.renderBerandaDockPanel();
    }
  },

  async renderBerandaDockPanel() {
    const panel = document.getElementById('beranda-dock-panel');
    if (!panel) return;
    const tab = this.activeBerandaDock;
    if (!tab) {
      this.closeBerandaDock();
      return;
    }

    document.querySelectorAll('.beranda-dock-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-dock-tab') === tab);
    });

    if (!this._cachedPublicData) {
      await this.loadPublicData();
    }
    const { profil, kontak, perangkat, jenisList, berita, agenda, stat, petaDusun } = this._cachedPublicData;
    const sess = db.getSession();

    const headerBand = (tag, title, sub = '') => `
      <div class="flex flex-wrap items-start justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#1C5DDC]">${tag}</span>
          <h2 class="text-lg sm:text-xl font-extrabold text-[#0B2559] mt-0.5"><span class="highlight-motion-blue highlight-underline">${title}</span></h2>
          ${sub ? `<p class="text-xs text-slate-500 mt-1.5">${sub}</p>` : ''}
        </div>
        <button type="button" onclick="App.closeBerandaDock()" class="px-3 py-1.5 rounded-full bg-[#EFF6FF] hover:bg-blue-100 text-[#0B2559] text-xs font-bold inline-flex items-center gap-1 transition">
          <i data-lucide="x" class="w-3.5 h-3.5"></i> Tutup
        </button>
      </div>
    `;

    let innerHtml = '';

    if (tab === 'ajukan') {
      innerHtml = `
        <div class="gov-card dock-panel-enter motion-activity p-5 sm:p-7 space-y-6">
          ${headerBand('Pengajuan Surat & Layanan Administrasi', 'Ajukan Surat Online Desa Tembarak', `Pilih salah satu dari ${jenisList.length} jenis layanan surat di bawah untuk melihat persyaratan, prosedur, dan ajukan secara daring.`)}

          <!-- Daftar Seluruh Layanan Surat (Button Ikon Bersih White-Blue-Yellow) -->
          <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2 sm:gap-3">
            ${this.buildLayananCircularButtonsHtml(jenisList)}
          </div>

          <!-- Ringkasan Alur & Cek Status Tracking + Notif WA -->
          <div class="pt-5 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-[#EFF6FF]/60 rounded-2xl p-4 sm:p-5 border border-blue-100">
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700">
              <span class="inline-flex items-center gap-2"><span class="w-5 h-5 rounded-full bg-[#1C5DDC] text-white text-[11px] font-bold flex items-center justify-center">1</span><strong>Pilih Jenis Surat</strong></span>
              <span class="inline-flex items-center gap-2"><span class="w-5 h-5 rounded-full bg-[#0B2559] text-white text-[11px] font-bold flex items-center justify-center">2</span><strong>Lengkapi Data &amp; Syarat</strong></span>
              <span class="inline-flex items-center gap-2"><span class="w-5 h-5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[11px] font-extrabold flex items-center justify-center">3</span><strong>Notif WA, Tracking &amp; TTE</strong></span>
            </div>
            <div class="flex flex-wrap items-center gap-2 flex-shrink-0">
              <form id="dock-quick-track-form" class="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-blue-200 shadow-2xs">
                <input id="dock-track-tiket" type="text" placeholder="Cek Tiket (REG-2026-0001)" class="px-2.5 py-1.5 text-xs bg-transparent focus:outline-none w-40 sm:w-44 font-mono uppercase text-[#0B2559]">
                <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] text-[11px] font-extrabold whitespace-nowrap">Lacak &amp; WA</button>
              </form>
              ${sess?.isLoggedIn && sess.user.role === 'warga'
                ? `<button type="button" onclick="App.handleAjukanShortcut()" class="px-4 py-2.5 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-xs font-bold shadow-sm transition inline-flex items-center gap-1.5"><i data-lucide="file-plus-2" class="w-4 h-4 text-[#FEB52B]"></i> Ajukan Baru</button>`
                : `<button type="button" onclick="App.openAuthPage('warga', 'login')" class="px-4 py-2.5 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white text-xs font-bold shadow-sm transition inline-flex items-center gap-1.5"><i data-lucide="log-in" class="w-4 h-4 text-[#FEB52B]"></i> Masuk</button>`}
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'profil') {
      innerHtml = `
        <div class="gov-card dock-panel-enter motion-activity p-5 sm:p-7 space-y-8">
          ${headerBand('Mengenal Desa Tembarak', `Profil Desa ${this.escapeHtml(profil.nama_desa)}`, `${this.escapeHtml(profil.kecamatan)}, ${this.escapeHtml(profil.kabupaten)}, ${this.escapeHtml(profil.provinsi)}`)}

          <!-- 1. Video Profil Resmi -->
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-extrabold text-base text-[#0B2559] flex items-center gap-2">
                <i data-lucide="video" class="w-4 h-4 text-[#FEB52B]"></i> 1. Video Profil Desa Tembarak
              </h3>
              <a href="${profil.video_profil_watch_url || 'https://www.youtube.com/watch?v=QKRMfvjttvw'}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-1.5 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-[#FEB52B] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs">
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Buka di YouTube
              </a>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div class="lg:col-span-7">
                <div id="dock-profil-video-wrap" class="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm"></div>
              </div>
              <div class="lg:col-span-5 bg-[#EFF6FF]/60 rounded-2xl p-4 sm:p-5 border border-blue-100 space-y-2.5">
                <p class="font-bold text-xs text-[#0B2559]">${this.escapeHtml(profil.video_profil_judul)}</p>
                <p class="text-[11px] text-slate-500">Kanal: ${this.escapeHtml(profil.video_profil_sumber || 'BINA PEMDES KAB. NGANJUK')}</p>
                <ul class="space-y-2 text-xs text-slate-700 pt-1">
                  ${(profil.video_highlights || []).map(item => `
                    <li class="flex items-start gap-2">
                      <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-[#1C5DDC] flex-shrink-0 mt-0.5"></i>
                      <span>${this.escapeHtml(item)}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>
            </div>
          </div>

          <!-- 2. Profil Singkat & Sambutan Kepala Desa -->
          <div class="pt-6 border-t border-slate-100 space-y-4">
            <h3 class="font-extrabold text-base text-[#0B2559] flex items-center gap-2">
              <i data-lucide="book-open" class="w-4 h-4 text-[#1C5DDC]"></i> 2. Profil Singkat &amp; Sambutan Kepala Desa
            </h3>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200/80">
              <div class="lg:col-span-3 flex flex-col items-center text-center gap-2.5">
                <img src="${profil.foto_kades_url || 'assets/img/kades-johan-harmoko.jpg'}" alt="${this.escapeHtml(profil.nama_kades)}" class="w-24 h-32 rounded-2xl object-cover object-top border-2 border-[#FEB52B] shadow-sm bg-[#0B2559]">
                <div>
                  <span class="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#0B2559] text-[10px] font-bold">Kepala Desa</span>
                  <p class="font-extrabold text-sm text-[#0B2559] mt-1">${this.escapeHtml(profil.nama_kades)}</p>
                </div>
              </div>
              <div class="lg:col-span-9 space-y-3">
                <blockquote class="text-xs sm:text-sm text-slate-700 italic border-l-4 border-[#FEB52B] pl-3.5 leading-relaxed">"${this.escapeHtml(profil.sambutan_kades)}"</blockquote>
                <p class="text-xs text-slate-600 leading-relaxed">${this.escapeHtml(profil.sejarah)}</p>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                  <div class="p-2.5 rounded-xl bg-white border border-blue-100"><span class="text-slate-400 block">Luas Wilayah</span><strong class="text-[#0B2559]">${this.escapeHtml(profil.luas_wilayah)}</strong></div>
                  <div class="p-2.5 rounded-xl bg-white border border-blue-100"><span class="text-slate-400 block">Wilayah</span><strong class="text-[#0B2559]">${stat.rt_count} RT / ${stat.rw_count} RW</strong></div>
                  <div class="p-2.5 rounded-xl bg-white border border-blue-100"><span class="text-slate-400 block">Ketinggian</span><strong class="text-[#0B2559]">${this.escapeHtml(profil.ketinggian)}</strong></div>
                  <div class="p-2.5 rounded-xl bg-white border border-blue-100"><span class="text-slate-400 block">Batas Timur</span><strong class="text-[#0B2559]">${this.escapeHtml(profil.batas_timur)}</strong></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. Visi dan Misi -->
          <div class="pt-6 border-t border-slate-100 space-y-4">
            <h3 class="font-extrabold text-base text-[#0B2559] flex items-center gap-2">
              <i data-lucide="target" class="w-4 h-4 text-[#1C5DDC]"></i> 3. Visi dan Misi Desa Tembarak
            </h3>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div class="lg:col-span-5 p-5 rounded-2xl bg-[#EFF6FF] border border-blue-200/80 space-y-2">
                <span class="px-2.5 py-0.5 rounded-full bg-[#0B2559] text-[#FEB52B] text-[10px] font-bold uppercase">Visi Desa</span>
                <p class="text-sm font-bold text-[#0B2559] leading-relaxed">${this.escapeHtml(profil.visi)}</p>
                <div class="pt-2 text-[11px] text-slate-600">
                  <p><strong>Alamat Kantor:</strong> ${this.escapeHtml(kontak.alamat)}</p>
                </div>
              </div>
              <div class="lg:col-span-7 p-5 rounded-2xl bg-[#FFFBEB]/60 border border-amber-200/80 space-y-2">
                <span class="px-2.5 py-0.5 rounded-full bg-[#FEB52B] text-[#0B2559] text-[10px] font-extrabold uppercase">Misi Pembangunan Desa</span>
                <ul class="space-y-2 text-xs text-slate-700 pt-1">
                  ${(profil.misi || []).map((m, idx) => `
                    <li class="flex gap-2.5">
                      <span class="w-5 h-5 rounded-full bg-white border border-amber-200 font-bold text-[#0B2559] flex items-center justify-center flex-shrink-0">${idx + 1}</span>
                      <span class="leading-relaxed">${this.escapeHtml(m)}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>
            </div>
          </div>

          <!-- 4. Perangkat Desa -->
          <div class="pt-6 border-t border-slate-100 space-y-4">
            <h3 class="font-extrabold text-base text-[#0B2559] flex items-center gap-2">
              <i data-lucide="users" class="w-4 h-4 text-[#FEB52B]"></i> 4. Struktur Organisasi &amp; Perangkat Desa
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${this.buildPerangkatCardsHtml(perangkat)}
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'berita') {
      const categories = ['Semua', ...new Set(berita.map(b => b.kategori))];
      const filteredBerita = this.activeDockBeritaCategory === 'Semua'
        ? berita
        : berita.filter(b => b.kategori === this.activeDockBeritaCategory);
      innerHtml = `
        <div class="gov-card dock-panel-enter motion-activity p-5 sm:p-7 space-y-5">
          ${headerBand('Kabar Resmi Desa', 'Berita Terkini Desa Tembarak', 'Klik berita untuk membaca liputan lengkap.')}
          <div class="flex flex-wrap gap-2">
            ${categories.map(c => `
              <button type="button" onclick="App.filterDockBeritaCat('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${this.activeDockBeritaCategory === c ? 'bg-[#0B2559] text-[#FEB52B] shadow-xs' : 'bg-white border border-slate-200 text-[#64748B] hover:border-blue-300'}">${c}</button>
            `).join('')}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${filteredBerita.map(b => this.renderBeritaCard(b)).join('')}
          </div>
        </div>
      `;
    } else if (tab === 'agenda') {
      innerHtml = `
        <div class="gov-card dock-panel-enter motion-activity p-5 sm:p-7 space-y-5">
          ${headerBand('Jadwal Kegiatan Resmi', 'Agenda Desa Tembarak', 'Klik tanggal bertanda untuk menyaring agenda kegiatan.')}
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div id="dock-agenda-calendar" class="lg:col-span-5 gov-card p-5"></div>
            <div class="lg:col-span-7 gov-card p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 class="font-bold text-sm text-[#0B2559]">Daftar Agenda Terjadwal</h3>
                  <p id="dock-agenda-date-label" class="text-xs text-[#64748B]">Menampilkan seluruh agenda terjadwal</p>
                </div>
                <div class="flex items-center gap-1.5 text-xs" id="dock-agenda-filters">
                  <button type="button" data-agenda-filter="all">Semua</button>
                  <button type="button" data-agenda-filter="week">Minggu Ini</button>
                  <button type="button" data-agenda-filter="month">Bulan Ini</button>
                </div>
              </div>
              <div id="dock-agenda-list" class="space-y-3"></div>
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'potensi') {
      innerHtml = `
        <div class="gov-card dock-panel-enter motion-activity p-5 sm:p-7 space-y-4">
          ${headerBand('Peta Potensi Wilayah Dusun', 'Potensi Desa Tembarak', 'Peta animasi interaktif menampilkan potensi unggulan di setiap dusun Desa Tembarak.')}
          <div id="dock-potensi-map-container">
            ${this.buildAnimatedDusunMapHtml({
              mode: 'potensi',
              mountPrefix: 'dock',
              dusunList: petaDusun,
              stat,
              selectedId: this.selectedPotensiDusunId
            })}
          </div>
        </div>
      `;
    } else if (tab === 'data') {
      innerHtml = `
        <div class="gov-card dock-panel-enter motion-activity p-5 sm:p-7 space-y-5">
          ${headerBand('Statistik Wilayah Berbasis Peta', 'Data Desa & Angka Statistik Dusun', 'Peta animasi interaktif menampilkan jumlah penduduk, kepala keluarga, dan profil demografi tiap dusun.')}
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-3.5 rounded-xl bg-[#0B2559] text-white"><span class="text-[11px] text-blue-200">Total Penduduk</span><p class="text-xl font-extrabold mt-0.5">${Number(stat.total_penduduk).toLocaleString('id-ID')}</p></div>
            <div class="p-3.5 rounded-xl bg-[#1C5DDC] text-white"><span class="text-[11px] text-blue-100">Kepala Keluarga</span><p class="text-xl font-extrabold mt-0.5">${Number(stat.jumlah_kk).toLocaleString('id-ID')}</p></div>
            <div class="p-3.5 rounded-xl bg-[#EFF6FF] border border-blue-100 text-[#0B2559]"><span class="text-[11px] text-slate-500">Wilayah RT / RW</span><p class="text-xl font-extrabold mt-0.5">${stat.rt_count} / ${stat.rw_count}</p></div>
            <div class="p-3.5 rounded-xl bg-[#FEF3C7] border border-amber-200 text-[#0B2559]"><span class="text-[11px] text-amber-800">Wilayah Dusun</span><p class="text-xl font-extrabold mt-0.5">${petaDusun.length} Dusun</p></div>
          </div>
          <div id="dock-data-map-container">
            ${this.buildAnimatedDusunMapHtml({
              mode: 'data',
              mountPrefix: 'dock',
              dusunList: petaDusun,
              stat,
              selectedId: this.selectedDataDusunId
            })}
          </div>
        </div>
      `;
    }

    panel.innerHTML = innerHtml;
    panel.classList.remove('hidden');

    if (tab === 'ajukan') {
      document.getElementById('dock-quick-track-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('dock-track-tiket')?.value || '';
        this.quickTrackByTiket(val);
      });
    } else if (tab === 'profil') {
      this.renderYouTubePlayerInto(document.getElementById('dock-profil-video-wrap'), {
        url: profil.video_profil_url,
        watchUrl: profil.video_profil_watch_url || 'https://www.youtube.com/watch?v=QKRMfvjttvw',
        judul: profil.video_profil_judul || 'Profil Desa Tembarak - Kecamatan Kertosono - Kabupaten Nganjuk',
        sumber: profil.video_profil_sumber || 'BINA PEMDES KAB. NGANJUK'
      });
    } else if (tab === 'agenda') {
      this.renderAgendaInto({
        calEl: document.getElementById('dock-agenda-calendar'),
        listEl: document.getElementById('dock-agenda-list'),
        labelEl: document.getElementById('dock-agenda-date-label'),
        filtersSelector: '#dock-agenda-filters',
        agenda,
        modePrefix: 'dock'
      });
    }

    this.refreshIcons();
    const dockBar = document.getElementById('beranda-dock-bar');
    this.scrollToElement(dockBar);
  },

  getWadulStatusBadge(status = 'Diterima') {
    if (status === 'Selesai') return 'bg-blue-100 text-[#0B2559] border-blue-200';
    if (status === 'Ditindaklanjuti') return 'bg-amber-100 text-amber-900 border-amber-200';
    return 'bg-sky-50 text-[#1C5DDC] border-sky-200';
  },

  async openWadulModal(activeTab = 'buat') {
    const sess = db.getSession();
    const namaDefault = sess?.penduduk?.nama_lengkap || sess?.user?.nama_lengkap || '';
    const hpDefault = sess?.penduduk?.no_telepon || '';
    const list = await db.getPengaduan();

    this.openModal('Wadul Pak Lurah!! — Laporan Pengaduan Masyarakat', `
      <div class="space-y-5 text-xs">
        <div class="p-4 rounded-2xl bg-gradient-to-r from-[#0B2559] to-[#1C5DDC] text-white flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <img src="assets/img/kades-johan-harmoko.jpg" alt="Kepala Desa Johan Harmoko" class="w-12 h-12 rounded-xl object-cover object-top border-2 border-[#FEB52B] flex-shrink-0">
            <div>
              <p class="font-extrabold text-sm"><span class="highlight-motion-gold">Wadul Pak Lurah!!</span> — Desa Tembarak</p>
              <p class="text-[11px] text-blue-100">Sampaikan aduan infrastruktur, layanan publik, atau aspirasi langsung ke Kepala Desa Johan Harmoko.</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#FEB52B] text-[#0B2559] font-extrabold text-[10px]">Respon Resmi Pemdes</span>
        </div>

        <div class="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button type="button" onclick="App.openWadulModal('buat')" class="flex-1 py-2 rounded-lg font-bold transition ${activeTab === 'buat' ? 'bg-white text-[#0B2559] shadow-xs' : 'text-slate-600'}">Buat Laporan Pengaduan</button>
          <button type="button" onclick="App.openWadulModal('pantau')" class="flex-1 py-2 rounded-lg font-bold transition ${activeTab === 'pantau' ? 'bg-white text-[#1C5DDC] shadow-xs' : 'text-slate-600'}">Pantau Laporan Warga (${list.length})</button>
        </div>

        ${activeTab === 'buat' ? `
          <form id="form-wadul-pak-lurah" onsubmit="App.submitWadulForm(event)" class="space-y-3.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-[#0B2559] mb-1">Nama Pelapor *</label>
                <input id="wadul-nama" type="text" required value="${this.escapeHtml(namaDefault)}" placeholder="Nama lengkap Anda" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-[#1C5DDC]">
              </div>
              <div>
                <label class="block font-bold text-[#0B2559] mb-1">No. HP / WhatsApp *</label>
                <input id="wadul-hp" type="tel" required value="${this.escapeHtml(hpDefault)}" placeholder="Contoh: 0858xxxxxxxx" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-[#1C5DDC]">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-[#0B2559] mb-1">Wilayah / Dusun *</label>
                <select id="wadul-dusun" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-[#1C5DDC]">
                  <option>Lingk. Tembarak Induk (RW 01-03)</option>
                  <option>Sentra Tempe Tembarak (RW 04-05)</option>
                  <option>Perum Tembarak (RW 06-08)</option>
                  <option>Lingk. Tepi Brantas & Sawah (RW 09-10)</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-[#0B2559] mb-1">Kategori Pengaduan *</label>
                <select id="wadul-kategori" class="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-[#1C5DDC]">
                  <option>Infrastruktur Jalan &amp; PJU</option>
                  <option>Kebersihan &amp; Drainase</option>
                  <option>Pelayanan Administrasi</option>
                  <option>Keamanan &amp; Ketertiban</option>
                  <option>Kesehatan &amp; Sosial</option>
                  <option>UMKM &amp; Pertanian</option>
                  <option>Aspirasi / Lainnya</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block font-bold text-[#0B2559] mb-1">Judul / Pokok Laporan *</label>
              <input id="wadul-judul" type="text" required placeholder="Contoh: Lampu PJU Mati / Saluran Air Tersumbat di RT 02" class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-[#1C5DDC]">
            </div>
            <div>
              <label class="block font-bold text-[#0B2559] mb-1">Rincian Pengaduan &amp; Lokasi Detail *</label>
              <textarea id="wadul-isi" rows="3" required placeholder="Tuliskan kronologi, patokan lokasi/RT/RW, dan harapan tindak lanjut..." class="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-[#1C5DDC]"></textarea>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span class="text-[11px] text-slate-500">Laporan tersimpan resmi dan dapat diteruskan ke WA Pak Lurah.</span>
              <div class="flex flex-wrap gap-2">
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#FEB52B] hover:bg-[#F59E0B] text-[#0B2559] font-extrabold inline-flex items-center gap-1.5 shadow-sm transition">
                  <i data-lucide="send" class="w-3.5 h-3.5"></i> Kirim Wadul Pak Lurah!!
                </button>
              </div>
            </div>
          </form>
        ` : `
          <div class="space-y-3">
            ${list.length === 0 ? `<p class="text-center text-slate-500 py-6">Belum ada laporan masuk.</p>` : list.map(w => `
              <div class="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="font-mono font-bold text-[11px] text-[#0B2559] bg-slate-100 px-2 py-0.5 rounded">${this.escapeHtml(w.nomor_wadul)}</span>
                    <span class="text-[11px] font-semibold text-[#1C5DDC]">${this.escapeHtml(w.kategori)}</span>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${this.getWadulStatusBadge(w.status)}">${this.escapeHtml(w.status)}</span>
                </div>
                <h4 class="font-bold text-sm text-[#111827]">${this.escapeHtml(w.judul)}</h4>
                <p class="text-slate-600 leading-relaxed">${this.escapeHtml(w.isi_laporan)}</p>
                <div class="text-[11px] text-slate-500 flex flex-wrap gap-3">
                  <span>Pelapor: <strong>${this.escapeHtml(w.nama_pelapor)}</strong></span>
                  <span>Wilayah: <strong>${this.escapeHtml(w.dusun)}</strong></span>
                </div>
                ${w.tanggapan_desa ? `
                  <div class="p-3 rounded-lg bg-[#EFF6FF] border border-blue-100 text-[11px] text-[#0B2559]">
                    <strong>Tanggapan Pemerintah Desa:</strong> ${this.escapeHtml(w.tanggapan_desa)}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `);
  },

  async submitWadulForm(e) {
    e.preventDefault();
    const payload = {
      nama_pelapor: document.getElementById('wadul-nama')?.value || '',
      no_hp: document.getElementById('wadul-hp')?.value || '',
      dusun: document.getElementById('wadul-dusun')?.value || '',
      kategori: document.getElementById('wadul-kategori')?.value || '',
      judul: document.getElementById('wadul-judul')?.value || '',
      isi_laporan: document.getElementById('wadul-isi')?.value || ''
    };
    const saved = await db.createPengaduan(payload);
    this.showToast(`Laporan ${saved.nomor_wadul} berhasil dikirim ke Wadul Pak Lurah!!`, 'success');

    const waMsg = `[WADUL PAK LURAH!! - DESA TEMBARAK]\nNo. Tiket: ${saved.nomor_wadul}\nPelapor: ${saved.nama_pelapor} (${saved.no_hp})\nWilayah: ${saved.dusun}\nKategori: ${saved.kategori}\nJudul: ${saved.judul}\n\nLaporan:\n${saved.isi_laporan}`;
    const waUrl = this.buildWhatsAppUrl(waMsg);

    this.openModal('Laporan Terkirim — Wadul Pak Lurah!!', `
      <div class="space-y-4 text-xs text-center py-2">
        <div class="w-14 h-14 rounded-full bg-[#FEF3C7] text-[#0B2559] flex items-center justify-center mx-auto border border-amber-200">
          <i data-lucide="check-circle-2" class="w-8 h-8 text-[#1C5DDC]"></i>
        </div>
        <div class="space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#1C5DDC]">Laporan Masyarakat Tercatat</p>
          <h3 class="text-lg font-extrabold text-[#0B2559]">Tiket: <span class="highlight-motion-blue">${this.escapeHtml(saved.nomor_wadul)}</span></h3>
          <p class="text-slate-600 max-w-md mx-auto">Terima kasih <strong>${this.escapeHtml(saved.nama_pelapor)}</strong>. Laporan Anda telah masuk ke portal Desa Tembarak dan siap ditindaklanjuti.</p>
        </div>
        <div class="p-4 rounded-xl bg-[#EFF6FF]/60 border border-blue-100 text-left space-y-1 max-w-lg mx-auto">
          <p><strong>Judul:</strong> ${this.escapeHtml(saved.judul)}</p>
          <p><strong>Wilayah:</strong> ${this.escapeHtml(saved.dusun)} • <strong>Kategori:</strong> ${this.escapeHtml(saved.kategori)}</p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-xl bg-[#0B2559] hover:bg-[#1C5DDC] text-white font-bold inline-flex items-center gap-2 shadow-sm">
            <i data-lucide="message-circle" class="w-4 h-4 text-[#FEB52B]"></i> Teruskan ke WhatsApp Pak Lurah
          </a>
          <button type="button" onclick="App.openWadulModal('pantau')" class="px-4 py-2.5 rounded-xl bg-[#FEF3C7] hover:bg-amber-200 text-[#0B2559] font-extrabold">
            Pantau Daftar Laporan
          </button>
        </div>
      </div>
    `);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

/**
 * SAPA DESA - Word-Style Letter Formatter, Official Kop + Logo, TTE & PDF Engine
 * (assets/js/pdf-qr.js)
 */

const PdfQrHelper = {
  _logoCache: {},

  // ============================================================================
  // 1. QR CODE RENDERING (DISPLAY & PNG DATA URL FOR PDF/PRINT)
  // ============================================================================
  renderQrCode(containerEl, text, size = 140, colorDark = "#0F172A") {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    if (window.QRCode) {
      new window.QRCode(containerEl, {
        text: text,
        width: size,
        height: size,
        colorDark: colorDark,
        colorLight: "#FFFFFF",
        correctLevel: window.QRCode.CorrectLevel.M
      });
    } else {
      containerEl.innerHTML = `<div class="p-2 bg-slate-100 text-[10px] font-mono rounded border border-slate-300">${this.escapeHtml(text)}</div>`;
    }
  },

  generateQrDataUrl(text, size = 180, colorDark = "#0F172A") {
    return new Promise((resolve) => {
      if (!window.QRCode) {
        resolve(null);
        return;
      }
      const temp = document.createElement("div");
      temp.style.position = "fixed";
      temp.style.left = "-9999px";
      temp.style.top = "-9999px";
      document.body.appendChild(temp);

      try {
        new window.QRCode(temp, {
          text: text,
          width: size,
          height: size,
          colorDark: colorDark,
          colorLight: "#FFFFFF",
          correctLevel: window.QRCode.CorrectLevel.M
        });
        const finish = (attempt = 0) => {
          const canvas = temp.querySelector("canvas");
          const img = temp.querySelector("img");
          if (canvas && typeof canvas.toDataURL === "function") {
            const url = canvas.toDataURL("image/png");
            temp.remove();
            resolve(url);
            return;
          }
          if (img && img.src && img.complete) {
            temp.remove();
            resolve(img.src);
            return;
          }
          if (attempt < 6) {
            setTimeout(() => finish(attempt + 1), 35);
          } else {
            temp.remove();
            resolve(img?.src || null);
          }
        };
        setTimeout(() => finish(0), 25);
      } catch (e) {
        temp.remove();
        resolve(null);
      }
    });
  },

  // ============================================================================
  // 2. OFFICIAL VILLAGE LOGO (SVG & PNG DATA URL FOR PDF/PRINT)
  // ============================================================================
  getLogoSvg(className = "w-20 h-20", customLogoUrl = null, uid = null) {
    if (customLogoUrl) {
      return `<img src="${this.escapeAttr(customLogoUrl)}" alt="Logo Pemerintah Desa" class="${className} object-contain" />`;
    }
    const gId = uid || `crestGrad_${Math.random().toString(36).slice(2, 8)}`;
    return `
      <svg viewBox="0 0 120 128" class="${className}" xmlns="http://www.w3.org/2000/svg" aria-label="Lambang Resmi Pemerintah Desa">
        <defs>
          <linearGradient id="${gId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E3A8A"/>
            <stop offset="100%" stop-color="#1D4ED8"/>
          </linearGradient>
        </defs>
        <!-- Outer Official Five-Sided Shield -->
        <path d="M60 6 L108 20 V60 C108 90 86 110 60 120 C34 110 12 90 12 60 V20 Z"
              fill="url(#${gId})" stroke="#D97706" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Inner Gold Trim -->
        <path d="M60 13 L101 25 V59 C101 85 82 103 60 112 C38 103 19 85 19 59 V25 Z"
              fill="none" stroke="#FACC15" stroke-width="1.8"/>

        <!-- Bintang Ketuhanan -->
        <polygon points="60,18 63,27 72,27 65,32 68,41 60,36 52,41 55,32 48,27 57,27"
                 fill="#FACC15" stroke="#B45309" stroke-width="0.6"/>

        <!-- Pendopo / Balai Desa Silhouette -->
        <polygon points="34,58 60,42 86,58" fill="#FACC15" stroke="#FEF08A" stroke-width="0.8"/>
        <rect x="40" y="58" width="40" height="4" fill="#FFFFFF"/>
        <rect x="43" y="62" width="5" height="15" fill="#FFFFFF"/>
        <rect x="57.5" y="62" width="5" height="15" fill="#FFFFFF"/>
        <rect x="72" y="62" width="5" height="15" fill="#FFFFFF"/>
        <rect x="37" y="77" width="46" height="4" fill="#FACC15"/>

        <!-- Padi (Left) & Kapas (Right) Wreath -->
        <path d="M27 36 C23 54 27 74 42 89" fill="none" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="26" cy="44" r="2.2" fill="#FACC15"/>
        <circle cx="25" cy="53" r="2.2" fill="#FACC15"/>
        <circle cx="27" cy="62" r="2.2" fill="#FACC15"/>
        <circle cx="31" cy="71" r="2.2" fill="#FACC15"/>
        <circle cx="36" cy="80" r="2.2" fill="#FACC15"/>

        <path d="M93 36 C97 54 93 74 78 89" fill="none" stroke="#86EFAC" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="94" cy="44" r="2.5" fill="#FFFFFF" stroke="#16A34A" stroke-width="0.8"/>
        <circle cx="95" cy="53" r="2.5" fill="#FFFFFF" stroke="#16A34A" stroke-width="0.8"/>
        <circle cx="93" cy="62" r="2.5" fill="#FFFFFF" stroke="#16A34A" stroke-width="0.8"/>
        <circle cx="89" cy="71" r="2.5" fill="#FFFFFF" stroke="#16A34A" stroke-width="0.8"/>
        <circle cx="84" cy="80" r="2.5" fill="#FFFFFF" stroke="#16A34A" stroke-width="0.8"/>

        <!-- Aliran Sungai Brantas -->
        <path d="M35 87 Q48 83 60 87 T85 87" fill="none" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>
        <path d="M40 93 Q50 90 60 93 T80 93" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>

        <!-- Pita Resmi -->
        <path d="M25 97 Q60 106 95 97 L92 107 Q60 116 28 107 Z" fill="#FACC15" stroke="#B45309" stroke-width="1"/>
        <text x="60" y="106.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.2" font-weight="800" fill="#1E293B" letter-spacing="0.4">TEMBARAK</text>
      </svg>
    `;
  },

  drawFallbackLogoOnCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.scale(w / 120, h / 128);

    // Shield
    ctx.beginPath();
    ctx.moveTo(60, 6);
    ctx.lineTo(108, 20);
    ctx.lineTo(108, 60);
    ctx.bezierCurveTo(108, 90, 86, 110, 60, 120);
    ctx.bezierCurveTo(34, 110, 12, 90, 12, 60);
    ctx.lineTo(12, 20);
    ctx.closePath();
    ctx.fillStyle = "#1E3A8A";
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = "#D97706";
    ctx.stroke();

    // Inner border
    ctx.beginPath();
    ctx.moveTo(60, 13);
    ctx.lineTo(101, 25);
    ctx.lineTo(101, 59);
    ctx.bezierCurveTo(101, 85, 82, 103, 60, 112);
    ctx.bezierCurveTo(38, 103, 19, 85, 19, 59);
    ctx.lineTo(19, 25);
    ctx.closePath();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "#FACC15";
    ctx.stroke();

    // Star
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    const pts = [
      [60, 18], [63, 27], [72, 27], [65, 32], [68, 41],
      [60, 36], [52, 41], [55, 32], [48, 27], [57, 27]
    ];
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fill();

    // Roof + Pillars
    ctx.beginPath();
    ctx.moveTo(34, 58);
    ctx.lineTo(60, 42);
    ctx.lineTo(86, 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(40, 58, 40, 4);
    ctx.fillRect(43, 62, 5, 15);
    ctx.fillRect(57.5, 62, 5, 15);
    ctx.fillRect(72, 62, 5, 15);
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(37, 77, 46, 4);

    // Banner
    ctx.fillRect(30, 96, 60, 12);
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 8px Arial";
    ctx.textAlign = "center";
    ctx.fillText("TEMBARAK", 60, 105);
    ctx.restore();
    return canvas.toDataURL("image/png");
  },

  getLogoDataUrl(customLogoUrl = null) {
    const cacheKey = customLogoUrl || "__default__";
    if (this._logoCache[cacheKey]) {
      return Promise.resolve(this._logoCache[cacheKey]);
    }
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      canvas.width = 240;
      canvas.height = 256;

      if (customLogoUrl) {
        const img = new Image();
        if (/^https?:\/\//i.test(customLogoUrl)) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
          try {
            const url = canvas.toDataURL("image/png");
            this._logoCache[cacheKey] = url;
            resolve(url);
          } catch (e) {
            const fallback = this.drawFallbackLogoOnCanvas(canvas);
            resolve(fallback);
          }
        };
        img.onerror = () => {
          const fallback = this.drawFallbackLogoOnCanvas(canvas);
          resolve(fallback);
        };
        img.src = customLogoUrl;
        return;
      }

      try {
        const svgStr = this.getLogoSvg("w-24 h-24", null, "pdfLogoGrad");
        const svgDataUri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
        const img = new Image();
        img.onload = () => {
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/png");
          this._logoCache[cacheKey] = dataUrl;
          resolve(dataUrl);
        };
        img.onerror = () => {
          const fallback = this.drawFallbackLogoOnCanvas(canvas);
          this._logoCache[cacheKey] = fallback;
          resolve(fallback);
        };
        img.src = svgDataUri;
      } catch (e) {
        const fallback = this.drawFallbackLogoOnCanvas(canvas);
        this._logoCache[cacheKey] = fallback;
        resolve(fallback);
      }
    });
  },

  // ============================================================================
  // 3. DATE, TEXT & WORD-LIKE FORMATTER ENGINE
  // ============================================================================
  formatIndonesianDate(dateInput) {
    if (!dateInput) {
      return new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    }
    const str = String(dateInput).trim();
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
      ];
      const y = Number(isoMatch[1]);
      const m = Number(isoMatch[2]) - 1;
      const d = Number(isoMatch[3]);
      if (m >= 0 && m < 12) return `${d} ${months[m]} ${y}`;
    }
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    }
    return str;
  },

  normalizeDatesInText(text) {
    return String(text || "").replace(/\b((?:19|20)\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/g, (_, y, m, d) => {
      return this.formatIndonesianDate(`${y}-${m}-${d}`);
    });
  },

  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },

  escapeAttr(str) {
    return this.escapeHtml(str).replace(/"/g, "&quot;");
  },

  formatInlineMarkers(escaped) {
    return escaped
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/_(.+?)_/g, "<em>$1</em>");
  },

  getDefaultFormatOptions(profil = {}, kontak = {}) {
    return {
      fontFamily: "times",
      fontSizePt: 12,
      lineHeight: 1.5,
      paperSize: "a4",
      marginPreset: "normal",
      defaultAlign: "justify",
      firstLineIndent: true,
      kop: {
        instansi1: `PEMERINTAH ${(profil?.kabupaten || "KABUPATEN NGANJUK").toUpperCase()}`,
        instansi2: `${(profil?.kecamatan || "KECAMATAN KERTOSONO").toUpperCase()}`,
        instansi3: `PEMERINTAH ${(profil?.nama_desa || "DESA TEMBARAK").toUpperCase()}`,
        alamat: kontak?.alamat || "Jl. Imam Bonjol, Desa Tembarak, Kec. Kertosono, Kab. Nganjuk, Jawa Timur 64315",
        kontak: `Telp: ${kontak?.telepon || "(0358) 551234"}  •  Email: ${kontak?.email || "pelayanan@tembarak.desa.id"}`
      }
    };
  },

  mergeFormatOptions(base, override) {
    const o = override || {};
    return {
      ...base,
      ...o,
      kop: {
        ...(base?.kop || {}),
        ...(o?.kop || {})
      }
    };
  },

  parseContentLines(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    return lines.map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return { type: "blank" };

      const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) return { type: "ul", text: bulletMatch[1].trim() };

      const numMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
      if (numMatch) return { type: "ol", text: numMatch[2].trim() };

      const kvMatch = trimmed.match(/^([^:\n]{2,36}?)\s*:\s*(.*)$/);
      if (kvMatch && !/^https?$/i.test(kvMatch[1].trim()) && !/^\d{1,2}$/.test(kvMatch[1].trim())) {
        const label = kvMatch[1].trim();
        const value = kvMatch[2].trim();
        // Treat long narrative sentences ending with ":" (like "menerangkan bahwa:") as text, not KV
        if (label.split(/\s+/).length <= 5 && value.length > 0) {
          return {
            type: "kv",
            label,
            value
          };
        }
      }
      return { type: "text", text: trimmed };
    });
  },

  /**
   * Converts plain text (or cleans existing messy HTML) into neat Word-style HTML
   * with aligned key-value tables, lists, and justified official paragraphs.
   */
  autoFormatToRichHtml(rawTextOrHtml, options = {}) {
    const align = options.defaultAlign || "justify";
    const firstLineIndent = options.firstLineIndent !== false;
    const rawStr = String(rawTextOrHtml || "").trim();
    if (!rawStr) return `<p style="text-align: ${align};"></p>`;

    let plainText = rawStr;
    if (/<[a-z][\s\S]*>/i.test(rawStr)) {
      plainText = this.htmlToPlainText(rawStr, true);
    }

    plainText = this.normalizeDatesInText(plainText)
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    const parsed = this.parseContentLines(plainText);
    const blocks = [];
    let i = 0;

    while (i < parsed.length) {
      const item = parsed[i];
      if (item.type === "blank") {
        i++;
        continue;
      }
      if (item.type === "kv") {
        const rows = [];
        while (i < parsed.length && parsed[i].type === "kv") {
          rows.push(parsed[i]);
          i++;
        }
        blocks.push(`
          <table class="surat-kv-table">
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td class="kv-label">${this.escapeHtml(r.label)}</td>
                  <td class="kv-sep">:</td>
                  <td class="kv-val">${this.formatInlineMarkers(this.escapeHtml(r.value))}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        `.trim());
        continue;
      }
      if (item.type === "ul" || item.type === "ol") {
        const listType = item.type;
        const items = [];
        while (i < parsed.length && parsed[i].type === listType) {
          items.push(`<li>${this.formatInlineMarkers(this.escapeHtml(parsed[i].text))}</li>`);
          i++;
        }
        blocks.push(`<${listType} style="text-align: ${align};">${items.join("")}</${listType}>`);
        continue;
      }

      const indentStyle = firstLineIndent ? " text-indent: 2.2em;" : "";
      blocks.push(`<p style="text-align: ${align};${indentStyle}">${this.formatInlineMarkers(this.escapeHtml(item.text))}</p>`);
      i++;
    }

    return blocks.join("\n") || `<p style="text-align: ${align};"></p>`;
  },

  /**
   * Tidies existing rich HTML inside a live Word editor while preserving inline bold/italic/underline!
   */
  tidyEditorHtml(html, options = {}) {
    const align = options.defaultAlign || "justify";
    const firstLineIndent = options.firstLineIndent !== false;
    const temp = document.createElement("div");
    temp.innerHTML = this.sanitizeRichHtml(html);

    const outNodes = [];
    let pendingKvRows = [];

    const flushKv = () => {
      if (!pendingKvRows.length) return;
      const tbl = document.createElement("table");
      tbl.className = "surat-kv-table";
      const tbody = document.createElement("tbody");
      pendingKvRows.forEach((tr) => tbody.appendChild(tr));
      tbl.appendChild(tbody);
      outNodes.push(tbl);
      pendingKvRows = [];
    };

    const makeKvRow = (labelHtml, valHtml) => {
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.className = "kv-label";
      td1.innerHTML = labelHtml.trim();
      const td2 = document.createElement("td");
      td2.className = "kv-sep";
      td2.textContent = ":";
      const td3 = document.createElement("td");
      td3.className = "kv-val";
      td3.innerHTML = valHtml.trim() || "-";
      tr.append(td1, td2, td3);
      return tr;
    };

    const processTextLineToNode = (lineHtml, explicitAlign = null) => {
      const tmpLine = document.createElement("div");
      tmpLine.innerHTML = lineHtml;
      const txt = (tmpLine.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) return;

      const kvMatch = txt.match(/^([^:\n]{2,36}?)\s*:\s*(.+)$/);
      if (
        kvMatch &&
        !/^https?$/i.test(kvMatch[1].trim()) &&
        !/^\d{1,2}$/.test(kvMatch[1].trim()) &&
        kvMatch[1].trim().split(/\s+/).length <= 5
      ) {
        const cleanVal = this.normalizeDatesInText(kvMatch[2].trim());
        pendingKvRows.push(makeKvRow(this.escapeHtml(kvMatch[1].trim()), this.escapeHtml(cleanVal)));
        return;
      }

      flushKv();
      const p = document.createElement("p");
      const targetAlign = explicitAlign || align;
      p.style.textAlign = targetAlign;
      if (firstLineIndent && (targetAlign === "justify" || targetAlign === "left")) {
        p.style.textIndent = "2.2em";
      }
      p.innerHTML = this.normalizeDatesInText(tmpLine.innerHTML).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/_(.+?)_/g, "<em>$1</em>");
      outNodes.push(p);
    };

    Array.from(temp.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const lines = (node.textContent || "").split(/\r?\n/);
        lines.forEach((l) => processTextLineToNode(this.escapeHtml(l)));
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.tagName.toLowerCase();

      if (tag === "table") {
        Array.from(node.querySelectorAll("tr")).forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("td,th"));
          if (cells.length >= 3) {
            pendingKvRows.push(makeKvRow(cells[0].innerHTML, this.normalizeDatesInText(cells[2].innerHTML)));
          } else if (cells.length === 2) {
            pendingKvRows.push(makeKvRow(cells[0].innerHTML, this.normalizeDatesInText(cells[1].innerHTML)));
          }
        });
        return;
      }

      if (tag === "ul" || tag === "ol") {
        flushKv();
        const cloned = node.cloneNode(true);
        cloned.style.textAlign = cloned.style.textAlign || align;
        outNodes.push(cloned);
        return;
      }

      // Paragraph or div: check if it contains <br> splitting multiple lines
      const rawInner = node.innerHTML || "";
      if (/<br\s*\/?>/i.test(rawInner)) {
        rawInner.split(/<br\s*\/?>/i).forEach((seg) => processTextLineToNode(seg, node.style?.textAlign));
      } else {
        processTextLineToNode(rawInner, node.style?.textAlign);
      }
    });

    flushKv();

    const wrap = document.createElement("div");
    outNodes.forEach((n) => wrap.appendChild(n));
    return wrap.innerHTML || `<p style="text-align: ${align};"></p>`;
  },

  sanitizeRichHtml(html) {
    const allowedTags = new Set([
      "p", "div", "br", "b", "strong", "i", "em", "u",
      "ul", "ol", "li", "table", "tbody", "tr", "td", "span"
    ]);
    const temp = document.createElement("div");
    temp.innerHTML = String(html || "");

    const cleanNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
      if (node.nodeType !== Node.ELEMENT_NODE) return null;
      const tag = node.tagName.toLowerCase();
      if (!allowedTags.has(tag)) {
        const frag = document.createDocumentFragment();
        Array.from(node.childNodes).forEach((c) => {
          const cc = cleanNode(c);
          if (cc) frag.appendChild(cc);
        });
        return frag;
      }
      const el = document.createElement(tag === "div" ? "p" : tag);
      if (node.classList.contains("surat-kv-table")) el.className = "surat-kv-table";
      if (node.classList.contains("kv-label")) el.className = "kv-label";
      if (node.classList.contains("kv-sep")) el.className = "kv-sep";
      if (node.classList.contains("kv-val")) el.className = "kv-val";

      // Preserve safe inline typography styles
      if (node.style) {
        if (node.style.textAlign) el.style.textAlign = node.style.textAlign;
        if (node.style.textIndent) el.style.textIndent = node.style.textIndent;
        if (node.style.marginLeft) el.style.marginLeft = node.style.marginLeft;
        if (node.style.fontWeight) el.style.fontWeight = node.style.fontWeight;
        if (node.style.fontStyle) el.style.fontStyle = node.style.fontStyle;
        if (node.style.textDecoration) el.style.textDecoration = node.style.textDecoration;
      }

      Array.from(node.childNodes).forEach((c) => {
        const cc = cleanNode(c);
        if (cc) el.appendChild(cc);
      });
      return el;
    };

    const out = document.createElement("div");
    Array.from(temp.childNodes).forEach((c) => {
      const cc = cleanNode(c);
      if (cc) out.appendChild(cc);
    });
    return out.innerHTML;
  },

  htmlToPlainText(html, preserveMarkers = false) {
    const temp = document.createElement("div");
    temp.innerHTML = String(html || "");
    const lines = [];

    const readText = (el) => {
      if (!preserveMarkers) return (el.textContent || "").replace(/\s+/g, " ").trim();
      let acc = "";
      el.childNodes.forEach((c) => {
        if (c.nodeType === Node.TEXT_NODE) {
          acc += c.textContent;
        } else if (c.nodeType === Node.ELEMENT_NODE) {
          const t = c.tagName.toLowerCase();
          if (t === "br") acc += "\n";
          else if (t === "b" || t === "strong") acc += `**${readText(c)}**`;
          else if (t === "i" || t === "em") acc += `_${readText(c)}_`;
          else acc += readText(c);
        }
      });
      return acc.replace(/[ \t]+/g, " ").trim();
    };

    Array.from(temp.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = node.textContent.trim();
        if (txt) lines.push(txt);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.tagName.toLowerCase();
      if (tag === "table") {
        Array.from(node.querySelectorAll("tr")).forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("td,th"));
          if (cells.length >= 3) {
            lines.push(`${readText(cells[0])} : ${readText(cells[2])}`);
          } else if (cells.length === 2) {
            lines.push(`${readText(cells[0])} : ${readText(cells[1])}`);
          }
        });
        lines.push("");
      } else if (tag === "ul") {
        Array.from(node.querySelectorAll("li")).forEach((li) => lines.push(`- ${readText(li)}`));
        lines.push("");
      } else if (tag === "ol") {
        Array.from(node.querySelectorAll("li")).forEach((li, idx) => lines.push(`${idx + 1}. ${readText(li)}`));
        lines.push("");
      } else {
        const txt = readText(node);
        if (txt) {
          lines.push(txt);
          lines.push("");
        }
      }
    });

    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  },

  // ============================================================================
  // 4. TTE PAYLOAD, WATERMARK TIMESTAMP & SIGNATURE RESOLVER
  // ============================================================================
  formatWatermarkTimestamp(pengajuan = null, st = null) {
    const pad = (n) => String(n).padStart(2, "0");
    const raw = st?.diterbitkan_pada || st?.created_at || pengajuan?.surat_terbit?.diterbitkan_pada || pengajuan?.updated_at;
    if (raw && typeof raw === "string" && (raw.includes("T") || raw.includes(":"))) {
      const d = new Date(raw);
      if (!Number.isNaN(d.getTime())) {
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      }
    }
    const now = new Date();
    const dateInput = st?.tanggal_terbit || pengajuan?.surat_terbit?.tanggal_terbit;
    const datePart = typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? dateInput
      : `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const timePart = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    return `${datePart} ${timePart}`;
  },

  buildTtePayload(pengajuan, st, profil) {
    const namaKades = profil?.nama_kades || st?.penandatangan_nama || "Johan Harmoko";
    const desa = profil?.nama_desa || "Desa Tembarak";
    const tgl = this.formatIndonesianDate(st?.tanggal_terbit);
    const noSurat = st?.nomor_surat || pengajuan?.nomor_tiket || "-";
    return `TTE RESMI KEPALA ${desa.toUpperCase()} | No: ${noSurat} | Penandatangan: ${namaKades} | Tgl: ${tgl} | Tiket: ${pengajuan?.nomor_tiket || "-"} | SAH`;
  },

  buildWatermarkPayload(pengajuan, st, profil, watermarkTimestamp = null) {
    const desa = profil?.nama_desa || "Desa Tembarak";
    const noSurat = st?.nomor_surat || pengajuan?.nomor_tiket || "-";
    const tiket = pengajuan?.nomor_tiket || "-";
    const ts = watermarkTimestamp || this.formatWatermarkTimestamp(pengajuan, st);
    const mode = pengajuan?.metode_pengambilan !== "fisik" ? "TTE SAH" : "CETAK KANTOR";
    return `Sistem Informasi SAPA DESA ${desa} | Tiket: ${tiket} | No: ${noSurat} | ${ts} | ${mode}`;
  },

  renderPaperQrs(qrBaseId, pengajuan, st, profil, isNonFisik = true) {
    if (isNonFisik) {
      const tteEl = document.getElementById(qrBaseId);
      if (tteEl) {
        this.renderQrCode(tteEl, this.buildTtePayload(pengajuan, st, profil), qrBaseId === "preview-tte-qr" ? 68 : 70);
      }
    }
    const wmEl = document.getElementById(`${qrBaseId}-watermark`);
    if (wmEl) {
      this.renderQrCode(wmEl, this.buildWatermarkPayload(pengajuan, st, profil), 42, "#0F172A");
    }
  },

  resolveSignatureInfo(pengajuan, st, profil, overrides = {}) {
    const isNonFisik = pengajuan?.metode_pengambilan !== "fisik";
    const namaDesa = profil?.nama_desa || "Desa Tembarak";
    if (isNonFisik) {
      return {
        isNonFisik: true,
        jabatan: overrides.ttdJabatan || st?.penandatangan_jabatan || `Kepala ${namaDesa}`,
        nama: overrides.ttdNama || st?.penandatangan_nama || profil?.nama_kades || "Johan Harmoko",
        nip: overrides.ttdNip !== undefined ? overrides.ttdNip : (st?.penandatangan_nip || "")
      };
    }
    return {
      isNonFisik: false,
      jabatan: overrides.ttdJabatan || st?.penandatangan_jabatan || `Kepala ${namaDesa}`,
      nama: overrides.ttdNama || st?.penandatangan_nama || profil?.nama_kades || "Johan Harmoko",
      nip: overrides.ttdNip !== undefined ? overrides.ttdNip : (st?.penandatangan_nip || "")
    };
  },

  // ============================================================================
  // 5. OFFICIAL HTML LETTER BUILDER (PREVIEW, EDITABLE CANVAS, & PRINT)
  // ============================================================================
  getPaperMarginCss(marginPreset) {
    if (marginPreset === "narrow") return "28px 34px";
    if (marginPreset === "wide") return "48px 64px";
    return "40px 52px";
  },

  getFontFamilyCss(fontFamily) {
    if (fontFamily === "arial") return "Arial, Helvetica, sans-serif";
    if (fontFamily === "georgia") return "Georgia, 'Times New Roman', serif";
    return "'Times New Roman', Times, Georgia, serif";
  },

  buildLetterPreviewHtml({
    profil,
    kontak,
    pengajuan,
    nomorSurat,
    tanggalTerbit,
    judulSurat,
    konten,
    kontenHtml = null,
    ttdJabatan,
    ttdNama,
    ttdNip,
    formatOpts = null,
    align = "justify",
    fontSize = null,
    qrContainerId = "preview-tte-qr",
    watermarkQrContainerId = null,
    tteQrImgHtml = null,
    watermarkQrImgHtml = null,
    watermarkTimestamp = null,
    editable = false,
    showWetGuide = false
  }) {
    const baseOpts = this.getDefaultFormatOptions(profil, kontak);
    const opts = this.mergeFormatOptions(baseOpts, formatOpts);
    if (align && !formatOpts?.defaultAlign) opts.defaultAlign = align;

    const fontSizePt = opts.fontSizePt || (fontSize ? parseFloat(fontSize) : 12);
    const fontFamilyCss = this.getFontFamilyCss(opts.fontFamily);
    const marginCss = this.getPaperMarginCss(opts.marginPreset);
    const lineHeight = opts.lineHeight || 1.5;
    const isF4 = opts.paperSize === "f4";

    const sig = this.resolveSignatureInfo(pengajuan, null, profil, {
      ttdJabatan,
      ttdNama,
      ttdNip
    });
    const isNonFisik = sig.isNonFisik;
    const tglFormatted = this.formatIndonesianDate(tanggalTerbit);
    const namaDesa = profil?.nama_desa || "Desa Tembarak";

    const bodyHtml = kontenHtml
      ? this.sanitizeRichHtml(kontenHtml)
      : this.autoFormatToRichHtml(konten, {
          defaultAlign: opts.defaultAlign,
          firstLineIndent: opts.firstLineIndent
        });

    const letterTitle = judulSurat || pengajuan?.jenis_surat?.nama_surat || "SURAT KETERANGAN";
    const logoHtml = this.getLogoSvg("w-16 h-16 sm:w-20 sm:h-20 mx-auto", profil?.logo_url);
    const watermarkId = watermarkQrContainerId || `${qrContainerId}-watermark`;
    const tsWatermark = watermarkTimestamp || this.formatWatermarkTimestamp(pengajuan, {
      nomor_surat: nomorSurat,
      tanggal_terbit: tanggalTerbit
    });

    return `
      <div class="letter-paper ${isF4 ? "paper-f4" : ""} rounded-lg text-slate-950"
           style="font-family: ${fontFamilyCss}; font-size: ${fontSizePt}pt; line-height: ${lineHeight}; padding: ${marginCss};">

        <!-- KOP SURAT RESMI PEMERINTAH DESA -->
        <header style="padding-bottom: 4px;">
          <div class="kop-grid">
            <div style="display:flex;align-items:center;justify-content:center;">${logoHtml}</div>
            <div style="text-align:center;line-height:1.28;">
              <p style="font-size:11.5pt;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;margin:0;">${this.escapeHtml(opts.kop.instansi1)}</p>
              <p style="font-size:11.5pt;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;margin:0;">${this.escapeHtml(opts.kop.instansi2)}</p>
              <h2 style="font-size:14.5pt;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin:2px 0 0 0;">${this.escapeHtml(opts.kop.instansi3)}</h2>
              <p style="font-size:8.8pt;color:#1e293b;margin:4px 0 0 0;line-height:1.25;">${this.escapeHtml(opts.kop.alamat)}</p>
              <p style="font-size:8.5pt;font-style:italic;color:#334155;margin:1px 0 0 0;line-height:1.25;">${this.escapeHtml(opts.kop.kontak)}</p>
            </div>
            <div class="kop-grid-spacer"></div>
          </div>
          <div class="kop-surat-divider"></div>
        </header>

        <!-- JUDUL & NOMOR SURAT -->
        <div style="text-align:center;padding-top:16px;padding-bottom:12px;">
          <h3 id="preview-judul-surat" style="font-weight:700;font-size:12.5pt;text-transform:uppercase;text-decoration:underline;text-underline-offset:4px;letter-spacing:0.04em;margin:0;">${this.escapeHtml(letterTitle)}</h3>
          <p id="preview-nomor-surat" style="font-size:11pt;font-weight:400;margin:3px 0 0 0;">Nomor: ${this.escapeHtml(nomorSurat || "-")}</p>
        </div>

        <!-- ISI SURAT (WYSIWYG WORD FORMAT) -->
        <div id="${editable ? "word-editor-body" : "preview-konten-surat"}"
             ${editable ? 'contenteditable="true" spellcheck="false"' : ""}
             class="${editable ? "word-editor-surface p-2 -mx-2" : "letter-body-content"}">
          ${bodyHtml}
        </div>

        <!-- BLOK TANDA TANGAN (NON-FISIK: TTE BARCODE KEPALA DESA | FISIK: TANPA TTD UNTUK TTD BASAH DI KANTOR) -->
        <div style="padding-top:26px;display:flex;justify-content:flex-end;">
          <div style="width:280px;text-align:center;font-size:11pt;line-height:1.3;">
            <p style="margin:0;">${this.escapeHtml(namaDesa)}, ${this.escapeHtml(tglFormatted)}</p>
            <p style="white-space:pre-line;font-weight:600;margin:2px 0 0 0;">${this.escapeHtml(sig.jabatan)}</p>

            ${isNonFisik ? `
              <div style="margin:10px 0;display:flex;justify-content:center;">
                <div class="tte-seal-box">
                  <div id="${qrContainerId}" style="padding:2px;background:#fff;flex-shrink:0;">${tteQrImgHtml || ""}</div>
                  <div style="font-family:Arial,Helvetica,sans-serif;font-size:8.5px;line-height:1.3;color:#334155;">
                    <div style="font-weight:800;color:#1e3a8a;text-transform:uppercase;">Ditandatangani Secara Elektronik</div>
                    <div style="color:#475569;margin-top:2px;">${this.escapeHtml(sig.jabatan.replace(/\n/g, " "))}</div>
                    <div style="font-weight:700;color:#0f172a;margin-top:2px;">${this.escapeHtml(sig.nama)}</div>
                    <div style="color:#15803d;font-weight:700;margin-top:2px;">&#10003; TTE Resmi SAPA DESA</div>
                  </div>
                </div>
              </div>
            ` : (showWetGuide ? `
              <div class="h-24 my-2 flex items-center justify-center wet-sign-guide">
                <span class="wet-sign-guide-text text-[10px] font-sans text-slate-400 italic px-3 text-center">
                  Kosong tanpa TTD / tanpa barcode<br>(Untuk TTD Basah &amp; Stempel di Kantor Desa)
                </span>
              </div>
            ` : `
              <div style="height:92px;margin:8px 0;"></div>
            `)}

            <p style="font-weight:700;text-decoration:underline;text-underline-offset:3px;margin:0;">${this.escapeHtml(sig.nama)}</p>
            ${sig.nip ? `<p style="font-size:10pt;margin:2px 0 0 0;">NIP. ${this.escapeHtml(sig.nip)}</p>` : ""}
          </div>
        </div>

        <!-- FOOTER & WATERMARK DOKUMEN -->
        <div class="letter-watermark-footer" style="margin-top:auto;padding-top:26px;">
          <div style="padding-top:8px;border-top:1px solid #cbd5e1;display:flex;align-items:center;justify-content:space-between;gap:14px;font-family:Arial,Helvetica,sans-serif;">
            <div style="flex:1;min-width:0;text-align:left;font-size:8pt;line-height:1.35;color:#475569;">
              ${isNonFisik ? "Dokumen ini telah ditandatangani secara elektronik (TTE) Kepala Desa melalui SAPA DESA dan sah tanpa tanda tangan basah." : ""}
            </div>
            <div style="flex-shrink:0;margin-left:auto;display:inline-flex;align-items:center;gap:8px;">
              <div style="text-align:right;font-size:8pt;line-height:1.3;color:#0f172a;">
                <div style="font-weight:500;">Sistem Informasi SAPA DESA</div>
                <div style="font-variant-numeric:tabular-nums;">${this.escapeHtml(tsWatermark)}</div>
              </div>
              <div id="${watermarkId}" style="width:42px;height:42px;flex-shrink:0;background:#fff;display:flex;align-items:center;justify-content:center;">${watermarkQrImgHtml || ""}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // ============================================================================
  // 6. RICH HTML -> VECTOR PDF ENGINE (jsPDF)
  // ============================================================================
  parseRichHtmlToPdfBlocks(html, defaultAlign = "justify", firstLineIndent = true) {
    const temp = document.createElement("div");
    temp.innerHTML = this.sanitizeRichHtml(html);
    const blocks = [];

    const extractRuns = (el, inherited = { bold: false, italic: false, underline: false }) => {
      const runs = [];
      el.childNodes.forEach((c) => {
        if (c.nodeType === Node.TEXT_NODE) {
          const text = c.textContent;
          if (text) runs.push({ text, ...inherited });
        } else if (c.nodeType === Node.ELEMENT_NODE) {
          const t = c.tagName.toLowerCase();
          if (t === "br") {
            runs.push({ text: "\n", ...inherited });
            return;
          }
          const nextStyle = {
            bold: inherited.bold || t === "b" || t === "strong" || c.style?.fontWeight === "bold" || Number(c.style?.fontWeight) >= 600,
            italic: inherited.italic || t === "i" || t === "em" || c.style?.fontStyle === "italic",
            underline: inherited.underline || t === "u" || (c.style?.textDecoration || "").includes("underline")
          };
          runs.push(...extractRuns(c, nextStyle));
        }
      });
      return runs;
    };

    Array.from(temp.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = node.textContent.trim();
        if (txt) {
          blocks.push({
            type: "paragraph",
            align: defaultAlign,
            indent: firstLineIndent ? 10 : 0,
            marginLeft: 0,
            runs: [{ text: txt, bold: false, italic: false, underline: false }]
          });
        }
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.tagName.toLowerCase();

      if (tag === "table") {
        const rows = [];
        Array.from(node.querySelectorAll("tr")).forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll("td,th"));
          if (cells.length >= 3) {
            rows.push({
              label: (cells[0].textContent || "").trim(),
              valueRuns: extractRuns(cells[2], { bold: true, italic: false, underline: false })
            });
          } else if (cells.length === 2) {
            rows.push({
              label: (cells[0].textContent || "").trim(),
              valueRuns: extractRuns(cells[1], { bold: true, italic: false, underline: false })
            });
          }
        });
        if (rows.length) blocks.push({ type: "kv-table", rows });
        return;
      }

      if (tag === "ul" || tag === "ol") {
        const items = Array.from(node.querySelectorAll("li")).map((li, idx) => ({
          bullet: tag === "ol" ? `${idx + 1}.` : "•",
          runs: extractRuns(li)
        }));
        if (items.length) blocks.push({ type: "list", items, align: node.style?.textAlign || defaultAlign });
        return;
      }

      const runs = extractRuns(node);
      const plain = runs.map((r) => r.text).join("").trim();
      if (!plain) {
        blocks.push({ type: "blank" });
        return;
      }
      const align = node.style?.textAlign || defaultAlign;
      const hasIndent = Boolean(node.style?.textIndent && parseFloat(node.style.textIndent) > 0);
      const marginLeftPx = parseFloat(node.style?.marginLeft || "0") || 0;
      blocks.push({
        type: "paragraph",
        align,
        indent: hasIndent ? 10 : 0,
        marginLeft: Math.min(35, Math.round(marginLeftPx * 0.264)),
        runs
      });
    });

    return blocks;
  },

  tokenizeRunsToWords(runs) {
    const tokens = [];
    runs.forEach((run) => {
      const parts = run.text.split(/(\s+)/);
      parts.forEach((p) => {
        if (!p) return;
        if (p === "\n") {
          tokens.push({ type: "newline" });
        } else if (/^\s+$/.test(p)) {
          tokens.push({ type: "space", text: " ", bold: run.bold, italic: run.italic, underline: run.underline });
        } else {
          tokens.push({ type: "word", text: p, bold: run.bold, italic: run.italic, underline: run.underline });
        }
      });
    });
    return tokens;
  },

  getPdfFontStyle(token) {
    if (token.bold && token.italic) return "bolditalic";
    if (token.bold) return "bold";
    if (token.italic) return "italic";
    return "normal";
  },

  layoutRichRunsToLines(doc, fontFamily, fontSizePt, runs, maxWidth, firstLineIndentMm = 0) {
    const tokens = this.tokenizeRunsToWords(runs);
    const lines = [];
    let currentLine = [];
    let currentWidth = 0;

    doc.setFontSize(fontSizePt);

    const measure = (tok) => {
      doc.setFont(fontFamily, this.getPdfFontStyle(tok));
      return doc.getTextWidth(tok.text);
    };

    const pushLine = (forcedBreak = false) => {
      while (currentLine.length && currentLine[0].type === "space") currentLine.shift();
      while (currentLine.length && currentLine[currentLine.length - 1].type === "space") currentLine.pop();
      const width = currentLine.reduce((sum, t) => sum + t.w, 0);
      lines.push({ tokens: currentLine, width, forcedBreak });
      currentLine = [];
      currentWidth = 0;
    };

    tokens.forEach((tok) => {
      if (tok.type === "newline") {
        pushLine(true);
        return;
      }
      const lineLimit = lines.length === 0 ? Math.max(30, maxWidth - firstLineIndentMm) : maxWidth;
      if (tok.type === "space") {
        if (!currentLine.length) return;
        const w = measure(tok);
        currentLine.push({ ...tok, w });
        currentWidth += w;
        return;
      }

      const w = measure(tok);
      if (currentLine.length && currentWidth + w > lineLimit) {
        pushLine(false);
      }
      currentLine.push({ ...tok, w });
      currentWidth += w;
    });

    if (currentLine.length) {
      pushLine(true);
    }
    return lines;
  },

  drawRichLinesOnPdf(doc, fontFamily, fontSizePt, lines, xStart, yStart, maxWidth, align, lineStepMm, firstLineIndentMm = 0, pageBottomMm = 268, onNewPage = null) {
    let y = yStart;
    doc.setFontSize(fontSizePt);

    lines.forEach((line, lineIdx) => {
      if (y > pageBottomMm) {
        doc.addPage();
        y = onNewPage ? onNewPage() : 22;
      }

      const isFirst = lineIdx === 0;
      const isLast = lineIdx === lines.length - 1 || line.forcedBreak;
      const indent = isFirst ? firstLineIndentMm : 0;
      const availW = maxWidth - indent;
      const spaceCount = line.tokens.filter((t) => t.type === "space").length;

      let cursorX = xStart + indent;
      let extraSpaceEach = 0;

      if (align === "center") {
        cursorX = xStart + (maxWidth - line.width) / 2;
      } else if (align === "right") {
        cursorX = xStart + (maxWidth - line.width);
      } else if (align === "justify" && !isLast && spaceCount > 0 && line.width < availW) {
        extraSpaceEach = (availW - line.width) / spaceCount;
      }

      line.tokens.forEach((tok) => {
        if (tok.type === "space") {
          cursorX += tok.w + extraSpaceEach;
          return;
        }
        doc.setFont(fontFamily, this.getPdfFontStyle(tok));
        doc.text(tok.text, cursorX, y);
        if (tok.underline) {
          doc.setLineWidth(0.22);
          doc.line(cursorX, y + 0.85, cursorX + tok.w, y + 0.85);
        }
        cursorX += tok.w;
      });

      y += lineStepMm;
    });

    return y;
  },

  // ============================================================================
  // 7. DOWNLOAD OFFICIAL PDF & DIRECT PRINT
  // ============================================================================
  async downloadSuratPdf(pengajuan, overrides = {}) {
    if (!pengajuan || (!pengajuan.surat_terbit && !overrides.allowDraft)) {
      App.showToast("Surat belum diterbitkan.", "error");
      return;
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
      App.showToast("Library jsPDF belum termuat.", "error");
      return;
    }

    const [profil, kontak] = await Promise.all([db.getProfilDesa(), db.getKontakDesa()]);
    const st = { ...(pengajuan.surat_terbit || {}), ...(overrides.suratTerbit || {}) };
    const baseOpts = this.getDefaultFormatOptions(profil, kontak);
    const opts = this.mergeFormatOptions(baseOpts, overrides.formatOpts || st.format_surat);
    const sig = this.resolveSignatureInfo(pengajuan, st, profil, overrides);
    const isNonFisik = sig.isNonFisik;

    const isF4 = opts.paperSize === "f4";
    const pageW = isF4 ? 215 : 210;
    const pageH = isF4 ? 330 : 297;
    const marginX = opts.marginPreset === "narrow" ? 14 : opts.marginPreset === "wide" ? 26 : 20;
    const contentW = pageW - marginX * 2;
    const pageCenter = pageW / 2;
    const pageBottom = pageH - 22;

    const pdfFont = opts.fontFamily === "arial" ? "helvetica" : "times";
    const fontSizePt = Number(opts.fontSizePt) || 12;
    const lineHeightMult = Number(opts.lineHeight) || 1.5;
    const lineStepMm = (fontSizePt * 0.3528) * lineHeightMult * 0.85;

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      unit: "mm",
      format: isF4 ? [215, 330] : "a4"
    });

    // 1. LOGO & KOP SURAT RESMI (Centered across page without overlapping logo)
    const logoUrl = await this.getLogoDataUrl(profil?.logo_url);
    const logoSize = 21;
    if (logoUrl) {
      doc.addImage(logoUrl, "PNG", marginX, 11.5, logoSize, logoSize * 1.06);
    }

    const kopMaxW = contentW - (logoSize + 24);
    const kopCenterX = pageCenter;
    let ky = 15.5;

    doc.setTextColor(15, 23, 42);
    doc.setFont(pdfFont, "bold");
    doc.setFontSize(11.5);
    doc.text(opts.kop.instansi1, kopCenterX, ky, { align: "center", maxWidth: kopMaxW });
    ky += 5.2;
    doc.text(opts.kop.instansi2, kopCenterX, ky, { align: "center", maxWidth: kopMaxW });
    ky += 6.2;
    doc.setFontSize(14.5);
    doc.text(opts.kop.instansi3, kopCenterX, ky, { align: "center", maxWidth: kopMaxW });
    ky += 5;

    doc.setFont(pdfFont, "normal");
    doc.setFontSize(8.8);
    const alamatLines = doc.splitTextToSize(opts.kop.alamat || "", kopMaxW);
    doc.text(alamatLines, kopCenterX, ky, { align: "center" });
    ky += alamatLines.length * 3.8;

    doc.setFont(pdfFont, "italic");
    doc.setFontSize(8.5);
    doc.text(opts.kop.kontak || "", kopCenterX, ky, { align: "center", maxWidth: kopMaxW });

    const dividerY = Math.max(ky + 3.5, 38.5);
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.95);
    doc.line(marginX, dividerY, pageW - marginX, dividerY);
    doc.setLineWidth(0.28);
    doc.line(marginX, dividerY + 1.4, pageW - marginX, dividerY + 1.4);

    // 2. JUDUL & NOMOR SURAT
    const titleText = (st.judul_surat || pengajuan.jenis_surat?.nama_surat || "SURAT KETERANGAN").toUpperCase();
    let y = dividerY + 10.5;
    doc.setFont(pdfFont, "bold");
    doc.setFontSize(12.5);
    doc.text(titleText, pageCenter, y, { align: "center" });
    const titleWidth = doc.getTextWidth(titleText);
    doc.setLineWidth(0.4);
    doc.line(pageCenter - titleWidth / 2, y + 1.2, pageCenter + titleWidth / 2, y + 1.2);

    y += 6;
    doc.setFont(pdfFont, "normal");
    doc.setFontSize(11);
    doc.text(`Nomor: ${st.nomor_surat || "-"}`, pageCenter, y, { align: "center" });

    // 3. ISI SURAT (RICH BLOCKS -> VECTOR PDF)
    y += 10;
    const richHtml = st.konten_html
      ? this.sanitizeRichHtml(st.konten_html)
      : this.autoFormatToRichHtml(st.konten_final || "", opts);
    const blocks = this.parseRichHtmlToPdfBlocks(richHtml, opts.defaultAlign, opts.firstLineIndent);

    const newPageStart = () => 22;

    for (const block of blocks) {
      if (y > pageBottom) {
        doc.addPage();
        y = newPageStart();
      }
      if (block.type === "blank") {
        y += 3.2;
        continue;
      }
      if (block.type === "kv-table") {
        const labelX = marginX + 5;
        const labelMaxW = 46;
        const colonX = labelX + 48;
        const valX = colonX + 4;
        const valMaxW = pageW - marginX - valX;

        for (const row of block.rows) {
          const labelLines = doc.splitTextToSize(row.label, labelMaxW);
          const valLines = this.layoutRichRunsToLines(doc, pdfFont, fontSizePt, row.valueRuns, valMaxW, 0);
          const rowHeight = Math.max(labelLines.length, valLines.length) * lineStepMm;

          if (y + rowHeight > pageBottom) {
            doc.addPage();
            y = newPageStart();
          }

          doc.setFont(pdfFont, "normal");
          doc.setFontSize(fontSizePt);
          labelLines.forEach((lbl, idx) => doc.text(lbl, labelX, y + idx * lineStepMm));
          doc.text(":", colonX, y);
          this.drawRichLinesOnPdf(doc, pdfFont, fontSizePt, valLines, valX, y, valMaxW, "left", lineStepMm, 0, pageBottom, newPageStart);
          y += rowHeight + 0.6;
        }
        y += 2.2;
        continue;
      }

      if (block.type === "list") {
        const bulletX = marginX + 6;
        const itemX = bulletX + 6;
        const itemMaxW = pageW - marginX - itemX;
        for (const item of block.items) {
          const lines = this.layoutRichRunsToLines(doc, pdfFont, fontSizePt, item.runs, itemMaxW, 0);
          if (y + lines.length * lineStepMm > pageBottom) {
            doc.addPage();
            y = newPageStart();
          }
          doc.setFont(pdfFont, "normal");
          doc.setFontSize(fontSizePt);
          doc.text(item.bullet, bulletX, y);
          y = this.drawRichLinesOnPdf(doc, pdfFont, fontSizePt, lines, itemX, y, itemMaxW, block.align || "left", lineStepMm, 0, pageBottom, newPageStart);
          y += 0.8;
        }
        y += 2.2;
        continue;
      }

      if (block.type === "paragraph") {
        const px = marginX + (block.marginLeft || 0);
        const pw = contentW - (block.marginLeft || 0);
        const lines = this.layoutRichRunsToLines(doc, pdfFont, fontSizePt, block.runs, pw, block.indent || 0);
        y = this.drawRichLinesOnPdf(doc, pdfFont, fontSizePt, lines, px, y, pw, block.align || opts.defaultAlign, lineStepMm, block.indent || 0, pageBottom, newPageStart);
        y += 2.6;
      }
    }

    // 4. BLOK TANDA TANGAN (TTE BARCODE KEPALA DESA UNTUK NON-FISIK | KOSONG TANPA TTD UNTUK FISIK)
    const signBlockHeight = isNonFisik ? 56 : 48;
    let ySign = y + 8;
    if (ySign + signBlockHeight > pageH - 22) {
      doc.addPage();
      ySign = 28;
    }

    const signColW = 68;
    const xSignCenter = pageW - marginX - signColW / 2;
    const tglStr = this.formatIndonesianDate(st.tanggal_terbit);
    const namaDesa = profil?.nama_desa || "Desa Tembarak";

    doc.setTextColor(15, 23, 42);
    doc.setFont(pdfFont, "normal");
    doc.setFontSize(11);
    doc.text(`${namaDesa}, ${tglStr}`, xSignCenter, ySign, { align: "center" });

    doc.setFont(pdfFont, "bold");
    const jabLines = doc.splitTextToSize(sig.jabatan, signColW);
    doc.text(jabLines, xSignCenter, ySign + 5.2, { align: "center" });
    const afterJabY = ySign + 5.2 + jabLines.length * 4.8;

    if (isNonFisik) {
      const boxW = 64;
      const boxH = 23;
      const boxX = xSignCenter - boxW / 2;
      const boxY = afterJabY + 1.5;

      // Official Electronic Signature Seal Box
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.3);
      doc.roundedRect(boxX, boxY, boxW, boxH, 1.5, 1.5);

      const ttePayload = this.buildTtePayload(pengajuan, st, profil);
      const qrDataUrl = await this.generateQrDataUrl(ttePayload, 180, "#0F172A");
      if (qrDataUrl) {
        doc.addImage(qrDataUrl, "PNG", boxX + 2, boxY + 2, 19, 19);
      }

      const textX = boxX + 23;
      const textMaxW = boxW - 25;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.2);
      doc.setTextColor(30, 58, 138);
      doc.text("DITANDATANGANI SECARA ELEKTRONIK", textX, boxY + 5.5, { maxWidth: textMaxW });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.2);
      doc.setTextColor(51, 65, 85);
      const jabShort = doc.splitTextToSize(sig.jabatan.replace(/\n/g, " "), textMaxW);
      doc.text(jabShort.slice(0, 2), textX, boxY + 10.5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.2);
      doc.setTextColor(22, 163, 74);
      doc.text("TTE Resmi SAPA DESA", textX, boxY + 19.5);

      doc.setTextColor(15, 23, 42);
      const nameY = boxY + boxH + 5.5;
      doc.setFont(pdfFont, "bold");
      doc.setFontSize(11);
      doc.text(sig.nama, xSignCenter, nameY, { align: "center" });
      const nw = doc.getTextWidth(sig.nama);
      doc.setLineWidth(0.35);
      doc.line(xSignCenter - nw / 2, nameY + 1, xSignCenter + nw / 2, nameY + 1);
      if (sig.nip) {
        doc.setFont(pdfFont, "normal");
        doc.setFontSize(9.5);
        doc.text(`NIP. ${sig.nip}`, xSignCenter, nameY + 5.2, { align: "center" });
      }
    } else {
      // Fisik: Tanpa TTD & Tanpa Barcode — ruang kosong bersih untuk TTD basah & stempel di kantor
      const nameY = afterJabY + 25;
      doc.setFont(pdfFont, "bold");
      doc.setFontSize(11);
      doc.text(sig.nama, xSignCenter, nameY, { align: "center" });
      const nw = doc.getTextWidth(sig.nama);
      doc.setLineWidth(0.35);
      doc.line(xSignCenter - nw / 2, nameY + 1, xSignCenter + nw / 2, nameY + 1);
      if (sig.nip) {
        doc.setFont(pdfFont, "normal");
        doc.setFontSize(9.5);
        doc.text(`NIP. ${sig.nip}`, xSignCenter, nameY + 5.2, { align: "center" });
      }
    }

    // 5. FOOTER VERIFIKASI (POJOK KIRI: TTE JIKA NON-FISIK | POJOK KANAN: WATERMARK QR + TIMESTAMP)
    const tsWatermark = this.formatWatermarkTimestamp(pengajuan, st);
    const watermarkPayload = this.buildWatermarkPayload(pengajuan, st, profil, tsWatermark);
    const watermarkQrDataUrl = await this.generateQrDataUrl(watermarkPayload, 160, "#0F172A");

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageH - 18.5, pageW - marginX, pageH - 18.5);

    if (isNonFisik) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.4);
      doc.setTextColor(71, 85, 105);
      doc.text(
        "Dokumen ini telah ditandatangani secara elektronik (TTE) Kepala Desa melalui SAPA DESA dan sah tanpa tanda tangan basah.",
        marginX,
        pageH - 13.2,
        { maxWidth: contentW - 62 }
      );
    }

    const wmQrSize = 11.5;
    const wmQrX = pageW - marginX - wmQrSize;
    const wmQrY = pageH - 16.5;
    if (watermarkQrDataUrl) {
      doc.addImage(watermarkQrDataUrl, "PNG", wmQrX, wmQrY, wmQrSize, wmQrSize);
    }
    const wmTextX = watermarkQrDataUrl ? wmQrX - 2.5 : pageW - marginX;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(15, 23, 42);
    doc.text("Sistem Informasi SAPA DESA", wmTextX, pageH - 12.2, { align: "right" });
    doc.text(tsWatermark, wmTextX, pageH - 8.4, { align: "right" });

    doc.save(`${pengajuan.nomor_tiket}_${pengajuan.jenis_surat?.kode_surat || "SURAT"}.pdf`);
    App.showToast("Surat PDF berhasil diunduh.", "success");
  },

  /**
   * Direct browser print via isolated iframe (clean A4/F4 output matching PDF & Word layout).
   */
  async printLetter(pengajuan, overrides = {}) {
    const [profil, kontak] = await Promise.all([db.getProfilDesa(), db.getKontakDesa()]);
    const st = { ...(pengajuan?.surat_terbit || {}), ...(overrides.suratTerbit || {}) };
    const sig = this.resolveSignatureInfo(pengajuan, st, profil, overrides);
    const isNonFisik = sig.isNonFisik;
    const opts = this.mergeFormatOptions(this.getDefaultFormatOptions(profil, kontak), overrides.formatOpts || st.format_surat);
    const tsWatermark = this.formatWatermarkTimestamp(pengajuan, st);

    let tteQrImgHtml = "";
    if (isNonFisik) {
      const qrDataUrl = await this.generateQrDataUrl(this.buildTtePayload(pengajuan, st, profil), 160);
      if (qrDataUrl) {
        tteQrImgHtml = `<img src="${qrDataUrl}" style="width:70px;height:70px;display:block;" alt="QR TTE" />`;
      }
    }

    let watermarkQrImgHtml = "";
    const watermarkDataUrl = await this.generateQrDataUrl(
      this.buildWatermarkPayload(pengajuan, st, profil, tsWatermark),
      160,
      "#0F172A"
    );
    if (watermarkDataUrl) {
      watermarkQrImgHtml = `<img src="${watermarkDataUrl}" style="width:42px;height:42px;display:block;" alt="QR Watermark SAPA DESA" />`;
    }

    const letterHtml = this.buildLetterPreviewHtml({
      profil,
      kontak,
      pengajuan,
      nomorSurat: st.nomor_surat,
      tanggalTerbit: st.tanggal_terbit,
      judulSurat: st.judul_surat,
      konten: st.konten_final,
      kontenHtml: st.konten_html,
      ttdJabatan: sig.jabatan,
      ttdNama: sig.nama,
      ttdNip: sig.nip,
      formatOpts: opts,
      qrContainerId: "print-tte-slot",
      tteQrImgHtml,
      watermarkQrImgHtml,
      watermarkTimestamp: tsWatermark,
      editable: false,
      showWetGuide: false
    });

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const isF4 = opts.paperSize === "f4";
    const pageSizeCss = isF4 ? "215mm 330mm" : "A4";
    const minPrintHeightCss = isF4 ? "290mm" : "258mm";
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Cetak Surat - ${this.escapeHtml(pengajuan?.nomor_tiket || "SAPA DESA")}</title>
        <style>
          @page { size: ${pageSizeCss}; margin: 12mm 14mm; }
          * { box-sizing: border-box; }
          body { margin: 0; padding: 0; background: #fff; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .letter-paper { width: 100%; min-height: ${minPrintHeightCss}; display: flex; flex-direction: column; border: none !important; box-shadow: none !important; padding: 0 !important; }
          .kop-grid { display: grid; grid-template-columns: 80px 1fr 80px; align-items: center; gap: 12px; }
          .kop-grid svg, .kop-grid img { width: 72px; height: 76px; object-fit: contain; display: block; margin: 0 auto; }
          .kop-surat-divider { border-top: 3px solid #0f172a; border-bottom: 1px solid #0f172a; height: 5px; margin-top: 10px; }
          .surat-kv-table { width: 100%; border-collapse: collapse; margin: 0.45em 0 0.7em 0; }
          .surat-kv-table td { vertical-align: top; padding: 2px 3px; }
          .surat-kv-table td.kv-label { width: 178px; padding-left: 14px; white-space: nowrap; }
          .surat-kv-table td.kv-sep { width: 14px; text-align: center; }
          .surat-kv-table td.kv-val { font-weight: 600; }
          .letter-body-content p { margin: 0 0 0.45em 0; }
          .letter-body-content ul { list-style-type: disc; padding-left: 1.65em; margin: 0.35em 0 0.6em 0; }
          .letter-body-content ol { list-style-type: decimal; padding-left: 1.65em; margin: 0.35em 0 0.6em 0; }
          .tte-seal-box { display: inline-flex; align-items: center; gap: 8px; padding: 6px 8px; border: 1px solid #94a3b8; border-radius: 6px; background: #fff; text-align: left; }
        </style>
      </head>
      <body>${letterHtml}</body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 1500);
    }, 250);
  },

  // ============================================================================
  // 8. EXCEL & PDF REPORT EXPORTS
  // ============================================================================
  exportLaporanExcel(rows, filename = "Laporan_Pelayanan_SAPA_DESA.xlsx") {
    if (!window.XLSX) {
      App.showToast("Library SheetJS (XLSX) belum termuat.", "error");
      return;
    }
    const data = rows.map((r, i) => ({
      No: i + 1,
      "Nomor Tiket": r.nomor_tiket,
      "Tanggal Diajukan": new Date(r.tanggal_diajukan).toLocaleDateString("id-ID"),
      "Nama Pemohon": r.penduduk?.nama_lengkap || "-",
      NIK: r.penduduk?.nik || "-",
      "Jenis Surat": r.jenis_surat?.nama_surat || "-",
      "Metode Pengambilan": r.metode_pengambilan === "fisik" ? "Fisik (Kantor)" : "Nonfisik (PDF + TTE)",
      "Nomor Surat": r.surat_terbit?.nomor_surat || "-",
      Status: r.status
    }));
    const ws = window.XLSX.utils.json_to_sheet(data);
    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, "Laporan Pelayanan");
    window.XLSX.writeFile(wb, filename);
    App.showToast("Laporan Excel berhasil diekspor.", "success");
  },

  exportLaporanPdf(rows, periodeLabel = "Semua Periode") {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      App.showToast("Library jsPDF belum termuat.", "error");
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("LAPORAN PELAYANAN ADMINISTRASI SURAT - SAPA DESA", 14, 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Periode: ${periodeLabel} | Dicetak: ${new Date().toLocaleString("id-ID")}`, 14, 22);

    let y = 32;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("No", 14, y);
    doc.text("Tiket", 24, y);
    doc.text("Pemohon", 58, y);
    doc.text("Jenis Surat", 112, y);
    doc.text("Metode", 175, y);
    doc.text("No. Surat", 205, y);
    doc.text("Status", 255, y);
    doc.line(14, y + 2, 283, y + 2);
    y += 7;

    doc.setFont("helvetica", "normal");
    rows.forEach((r, idx) => {
      if (y > 190) {
        doc.addPage();
        y = 20;
      }
      doc.text(String(idx + 1), 14, y);
      doc.text((r.nomor_tiket || "").slice(0, 16), 24, y);
      doc.text((r.penduduk?.nama_lengkap || "-").slice(0, 26), 58, y);
      doc.text((r.jenis_surat?.nama_surat || "-").slice(0, 32), 112, y);
      doc.text(r.metode_pengambilan === "fisik" ? "Fisik" : "Nonfisik (TTE)", 175, y);
      doc.text((r.surat_terbit?.nomor_surat || "-").slice(0, 24), 205, y);
      doc.text((r.status || "-").slice(0, 18), 255, y);
      y += 6.5;
    });

    doc.save(`Laporan_Pelayanan_${Date.now()}.pdf`);
    App.showToast("Laporan PDF berhasil diekspor.", "success");
  }
};

window.PdfQrHelper = PdfQrHelper;

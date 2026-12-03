/* Plumbiqo — Vẽ chú thích lên ảnh (phần 4).
   Nạp TRƯỚC script chính trong index.html. Chuỗi hiển thị nằm trong window.LAB_I18N (khóa "ann."), script chính gộp vào I18N.
   API:
     window.labOpenAnnotator(photo, onSave)  photo = { dataUrl, annotations? } → onSave({ annotations, annotatedDataUrl })
     window.labSanitizeAnnotations(arr)      làm sạch dữ liệu nét vẽ đến từ tệp sao lưu (không tin cậy)
     window.labRenderAnnotated(dataUrl, annotations) → Promise<dataUrl|null>  vẽ lại ảnh đã chú thích (dùng khi cần)
   Toạ độ nét vẽ lưu theo tỉ lệ 0..1 của ảnh, nên không phụ thuộc kích thước hiển thị.
   Không dùng prompt()/alert()/confirm() vì WKWebView không hiển thị các hộp thoại đó. */
(function () {
  const L = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(L.vi, {
    "ann.title": "Chú thích ảnh",
    "ann.cancel": "Hủy",
    "ann.save": "Lưu",
    "ann.undo": "Hoàn tác",
    "ann.redo": "Làm lại",
    "ann.clear": "Xóa hết",
    "ann.tool.move": "Chọn",
    "ann.tool.pen": "Vẽ tay",
    "ann.tool.arrow": "Mũi tên",
    "ann.tool.ellipse": "Khoanh",
    "ann.tool.rect": "Khung",
    "ann.tool.dim": "Số đo",
    "ann.tool.text": "Chữ",
    "ann.hint.move": "Chạm vào nét vẽ hoặc chữ để chọn, kéo để di chuyển.",
    "ann.hint.pen": "Kéo ngón tay để vẽ tự do.",
    "ann.hint.arrow": "Kéo từ điểm đầu tới chỗ cần chỉ.",
    "ann.hint.ellipse": "Kéo để khoanh vùng lỗi.",
    "ann.hint.rect": "Kéo để đóng khung một vùng.",
    "ann.hint.dim": "Kéo từ đầu này sang đầu kia, rồi gõ kích thước.",
    "ann.hint.text": "Chạm vào ảnh để gõ chữ. Kéo chữ để di chuyển, chạm vào chữ để sửa.",
    "ann.color": "Màu",
    "ann.color.red": "Đỏ",
    "ann.color.yellow": "Vàng",
    "ann.color.green": "Xanh lá",
    "ann.color.blue": "Xanh dương",
    "ann.color.white": "Trắng",
    "ann.color.black": "Đen",
    "ann.width": "Độ dày nét",
    "ann.w1": "Nét mảnh",
    "ann.w2": "Nét vừa",
    "ann.w3": "Nét đậm",
    "ann.size": "Cỡ chữ",
    "ann.s1": "Chữ nhỏ",
    "ann.s2": "Chữ vừa",
    "ann.s3": "Chữ to",
    "ann.textPh": "Gõ chữ, ví dụ: Nứt 2 mm",
    "ann.dimPh": "Ghi kích thước, ví dụ: 1200",
    "ann.ok": "Xong",
    "ann.closeInput": "Đóng ô nhập chữ",
    "ann.editText": "Sửa chữ",
    "ann.delete": "Xóa",
    "ann.deselect": "Bỏ chọn",
    "ann.cleared": "Đã xóa hết nét vẽ. Bấm Hoàn tác để lấy lại.",
    "ann.discardConfirm": "Bấm Hủy lần nữa để bỏ các thay đổi.",
    "ann.loadFail": "Không mở được ảnh này để vẽ.",
    "ann.saveFail": "Không lưu được ảnh, vui lòng thử lại."
  });
  Object.assign(L.en, {
    "ann.title": "Mark up photo",
    "ann.cancel": "Cancel",
    "ann.save": "Save",
    "ann.undo": "Undo",
    "ann.redo": "Redo",
    "ann.clear": "Clear all",
    "ann.tool.move": "Select",
    "ann.tool.pen": "Draw",
    "ann.tool.arrow": "Arrow",
    "ann.tool.ellipse": "Circle",
    "ann.tool.rect": "Box",
    "ann.tool.dim": "Ruler",
    "ann.tool.text": "Text",
    "ann.hint.move": "Tap a mark or text to select it, drag to move it.",
    "ann.hint.pen": "Drag your finger to draw freehand.",
    "ann.hint.arrow": "Drag from the start to the spot you want to point at.",
    "ann.hint.ellipse": "Drag to circle a defect.",
    "ann.hint.rect": "Drag to draw a box around an area.",
    "ann.hint.dim": "Drag from one end to the other, then type the dimension.",
    "ann.hint.text": "Tap the photo to type. Drag text to move it, tap it to edit.",
    "ann.color": "Colour",
    "ann.color.red": "Red",
    "ann.color.yellow": "Yellow",
    "ann.color.green": "Green",
    "ann.color.blue": "Blue",
    "ann.color.white": "White",
    "ann.color.black": "Black",
    "ann.width": "Line width",
    "ann.w1": "Thin line",
    "ann.w2": "Medium line",
    "ann.w3": "Thick line",
    "ann.size": "Text size",
    "ann.s1": "Small text",
    "ann.s2": "Medium text",
    "ann.s3": "Large text",
    "ann.textPh": "Type text, e.g. Crack 2 mm",
    "ann.dimPh": "Type the dimension, e.g. 1200",
    "ann.ok": "Done",
    "ann.closeInput": "Close text box",
    "ann.editText": "Edit text",
    "ann.delete": "Delete",
    "ann.deselect": "Deselect",
    "ann.cleared": "All marks cleared. Tap Undo to bring them back.",
    "ann.discardConfirm": "Tap Cancel again to discard your changes.",
    "ann.loadFail": "Couldn't open this photo for markup.",
    "ann.saveFail": "Couldn't save the photo. Please try again."
  });

  const TYPES = ["pen", "arrow", "ellipse", "rect", "dim", "text"];
  const COLORS = [
    ["#ef4444", "red"], ["#facc15", "yellow"], ["#22c55e", "green"],
    ["#3b82f6", "blue"], ["#ffffff", "white"], ["#111111", "black"]
  ];
  const COLOR_VALUES = COLORS.map((c) => c[0]);
  const LIGHT_COLORS = ["#facc15", "#ffffff", "#22c55e"];
  const LINE_K = [0.005, 0.009, 0.014];   // độ dày nét theo min(rộng, cao) ảnh
  const FONT_K = [0.042, 0.058, 0.08];    // cỡ chữ theo min(rộng, cao) ảnh
  const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif';
  const SAFE_URL = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

  const tr = (k, v) => (typeof t === "function" ? t(k, v) : k);
  const toast = (m) => { if (typeof showToast === "function") showToast(m); };
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])));

  /* ---------- Làm sạch dữ liệu không tin cậy ---------- */
  function clampN(v) { const x = Number(v); return Number.isFinite(x) ? Math.min(1.5, Math.max(-0.5, x)) : null; }
  function sanitize(arr) {
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const a of arr.slice(0, 300)) {
      if (!a || typeof a !== "object" || !TYPES.includes(a.type)) continue;
      const c = String(a.color || "").toLowerCase();
      const item = { type: a.type, color: COLOR_VALUES.includes(c) ? c : COLOR_VALUES[0], w: [1, 2, 3].includes(a.w) ? a.w : 2, pts: [] };
      const raw = Array.isArray(a.pts) ? a.pts.slice(0, a.type === "pen" ? 2000 : 2) : [];
      for (const p of raw) {
        if (!Array.isArray(p) || p.length < 2) continue;
        const x = clampN(p[0]), y = clampN(p[1]);
        if (x !== null && y !== null) item.pts.push([x, y]);
      }
      const need = a.type === "text" ? 1 : a.type === "pen" ? 1 : 2;
      if (item.pts.length < need) continue;
      if (a.type === "text" || a.type === "dim") {
        item.text = String(a.text == null ? "" : a.text).replace(/[\r\n]+/g, " ").slice(0, 200);
        item.size = [1, 2, 3].includes(a.size) ? a.size : 2;
        if (a.type === "text" && !item.text.trim()) continue;
      }
      if (a.type === "text") item.pts = item.pts.slice(0, 1);
      out.push(item);
    }
    return out;
  }

  /* ---------- Vẽ (dùng chung cho màn hình và ảnh xuất) ---------- */
  function lineWidth(a, base) { return Math.max(1.5, base * LINE_K[(a.w || 2) - 1]); }
  function fontPx(size, base) { return Math.max(10, base * FONT_K[(size || 2) - 1]); }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  // Nhãn chữ có nền tương phản. (cx, cy) là tâm hộp nếu center, hoặc mép trái-giữa nếu không.
  function drawLabel(ctx, text, cx, cy, fs, color, center) {
    ctx.font = `700 ${fs}px ${FONT}`;
    const tw = ctx.measureText(text).width;
    const pad = fs * 0.32, h = fs * 1.35, w = tw + pad * 2;
    const x = center ? cx - w / 2 : cx, y = cy - h / 2;
    ctx.save();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = LIGHT_COLORS.includes(color) ? "rgba(0,0,0,0.62)" : "rgba(255,255,255,0.82)";
    roundRect(ctx, x, y, w, h, fs * 0.25);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(text, x + pad, cy + fs * 0.04);
    ctx.restore();
    return { x, y, w, h };
  }
  function bboxOf(pts) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function union(a, b) {
    if (!a) return b; if (!b) return a;
    const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
    return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
  }
  // Vẽ một nét; trả về { box, label } theo pixel của ctx để chọn/kéo.
  function drawOne(ctx, a, W, H) {
    const base = Math.min(W, H);
    const lw = lineWidth(a, base);
    const P = a.pts.map(([x, y]) => [x * W, y * H]);
    ctx.save();
    ctx.strokeStyle = a.color; ctx.fillStyle = a.color;
    ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.shadowColor = a.color === "#111111" ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)";
    ctx.shadowBlur = lw * 1.4;
    let box = null, label = null;
    if (a.type === "pen") {
      if (P.length === 1) { ctx.beginPath(); ctx.arc(P[0][0], P[0][1], lw / 2, 0, Math.PI * 2); ctx.fill(); }
      else {
        ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
        for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
        ctx.stroke();
      }
      box = bboxOf(P);
    } else if (a.type === "arrow") {
      const [p0, p1] = P;
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const hl = Math.min(len * 0.6, lw * 3.4 + base * 0.02);
      const ex = p1[0] - Math.cos(ang) * hl * 0.7, ey = p1[1] - Math.sin(ang) * hl * 0.7;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p1[0] - hl * Math.cos(ang - 0.45), p1[1] - hl * Math.sin(ang - 0.45));
      ctx.lineTo(p1[0] - hl * Math.cos(ang + 0.45), p1[1] - hl * Math.sin(ang + 0.45));
      ctx.closePath(); ctx.fill();
      box = bboxOf(P);
    } else if (a.type === "ellipse") {
      const b = bboxOf(P);
      ctx.beginPath();
      ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, Math.max(1, b.w / 2), Math.max(1, b.h / 2), 0, 0, Math.PI * 2);
      ctx.stroke();
      box = b;
    } else if (a.type === "rect") {
      const b = bboxOf(P);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      box = b;
    } else if (a.type === "dim") {
      const [p0, p1] = P;
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const tl = lw * 2.4 + base * 0.014;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
      [p0, p1].forEach((p) => { ctx.moveTo(p[0] - nx * tl, p[1] - ny * tl); ctx.lineTo(p[0] + nx * tl, p[1] + ny * tl); });
      // gạch chéo 45° kiểu ghi kích thước kiến trúc
      const ux = dx / len, uy = dy / len, s = tl * 0.7;
      [p0, p1].forEach((p) => {
        ctx.moveTo(p[0] - (ux + nx) * s * 0.7, p[1] - (uy + ny) * s * 0.7);
        ctx.lineTo(p[0] + (ux + nx) * s * 0.7, p[1] + (uy + ny) * s * 0.7);
      });
      ctx.stroke();
      box = bboxOf(P);
      box = { x: box.x - tl, y: box.y - tl, w: box.w + tl * 2, h: box.h + tl * 2 };
      if (a.text) {
        let ang = Math.atan2(dy, dx);
        if (ang > Math.PI / 2) ang -= Math.PI;
        if (ang < -Math.PI / 2) ang += Math.PI;
        const fs = fontPx(a.size, base);
        const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
        const off = fs * 0.75 + lw;
        ctx.save();
        ctx.translate(mx, my); ctx.rotate(ang);
        const lb = drawLabel(ctx, a.text, 0, -off, fs, a.color, true);
        ctx.restore();
        // hộp bao (trục thẳng) của nhãn đã xoay, để chạm chọn
        const cos = Math.cos(ang), sin = Math.sin(ang);
        const corners = [[lb.x, lb.y], [lb.x + lb.w, lb.y], [lb.x, lb.y + lb.h], [lb.x + lb.w, lb.y + lb.h]]
          .map(([x, y]) => [mx + x * cos - y * sin, my + x * sin + y * cos]);
        label = bboxOf(corners);
        box = union(box, label);
      }
    } else if (a.type === "text") {
      const fs = fontPx(a.size, base);
      label = drawLabel(ctx, a.text || "", P[0][0], P[0][1], fs, a.color, false);
      box = label;
    }
    ctx.restore();
    return { box, label, lw };
  }
  function drawAll(ctx, W, H, anns, sel) {
    const geo = anns.map((a) => drawOne(ctx, a, W, H));
    if (sel >= 0 && geo[sel] && geo[sel].box) {
      const b = geo[sel].box, pad = Math.max(6, geo[sel].lw * 1.5 + 4);
      ctx.save();
      ctx.lineWidth = Math.max(1.5, Math.min(W, H) * 0.004);
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = "#ffffff";
      ctx.strokeRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
      ctx.lineDashOffset = 7; ctx.strokeStyle = "#3b82f6";
      ctx.strokeRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
      ctx.restore();
    }
    return geo;
  }
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("img"));
      img.src = src;
    });
  }
  async function renderAnnotated(dataUrl, annotations) {
    const anns = sanitize(annotations);
    if (!anns.length || !SAFE_URL.test(String(dataUrl || ""))) return null;
    const img = await loadImage(dataUrl);
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);
    drawAll(ctx, c.width, c.height, anns, -1);
    const out = c.toDataURL("image/jpeg", 0.85);
    return SAFE_URL.test(out) ? out : null;
  }

  /* ---------- Hình học chạm chọn ---------- */
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    let k = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
    k = Math.max(0, Math.min(1, k));
    return Math.hypot(p[0] - (a[0] + k * dx), p[1] - (a[1] + k * dy));
  }
  function inBox(p, b, tol) { return b && p[0] >= b.x - tol && p[0] <= b.x + b.w + tol && p[1] >= b.y - tol && p[1] <= b.y + b.h + tol; }

  /* ---------- Giao diện ---------- */
  const ICON = {
    move: '<path d="M5 3l14 8-6 2-2 6z"/>',
    pen: '<path d="M3 17c3-1 4-6 7-6s2 5 5 5 4-4 6-6"/>',
    arrow: '<path d="M5 19L19 5M10 5h9v9"/>',
    ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6.5"/>',
    rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
    dim: '<path d="M3 15h18M3 11v8M21 11v8M8 9h8"/>',
    text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    clear: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const svg = (k, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const TOOLS = ["move", "pen", "arrow", "ellipse", "rect", "dim", "text"];

  function injectStyle() {
    if (document.getElementById("annStyle")) return;
    const st = document.createElement("style");
    st.id = "annStyle";
    st.textContent = `
      .ann-ov { position: fixed; inset: 0; z-index: 300; background: var(--bg, #fff); color: var(--text, #18181b);
        display: flex; flex-direction: column; overscroll-behavior: none;
        padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif; -webkit-user-select: none; user-select: none; }
      .ann-ov button { font-family: inherit; cursor: pointer; border: none; background: none; color: inherit; -webkit-tap-highlight-color: transparent; }
      .ann-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-bottom: 1px solid var(--border, #e4e4e7); }
      .ann-top-mid { display: flex; gap: 4px; }
      .ann-pill { height: 40px; padding: 0 14px; border-radius: 999px; background: var(--bg-secondary, #f4f4f5); border: 1px solid var(--border, #e4e4e7) !important; font-size: 14px; font-weight: 600; }
      .ann-save { height: 40px; padding: 0 18px; border-radius: 999px; background: var(--accent, #18181b) !important; color: var(--accent-fg, #fff) !important; font-size: 14px; font-weight: 700; }
      .ann-ic { width: 40px; height: 40px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; }
      .ann-ic:disabled { opacity: 0.35; cursor: default; }
      .ann-ic.armed { background: color-mix(in srgb, #ef4444 16%, transparent); color: #ef4444; }
      .ann-input { display: flex; gap: 6px; padding: 8px 10px; border-bottom: 1px solid var(--border, #e4e4e7); background: var(--bg-secondary, #f4f4f5); }
      .ann-input[hidden] { display: none; }
      .ann-input input { flex: 1; min-width: 0; height: 42px; padding: 0 12px; border-radius: 11px; border: 1px solid var(--border, #e4e4e7); background: var(--bg, #fff); color: var(--text, #18181b); font-size: 16px; font-family: inherit; outline: none; }
      .ann-input .ann-ok { height: 42px; padding: 0 14px; border-radius: 11px; background: var(--accent, #18181b); color: var(--accent-fg, #fff); font-weight: 700; font-size: 14px; }
      .ann-stage { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; background: #18181b; overflow: hidden; position: relative; }
      .ann-stage canvas { touch-action: none; display: block; box-shadow: 0 0 0 1px rgba(255,255,255,0.08); }
      .ann-bar { min-height: 44px; display: flex; align-items: center; gap: 8px; padding: 4px 12px; font-size: 12.5px; color: var(--text-muted, #71717a); border-bottom: 1px solid var(--border, #e4e4e7); }
      .ann-bar .ann-hint { flex: 1; line-height: 1.3; }
      .ann-bar .ann-hint b { color: var(--text, #18181b); }
      .ann-bar .ann-act { height: 36px; padding: 0 12px; border-radius: 10px; background: var(--bg-secondary, #f4f4f5); border: 1px solid var(--border, #e4e4e7) !important; font-size: 13px; font-weight: 600; color: var(--text, #18181b); white-space: nowrap; }
      .ann-bar .ann-act.danger { color: #dc2626; }
      .ann-tools { display: flex; gap: 2px; padding: 6px 6px 2px; }
      .ann-tool { flex: 1 1 0; min-width: 0; height: 52px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: var(--text-muted, #71717a); }
      .ann-tool span { font-size: 10px; letter-spacing: -0.1px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
      .ann-tool.on { background: var(--accent, #18181b); color: var(--accent-fg, #fff); }
      .ann-opts { display: flex; align-items: center; gap: 2px; padding: 2px 6px 8px; }
      .ann-sw { flex: 1 1 0; min-width: 0; height: 42px; display: flex; align-items: center; justify-content: center; }
      .ann-sw i { width: 26px; height: 26px; border-radius: 50%; display: block; box-shadow: 0 0 0 1px rgba(0,0,0,0.2) inset, 0 0 0 1.5px var(--border, #e4e4e7); }
      .ann-sw.on i { box-shadow: 0 0 0 2px var(--bg, #fff), 0 0 0 4px var(--accent, #18181b); }
      .ann-sep { width: 1px; height: 26px; background: var(--border, #e4e4e7); margin: 0 4px; flex: 0 0 auto; }
      .ann-wd { flex: 1 1 0; min-width: 0; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--text, #18181b); font-weight: 700; }
      .ann-wd.on { background: var(--bg-secondary, #f4f4f5); box-shadow: 0 0 0 1.5px var(--accent, #18181b) inset; }
      .ann-wd b { display: block; width: 22px; border-radius: 4px; background: currentColor; }
    `;
    document.head.appendChild(st);
  }

  let S = null; // phiên vẽ đang mở

  function openAnnotator(photo, onSave) {
    if (S) return;
    const src = photo && photo.dataUrl;
    if (!SAFE_URL.test(String(src || ""))) { toast(tr("ann.loadFail")); return; }
    injectStyle();
    const ov = document.createElement("div");
    ov.className = "ann-ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", tr("ann.title"));
    ov.innerHTML = `
      <div class="ann-top">
        <button class="ann-pill" data-act="cancel" type="button">${esc(tr("ann.cancel"))}</button>
        <div class="ann-top-mid">
          <button class="ann-ic" data-act="undo" type="button" title="${esc(tr("ann.undo"))}" aria-label="${esc(tr("ann.undo"))}">${svg("undo")}</button>
          <button class="ann-ic" data-act="redo" type="button" title="${esc(tr("ann.redo"))}" aria-label="${esc(tr("ann.redo"))}">${svg("redo")}</button>
          <button class="ann-ic" data-act="clear" type="button" title="${esc(tr("ann.clear"))}" aria-label="${esc(tr("ann.clear"))}">${svg("clear")}</button>
        </div>
        <button class="ann-save" data-act="save" type="button">${esc(tr("ann.save"))}</button>
      </div>
      <div class="ann-input" hidden>
        <input type="text" enterkeyhint="done" autocomplete="off" maxlength="200" />
        <button class="ann-ok" data-act="ok" type="button">${esc(tr("ann.ok"))}</button>
        <button class="ann-ic" data-act="closeInput" type="button" aria-label="${esc(tr("ann.closeInput"))}">${svg("close")}</button>
      </div>
      <div class="ann-stage"><canvas></canvas></div>
      <div class="ann-bar"></div>
      <div class="ann-tools">${TOOLS.map((k) => `<button class="ann-tool" data-tool="${k}" type="button" aria-label="${esc(tr("ann.tool." + k))}">${svg(k, 21)}<span>${esc(tr("ann.tool." + k))}</span></button>`).join("")}</div>
      <div class="ann-opts"></div>`;
    document.body.appendChild(ov);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    S = {
      ov, onSave, src, prevOverflow,
      img: null,
      canvas: ov.querySelector("canvas"),
      anns: sanitize(photo.annotations),
      undo: [], redo: [], dirty: false,
      tool: "arrow", color: COLOR_VALUES[0], w: 2, size: 2,
      sel: -1, geo: [], drawing: null, drag: null,
      input: null,               // { kind: "new", pos } | { kind: "edit", i }
      cancelArmedUntil: 0,
      raf: 0
    };
    S.ctx = S.canvas.getContext("2d");

    ov.addEventListener("click", onClick);
    S.canvas.addEventListener("pointerdown", onDown);
    S.canvas.addEventListener("pointermove", onMove);
    S.canvas.addEventListener("pointerup", onUp);
    S.canvas.addEventListener("pointercancel", onCancelPtr);
    const inp = ov.querySelector(".ann-input input");
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); commitInput(); }
      else if (e.key === "Escape") { e.preventDefault(); closeInput(); }
    });
    S.onResize = () => { layout(); };
    window.addEventListener("resize", S.onResize);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", S.onResize);
    S.onKey = (e) => {
      if (!S || (e.target && e.target.tagName === "INPUT")) return;
      if (e.key === "Escape") { e.preventDefault(); doCancel(); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && S.sel >= 0) { e.preventDefault(); deleteSel(); }
    };
    document.addEventListener("keydown", S.onKey);

    renderChrome();
    loadImage(src).then((img) => {
      if (!S) return;
      S.img = img;
      layout();
    }).catch(() => { close(); toast(tr("ann.loadFail")); });
  }

  function close() {
    if (!S) return;
    window.removeEventListener("resize", S.onResize);
    if (window.visualViewport) window.visualViewport.removeEventListener("resize", S.onResize);
    document.removeEventListener("keydown", S.onKey);
    document.body.style.overflow = S.prevOverflow;
    S.ov.remove();
    S = null;
  }

  function layout() {
    if (!S || !S.img) return;
    const stage = S.ov.querySelector(".ann-stage");
    const aw = Math.max(50, stage.clientWidth - 16), ah = Math.max(50, stage.clientHeight - 16);
    const iw = S.img.naturalWidth, ih = S.img.naturalHeight;
    const k = Math.min(aw / iw, ah / ih);
    const dw = Math.max(1, Math.floor(iw * k)), dh = Math.max(1, Math.floor(ih * k));
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    S.dpr = dpr;
    S.canvas.style.width = dw + "px";
    S.canvas.style.height = dh + "px";
    S.canvas.width = Math.round(dw * dpr);
    S.canvas.height = Math.round(dh * dpr);
    draw();
  }

  function draw() {
    if (!S || !S.img) return;
    const { ctx, canvas } = S;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(S.img, 0, 0, canvas.width, canvas.height);
    const list = S.drawing ? S.anns.concat([S.drawing]) : S.anns;
    S.geo = drawAll(ctx, canvas.width, canvas.height, list, S.sel);
  }
  function requestDraw() {
    if (!S || S.raf) return;
    S.raf = requestAnimationFrame(() => { if (S) { S.raf = 0; draw(); } });
  }

  function selectedHasText() { const a = S.sel >= 0 ? S.anns[S.sel] : null; return !!a && (a.type === "text" || a.type === "dim"); }

  function renderChrome() {
    if (!S) return;
    const ov = S.ov;
    ov.querySelectorAll("[data-tool]").forEach((b) => {
      b.classList.toggle("on", b.dataset.tool === S.tool);
      b.setAttribute("aria-pressed", b.dataset.tool === S.tool ? "true" : "false");
    });
    ov.querySelector('[data-act="undo"]').disabled = !S.undo.length;
    ov.querySelector('[data-act="redo"]').disabled = !S.redo.length;
    ov.querySelector('[data-act="clear"]').disabled = !S.anns.length;
    const bar = ov.querySelector(".ann-bar");
    if (S.sel >= 0) {
      bar.innerHTML = `<div class="ann-hint"></div>
        ${selectedHasText() ? `<button class="ann-act" data-act="edit" type="button">${esc(tr("ann.editText"))}</button>` : ""}
        <button class="ann-act danger" data-act="delete" type="button">${esc(tr("ann.delete"))}</button>
        <button class="ann-act" data-act="deselect" type="button">${esc(tr("ann.deselect"))}</button>`;
    } else {
      bar.innerHTML = `<div class="ann-hint"><b>${esc(tr("ann.tool." + S.tool))}</b> · ${esc(tr("ann.hint." + S.tool))}</div>`;
    }
    // Hàng tùy chọn: màu + (độ dày nét | cỡ chữ)
    const selA = S.sel >= 0 ? S.anns[S.sel] : null;
    const curColor = selA ? selA.color : S.color;
    const showSize = S.tool === "text" || (selA && selA.type === "text");
    const curW = selA ? selA.w : S.w;
    const curSize = selA && selA.type === "text" ? selA.size : S.size;
    const sw = COLORS.map(([c, name]) => `<button class="ann-sw ${c === curColor ? "on" : ""}" data-color="${c}" type="button" aria-label="${esc(tr("ann.color") + ": " + tr("ann.color." + name))}" title="${esc(tr("ann.color." + name))}"><i style="background:${c}"></i></button>`).join("");
    const lv = [1, 2, 3].map((n) => showSize
      ? `<button class="ann-wd ${n === curSize ? "on" : ""}" data-size="${n}" type="button" aria-label="${esc(tr("ann.s" + n))}" title="${esc(tr("ann.s" + n))}"><span style="font-size:${[12, 16, 21][n - 1]}px;">A</span></button>`
      : `<button class="ann-wd ${n === curW ? "on" : ""}" data-w="${n}" type="button" aria-label="${esc(tr("ann.w" + n))}" title="${esc(tr("ann.w" + n))}"><b style="height:${[2, 4, 7][n - 1]}px;"></b></button>`).join("");
    ov.querySelector(".ann-opts").innerHTML = sw + '<span class="ann-sep"></span>' + lv;
  }

  /* ---------- Lịch sử ---------- */
  function pushUndo() {
    S.undo.push(JSON.stringify(S.anns));
    if (S.undo.length > 100) S.undo.shift();
    S.redo = [];
    S.dirty = true;
  }
  function doUndo() {
    if (!S.undo.length) return;
    closeInput();
    S.redo.push(JSON.stringify(S.anns));
    S.anns = JSON.parse(S.undo.pop());
    S.sel = -1; S.dirty = true;
    renderChrome(); draw();
  }
  function doRedo() {
    if (!S.redo.length) return;
    closeInput();
    S.undo.push(JSON.stringify(S.anns));
    S.anns = JSON.parse(S.redo.pop());
    S.sel = -1; S.dirty = true;
    renderChrome(); draw();
  }
  function deleteSel() {
    if (S.sel < 0) return;
    pushUndo();
    S.anns.splice(S.sel, 1);
    S.sel = -1;
    closeInput();
    renderChrome(); draw();
  }

  /* ---------- Ô nhập chữ ---------- */
  function openInput(mode) {
    S.input = mode;
    const box = S.ov.querySelector(".ann-input");
    const inp = box.querySelector("input");
    box.hidden = false;
    let isDim = false;
    if (mode.kind === "edit") { const a = S.anns[mode.i]; inp.value = (a && a.text) || ""; isDim = !!a && a.type === "dim"; }
    else inp.value = "";
    inp.placeholder = tr(isDim ? "ann.dimPh" : "ann.textPh");
    inp.inputMode = isDim ? "decimal" : "text";
    layout();
    try { inp.focus({ preventScroll: true }); } catch { inp.focus(); }
  }
  function closeInput() {
    if (!S || !S.input) return;
    S.input = null;
    const box = S.ov.querySelector(".ann-input");
    const inp = box.querySelector("input");
    inp.blur();
    box.hidden = true;
    layout();
  }
  function commitInput() {
    if (!S || !S.input) return;
    const val = S.ov.querySelector(".ann-input input").value.replace(/[\r\n]+/g, " ").trim().slice(0, 200);
    const mode = S.input;
    if (mode.kind === "new") {
      if (val) {
        pushUndo();
        S.anns.push({ type: "text", color: S.color, w: S.w, size: S.size, pts: [mode.pos], text: val });
      }
    } else {
      const a = S.anns[mode.i];
      if (a && a.text !== val) {
        pushUndo();
        if (a.type === "text" && !val) { S.anns.splice(mode.i, 1); S.sel = -1; }
        else a.text = val;
      }
    }
    closeInput();
    renderChrome(); draw();
  }

  /* ---------- Nút bấm ---------- */
  function doCancel() {
    if (S.dirty && Date.now() > S.cancelArmedUntil) {
      S.cancelArmedUntil = Date.now() + 3500;
      toast(tr("ann.discardConfirm"));
      return;
    }
    close();
  }
  async function doSave() {
    if (S.input) commitInput();
    const anns = sanitize(S.anns);
    const cb = S.onSave, src = S.src;
    let url = null;
    if (anns.length) {
      try { url = await renderAnnotated(src, anns); }
      catch { url = null; }
      if (!url) { toast(tr("ann.saveFail")); return; }
    }
    close();
    try { if (typeof cb === "function") await cb({ annotations: anns, annotatedDataUrl: url }); }
    catch (e) { console.warn("annotator onSave failed", e); }
  }
  function onClick(e) {
    if (!S) return;
    const btn = e.target.closest("button");
    if (!btn || !S.ov.contains(btn)) return;
    if (btn.dataset.tool) {
      if (S.input) commitInput();
      S.tool = btn.dataset.tool;
      if (S.tool !== "move" && S.tool !== "text") S.sel = -1;
      renderChrome(); draw();
      return;
    }
    if (btn.dataset.color) {
      S.color = btn.dataset.color;
      if (S.sel >= 0 && S.anns[S.sel] && S.anns[S.sel].color !== S.color) { pushUndo(); S.anns[S.sel].color = S.color; }
      renderChrome(); draw();
      return;
    }
    if (btn.dataset.w) {
      S.w = Number(btn.dataset.w);
      const a = S.sel >= 0 ? S.anns[S.sel] : null;
      if (a && a.w !== S.w) { pushUndo(); a.w = S.w; if (a.type === "dim") a.size = S.w; }
      renderChrome(); draw();
      return;
    }
    if (btn.dataset.size) {
      S.size = Number(btn.dataset.size);
      const a = S.sel >= 0 ? S.anns[S.sel] : null;
      if (a && a.type === "text" && a.size !== S.size) { pushUndo(); a.size = S.size; }
      renderChrome(); draw();
      return;
    }
    switch (btn.dataset.act) {
      case "cancel": doCancel(); break;
      case "save": doSave(); break;
      case "undo": doUndo(); break;
      case "redo": doRedo(); break;
      case "clear":
        if (!S.anns.length) break;
        closeInput();
        pushUndo(); S.anns = []; S.sel = -1;
        renderChrome(); draw();
        toast(tr("ann.cleared"));
        break;
      case "ok": commitInput(); break;
      case "closeInput": closeInput(); renderChrome(); draw(); break;
      case "edit": if (S.sel >= 0) openInput({ kind: "edit", i: S.sel }); break;
      case "delete": deleteSel(); break;
      case "deselect": S.sel = -1; closeInput(); renderChrome(); draw(); break;
    }
  }

  /* ---------- Chạm & vẽ ---------- */
  function ptr(e) {
    const r = S.canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * S.canvas.width;
    const y = ((e.clientY - r.top) / r.height) * S.canvas.height;
    return { px: [x, y], n: [x / S.canvas.width, y / S.canvas.height] };
  }
  function hitTest(px, onlyText) {
    const tol = 14 * (S.dpr || 1);
    for (let i = S.anns.length - 1; i >= 0; i--) {
      const a = S.anns[i], g = S.geo[i];
      if (!g) continue;
      if (onlyText && a.type !== "text") continue;
      const W = S.canvas.width, H = S.canvas.height;
      const P = a.pts.map(([x, y]) => [x * W, y * H]);
      const t2 = tol + g.lw / 2;
      if (a.type === "text") { if (inBox(px, g.label, tol * 0.6)) return i; }
      else if (a.type === "dim") { if (segDist(px, P[0], P[1]) < t2 || inBox(px, g.label, tol * 0.5)) return i; }
      else if (a.type === "arrow") { if (segDist(px, P[0], P[1]) < t2) return i; }
      else if (a.type === "pen") {
        if (P.length === 1) { if (Math.hypot(px[0] - P[0][0], px[1] - P[0][1]) < t2) return i; }
        else for (let k = 1; k < P.length; k++) if (segDist(px, P[k - 1], P[k]) < t2) return i;
      } else if (a.type === "rect") {
        const b = g.box, c = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
        for (let k = 0; k < 4; k++) if (segDist(px, c[k], c[(k + 1) % 4]) < t2 * 1.4) return i;
      } else if (a.type === "ellipse") {
        const b = g.box, rx = Math.max(1, b.w / 2), ry = Math.max(1, b.h / 2);
        const dx = (px[0] - (b.x + rx)) / rx, dy = (px[1] - (b.y + ry)) / ry;
        if (Math.abs(Math.sqrt(dx * dx + dy * dy) - 1) * Math.min(rx, ry) < t2 * 1.4) return i;
      }
    }
    return -1;
  }
  function onDown(e) {
    if (!S || !S.img) return;
    e.preventDefault();
    if (e.button !== undefined && e.button > 0) return;
    try { S.canvas.setPointerCapture(e.pointerId); } catch {}
    if (S.input) commitInput();
    const { px, n } = ptr(e);
    if (S.tool === "move" || S.tool === "text") {
      const hit = hitTest(px, S.tool === "text");
      if (hit >= 0) {
        const wasSel = S.sel === hit;
        S.sel = hit;
        S.drag = { i: hit, start: n, startPx: px, orig: S.anns[hit].pts.map((p) => p.slice()), moved: false, wasSel, editOnTap: S.tool === "text" };
        renderChrome(); draw();
      } else if (S.tool === "text") {
        S.sel = -1;
        renderChrome(); draw();
        openInput({ kind: "new", pos: n });
      } else if (S.sel >= 0) { S.sel = -1; renderChrome(); draw(); }
      return;
    }
    S.sel = -1;
    S.drawing = { type: S.tool, color: S.color, w: S.w, pts: S.tool === "pen" ? [n] : [n, n.slice()] };
    if (S.tool === "dim") { S.drawing.text = ""; S.drawing.size = S.w; }
    S.downPx = px;
    renderChrome();
  }
  function onMove(e) {
    if (!S || !S.img || (!S.drag && !S.drawing)) return;
    e.preventDefault();
    const { px, n } = ptr(e);
    if (S.drag) {
      const d = S.drag;
      if (!d.moved && Math.hypot(px[0] - d.startPx[0], px[1] - d.startPx[1]) < 5 * (S.dpr || 1)) return;
      if (!d.moved) { pushUndo(); d.moved = true; }
      const dx = n[0] - d.start[0], dy = n[1] - d.start[1];
      S.anns[d.i].pts = d.orig.map(([x, y]) => [Math.min(1.5, Math.max(-0.5, x + dx)), Math.min(1.5, Math.max(-0.5, y + dy))]);
      requestDraw();
      return;
    }
    const dr = S.drawing;
    if (dr.type === "pen") {
      const last = dr.pts[dr.pts.length - 1];
      const dpx = Math.hypot((n[0] - last[0]) * S.canvas.width, (n[1] - last[1]) * S.canvas.height);
      if (dpx > 1.5 * (S.dpr || 1) && dr.pts.length < 2000) dr.pts.push(n);
    } else dr.pts[1] = n;
    requestDraw();
  }
  function onUp(e) {
    if (!S) return;
    if (S.drag) {
      const d = S.drag;
      S.drag = null;
      if (!d.moved) {
        const a = S.anns[d.i];
        if (a && (d.editOnTap || (d.wasSel && (a.type === "text" || a.type === "dim")))) openInput({ kind: "edit", i: d.i });
      }
      renderChrome(); draw();
      return;
    }
    if (!S.drawing) return;
    const dr = S.drawing;
    S.drawing = null;
    const { px } = ptr(e);
    const dist = Math.hypot(px[0] - S.downPx[0], px[1] - S.downPx[1]);
    const keep = dr.type === "pen" ? true : dist >= 8 * (S.dpr || 1);
    if (keep) {
      pushUndo();
      S.anns.push(dr);
      if (dr.type === "dim") { S.sel = S.anns.length - 1; openInput({ kind: "edit", i: S.sel }); }
    }
    renderChrome(); draw();
  }
  function onCancelPtr() {
    if (!S) return;
    S.drawing = null; S.drag = null;
    renderChrome(); draw();
  }

  window.labOpenAnnotator = openAnnotator;
  window.labSanitizeAnnotations = sanitize;
  window.labRenderAnnotated = renderAnnotated;
})();

/* Plumbiqo — Máy tính nhanh & Quy đổi đơn vị (phần 1).
   Nạp TRƯỚC script chính trong index.html. Chuỗi hiển thị nằm trong window.LAB_I18N, script chính gộp vào I18N.
   Các hàm giao diện (labCalc*) chỉ chạy sau khi app khởi động nên dùng được t(), state, showToast... của script chính.
   Không dùng eval(): biểu thức được phân tích bằng bộ đọc riêng bên dưới. */
(function () {
  const L = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(L.vi, {
    "calc.title": "Tính toán hiện trường",
    "calc.tab.quick": "Máy tính",
    "calc.tab.convert": "Quy đổi",
    "calc.tab.struct": "Kết cấu",
    "calc.tab.mep": "MEP",
    "calc.tab.infra": "Hạ tầng",
    "calc.tab.arch": "Kiến trúc",
    "qc.copy": "Sao chép",
    "qc.insert": "Chèn vào ghi chú",
    "qc.copied": "Đã sao chép {v}",
    "qc.error": "Biểu thức chưa đúng",
    "qc.history": "Vừa tính",
    "qc.historyEmpty": "Bấm = để lưu phép tính vào đây. Chạm vào một dòng để dùng lại.",
    "qc.back": "Xóa một ký tự",
    "qc.hint": "Mẹo: 200 + 10% = 220 (cộng thêm 10% của 200). 10% riêng lẻ = 0.1.",
    "qc.insertText": "Phép tính: {e} = {r}",
    "cv.kind": "Loại đại lượng",
    "cv.value": "Giá trị",
    "cv.from": "Đơn vị",
    "cv.length": "Chiều dài",
    "cv.area": "Diện tích",
    "cv.volume": "Thể tích",
    "cv.slope": "Độ dốc & góc",
    "cv.force": "Lực & khối lượng",
    "cv.pressure": "Áp lực & tải phân bố",
    "cv.power": "Công suất",
    "cv.len": "Chiều dài đoạn dốc L (m)",
    "cv.rise": "Chênh cao trên chiều dài L",
    "cv.slopeAs": "Nhập theo",
    "cv.u.pct": "% (phần trăm)",
    "cv.u.permil": "‰ (phần nghìn)",
    "cv.u.deg": "độ (°)",
    "cv.u.ratio": "tỉ lệ 1:n (nhập n)",
    "cv.u.sao": "sào Bắc Bộ (360 m²)",
    "cv.u.saoT": "sào Trung Bộ (500 m²)",
    "cv.u.cong": "công Nam Bộ (1 000 m²)",
    "cv.u.mau": "mẫu Bắc Bộ (3 600 m²)",
    "cv.u.litre": "lít",
    "cv.u.tf": "tấn lực (tf)",
    "cv.u.ton": "tấn (t, khối lượng)",
    "cv.u.hp": "mã lực HP (≈ 0,746 kW)",
    "cv.u.btu": "BTU/h",
    "cv.copyRow": "Chạm vào một dòng để sao chép",
    "cv.vertical": "Thẳng đứng (vô cùng dốc)",
    "cv.note": "Lực/khối lượng quy đổi theo g = 9,80665 m/s². 1 HP lấy theo mã lực Anh (745,7 W)."
  });
  Object.assign(L.en, {
    "calc.title": "Site calculators",
    "calc.tab.quick": "Calculator",
    "calc.tab.convert": "Convert",
    "calc.tab.struct": "Structure",
    "calc.tab.mep": "MEP",
    "calc.tab.infra": "Civil",
    "calc.tab.arch": "Architecture",
    "qc.copy": "Copy",
    "qc.insert": "Insert into note",
    "qc.copied": "Copied {v}",
    "qc.error": "Check the expression",
    "qc.history": "Recent",
    "qc.historyEmpty": "Press = to keep a calculation here. Tap a line to reuse it.",
    "qc.back": "Delete one character",
    "qc.hint": "Tip: 200 + 10% = 220 (adds 10% of 200). 10% on its own = 0.1.",
    "qc.insertText": "Calculation: {e} = {r}",
    "cv.kind": "Quantity",
    "cv.value": "Value",
    "cv.from": "Unit",
    "cv.length": "Length",
    "cv.area": "Area",
    "cv.volume": "Volume",
    "cv.slope": "Slope & angle",
    "cv.force": "Force & mass",
    "cv.pressure": "Pressure & distributed load",
    "cv.power": "Power",
    "cv.len": "Run length L (m)",
    "cv.rise": "Rise over length L",
    "cv.slopeAs": "Enter as",
    "cv.u.pct": "% (percent)",
    "cv.u.permil": "‰ (per mille)",
    "cv.u.deg": "degrees (°)",
    "cv.u.ratio": "ratio 1:n (enter n)",
    "cv.u.sao": "sào, northern VN (360 m²)",
    "cv.u.saoT": "sào, central VN (500 m²)",
    "cv.u.cong": "công, southern VN (1,000 m²)",
    "cv.u.mau": "mẫu, northern VN (3,600 m²)",
    "cv.u.litre": "litre",
    "cv.u.tf": "tonne-force (tf)",
    "cv.u.ton": "tonne (t, mass)",
    "cv.u.hp": "horsepower HP (≈ 0.746 kW)",
    "cv.u.btu": "BTU/h",
    "cv.copyRow": "Tap a line to copy it",
    "cv.vertical": "Vertical",
    "cv.note": "Force/mass use g = 9.80665 m/s². 1 HP = imperial horsepower (745.7 W)."
  });

  /* ---------- Định dạng số: dấu chấm thập phân (khớp ô nhập số và bản vẽ), nhóm nghìn bằng khoảng trắng hẹp ---------- */
  function fmt(x, maxDec) {
    if (!Number.isFinite(x)) return "—";
    const d = maxDec === undefined ? 6 : maxDec;
    let v = Number(x.toPrecision(12));
    if (Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-6 && v !== 0)) return v.toExponential(4).replace("e", "×10^");
    let s = v.toFixed(d);
    if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
    if (s === "-0") s = "0";
    const neg = s.startsWith("-");
    if (neg) s = s.slice(1);
    const [ip, fp] = s.split(".");
    const grouped = ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
    return (neg ? "−" : "") + grouped + (fp ? "." + fp : "");
  }

  /* ---------- Bộ đọc biểu thức: + − × ÷, ngoặc, %, số thập phân, dấu âm, nhân ngầm "2(3)" ---------- */
  function tokenize(src) {
    const s = String(src).replace(/[×xX*]/g, "*").replace(/[÷:/]/g, "/").replace(/[−–]/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const lit = s.slice(i, j);
        if ((lit.match(/\./g) || []).length > 1 || lit === ".") throw new Error("num");
        out.push({ k: "n", v: parseFloat(lit) });
        i = j;
      } else if ("+-*/()%".includes(c)) { out.push({ k: c }); i++; }
      else throw new Error("char");
    }
    // nhân ngầm: số hoặc ")" hoặc "%" đứng trước "(" hoặc số
    const res = [];
    out.forEach((tk, idx) => {
      const prev = res[res.length - 1];
      if (idx && prev && (prev.k === "n" || prev.k === ")" || prev.k === "%") && (tk.k === "(" || tk.k === "n")) res.push({ k: "*" });
      res.push(tk);
    });
    return res;
  }
  function evaluate(src) {
    const tks = tokenize(src);
    if (!tks.length) return null;
    let p = 0;
    const peek = () => tks[p];
    const eat = (k) => { if (tks[p] && tks[p].k === k) { p++; return true; } return false; };
    // Mỗi giá trị trả về { v, pct }: pct = true khi là "x%" đứng riêng → khi cộng/trừ hiểu là % của vế trái.
    function primary() {
      const tk = peek();
      if (!tk) throw new Error("end");
      if (tk.k === "n") { p++; return { v: tk.v, pct: false }; }
      if (tk.k === "(") { p++; const r = expr(); if (!eat(")")) throw new Error("paren"); return { v: r.v, pct: false }; }
      if (tk.k === "-") { p++; const r = unary(); return { v: -r.v, pct: r.pct }; }
      if (tk.k === "+") { p++; return unary(); }
      throw new Error("tok");
    }
    function unary() {
      let r = primary();
      while (peek() && peek().k === "%") { p++; r = { v: r.v / 100, pct: true }; }
      return r;
    }
    function term() {
      let left = unary();
      while (peek() && (peek().k === "*" || peek().k === "/")) {
        const op = tks[p++].k;
        const right = unary();
        if (op === "*") left = { v: left.v * right.v, pct: false };
        else { if (right.v === 0) throw new Error("div0"); left = { v: left.v / right.v, pct: false }; }
      }
      return left;
    }
    function expr() {
      let left = term();
      while (peek() && (peek().k === "+" || peek().k === "-")) {
        const op = tks[p++].k;
        const right = term();
        const rv = right.pct ? left.v * right.v : right.v;
        left = { v: op === "+" ? left.v + rv : left.v - rv, pct: false };
      }
      return left;
    }
    const r = expr();
    if (p !== tks.length) throw new Error("trail");
    if (!Number.isFinite(r.v)) throw new Error("inf");
    return Number(r.v.toPrecision(12));
  }

  /* ---------- Quy đổi đơn vị: hệ số về đơn vị gốc ---------- */
  const G = 9.80665;
  const CONVERT = {
    length: { base: "m", units: [["mm", 0.001], ["cm", 0.01], ["m", 1], ["km", 1000], ["inch", 0.0254], ["ft", 0.3048], ["yd", 0.9144]] },
    area: { base: "m²", units: [["mm²", 1e-6], ["cm²", 1e-4], ["m²", 1], ["ha", 1e4], ["km²", 1e6], ["in²", 0.00064516], ["ft²", 0.09290304], ["acre", 4046.8564224], ["@cv.u.sao", 360], ["@cv.u.saoT", 500], ["@cv.u.cong", 1000], ["@cv.u.mau", 3600]] },
    volume: { base: "m³", units: [["cm³", 1e-6], ["@cv.u.litre", 0.001], ["m³", 1], ["in³", 1.6387064e-5], ["ft³", 0.028316846592], ["yd³", 0.764554857984], ["gal (US)", 0.003785411784]] },
    force: { base: "kN", units: [["N", 0.001], ["daN", 0.01], ["kN", 1], ["kgf", G / 1000], ["@cv.u.tf", G], ["@cv.u.ton", G], ["lbf", 0.00444822162]] },
    pressure: { base: "kPa", units: [["Pa (N/m²)", 0.001], ["kPa (kN/m²)", 1], ["MPa (N/mm²)", 1000], ["daN/m²", 0.01], ["kgf/m²", G / 1000], ["kgf/cm²", G * 10], ["T/m² (tf/m²)", G], ["bar", 100], ["atm", 101.325], ["psi", 6.894757293]] },
    power: { base: "kW", units: [["W", 0.001], ["kW", 1], ["@cv.u.hp", 0.745699872], ["@cv.u.btu", 0.00029307107], ["kcal/h", 0.001163]] }
  };
  const CV_KINDS = ["length", "area", "volume", "slope", "force", "pressure", "power"];
  const unitLabel = (u) => (u.startsWith("@") ? t(u.slice(1)) : u);

  /* ---------- Trạng thái giao diện ---------- */
  let qcExpr = "";
  let qcHistory = [];
  let cvKind = "length";
  let cvFrom = { length: "m", area: "m²", volume: "m³", force: "kN", pressure: "kPa (kN/m²)", power: "kW" };
  let cvValue = "1";
  let slopeAs = "pct", slopeVal = "2", slopeLen = "10";

  const KEYS = [
    ["C", "(", ")", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "−"],
    ["1", "2", "3", "+"],
    ["%", "0", ".", "="]
  ];

  function qcPreview() {
    if (!qcExpr) return { ok: true, text: "0" };
    try {
      // Cho phép xem trước khi còn thiếu ngoặc đóng
      const open = (qcExpr.match(/\(/g) || []).length - (qcExpr.match(/\)/g) || []).length;
      const e = qcExpr.replace(/[+\-−×÷*/(]+$/, "") + ")".repeat(Math.max(0, open));
      const v = evaluate(e);
      return v === null ? { ok: true, text: "0" } : { ok: true, text: fmt(v, 8), value: v };
    } catch { return { ok: false, text: "…" }; }
  }
  function qcRender() {
    const ex = document.getElementById("qcExpr");
    const re = document.getElementById("qcResult");
    if (!ex || !re) return;
    ex.textContent = qcExpr || " ";
    const pv = qcPreview();
    re.textContent = pv.text;
    re.classList.toggle("muted", !pv.ok);
    const hist = document.getElementById("qcHistory");
    hist.innerHTML = qcHistory.length
      ? qcHistory.map((h, i) => `<button class="qc-hrow" data-h="${i}"><span>${escapeHtml(h.e)}</span><strong>= ${escapeHtml(h.r)}</strong></button>`).join("")
      : `<div class="card-meta" style="margin:0;">${escapeHtml(t("qc.historyEmpty"))}</div>`;
    hist.querySelectorAll("[data-h]").forEach((b) => { b.onclick = () => { qcExpr = qcHistory[Number(b.dataset.h)].raw; qcJustEvaluated = true; qcRender(); }; });
  }
  let qcJustEvaluated = false;
  function qcPress(k) {
    const ops = "+−×÷";
    // Vừa bấm "=": gõ số mới thì bắt đầu phép tính mới; gõ phép toán thì tính tiếp trên kết quả.
    if (qcJustEvaluated && /^[0-9.(]$/.test(k)) qcExpr = "";
    qcJustEvaluated = false;
    if (k === "C") qcExpr = "";
    else if (k === "⌫") qcExpr = qcExpr.slice(0, -1);
    else if (k === "=") {
      try {
        const v = evaluate(qcExpr);
        if (v === null) return;
        const r = fmt(v, 8);
        qcHistory.unshift({ e: qcExpr, r, raw: String(v) });
        qcHistory = qcHistory.slice(0, 6);
        qcExpr = String(v);
        qcJustEvaluated = true;
      } catch { showToast(t("qc.error")); }
    } else if (ops.includes(k)) {
      if (!qcExpr && k !== "−") return;
      if (ops.includes(qcExpr.slice(-1))) qcExpr = qcExpr.slice(0, -1);
      qcExpr += k;
    } else if (k === ".") {
      const lastNum = (qcExpr.match(/[0-9.]*$/) || [""])[0];
      if (lastNum.includes(".")) return;
      qcExpr += lastNum ? "." : "0.";
    } else qcExpr += k;
    if (qcExpr.length > 80) qcExpr = qcExpr.slice(0, 80);
    qcRender();
  }
  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); showToast(t("qc.copied", { v: s })); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = s; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); showToast(t("qc.copied", { v: s })); } catch {}
      ta.remove();
    }
  }
  window.labCopyText = copyText;
  window.labFmt = fmt;
  window.labEvaluate = evaluate;

  /* ---------- Quy đổi ---------- */
  function slopeFrom(as, v) {
    // trả về tan(góc)
    if (as === "pct") return v / 100;
    if (as === "permil") return v / 1000;
    if (as === "deg") return v >= 90 ? Infinity : Math.tan((v * Math.PI) / 180);
    if (as === "ratio") return v === 0 ? Infinity : 1 / v;
    return NaN;
  }
  function cvRender() {
    const box = document.getElementById("cvBox");
    if (!box) return;
    const kinds = CV_KINDS.map((k) => `<button class="chip ${k === cvKind ? "active" : ""}" data-cv="${k}">${escapeHtml(t("cv." + k))}</button>`).join("");
    let body = "";
    if (cvKind === "slope") {
      const opts = ["pct", "permil", "deg", "ratio"].map((u) => `<option value="${u}" ${u === slopeAs ? "selected" : ""}>${escapeHtml(t("cv.u." + u))}</option>`).join("");
      body = `
        <div class="grid-2">
          <div class="field"><label for="cvSlopeVal">${escapeHtml(t("cv.value"))}</label><input class="input" id="cvSlopeVal" type="text" inputmode="decimal" autocomplete="off" value="${escapeHtml(slopeVal)}" /></div>
          <div class="field"><label for="cvSlopeAs">${escapeHtml(t("cv.slopeAs"))}</label><select id="cvSlopeAs">${opts}</select></div>
        </div>
        <div class="field"><label for="cvSlopeLen">${escapeHtml(t("cv.len"))}</label><input class="input" id="cvSlopeLen" type="text" inputmode="decimal" autocomplete="off" value="${escapeHtml(slopeLen)}" /></div>
        <div id="cvOut"></div>`;
    } else {
      const g = CONVERT[cvKind];
      const opts = g.units.map(([u]) => `<option value="${escapeHtml(u)}" ${u === cvFrom[cvKind] ? "selected" : ""}>${escapeHtml(unitLabel(u))}</option>`).join("");
      body = `
        <div class="grid-2">
          <div class="field"><label for="cvValue">${escapeHtml(t("cv.value"))}</label><input class="input" id="cvValue" type="text" inputmode="decimal" autocomplete="off" value="${escapeHtml(cvValue)}" /></div>
          <div class="field"><label for="cvFrom">${escapeHtml(t("cv.from"))}</label><select id="cvFrom">${opts}</select></div>
        </div>
        <div id="cvOut"></div>`;
    }
    box.innerHTML = `<div class="chip-row" style="margin-bottom:8px;">${kinds}</div>${body}
      <div class="disclaimer">${escapeHtml(t("cv.copyRow"))}${cvKind === "force" || cvKind === "power" ? " " + escapeHtml(t("cv.note")) : ""}</div>`;
    box.querySelectorAll("[data-cv]").forEach((b) => { b.onclick = () => { cvKind = b.dataset.cv; cvRender(); }; });
    if (cvKind === "slope") {
      document.getElementById("cvSlopeVal").oninput = (e) => { slopeVal = e.target.value; cvOut(); };
      document.getElementById("cvSlopeAs").onchange = (e) => { slopeAs = e.target.value; cvOut(); };
      document.getElementById("cvSlopeLen").oninput = (e) => { slopeLen = e.target.value; cvOut(); };
    } else {
      document.getElementById("cvValue").oninput = (e) => { cvValue = e.target.value; cvOut(); };
      document.getElementById("cvFrom").onchange = (e) => { cvFrom[cvKind] = e.target.value; cvOut(); };
    }
    cvOut();
  }
  function cvOut() {
    const out = document.getElementById("cvOut");
    if (!out) return;
    let rows = [];
    if (cvKind === "slope") {
      const v = Number(slopeVal), L0 = Number(slopeLen);
      const tg = slopeFrom(slopeAs, v);
      if (!Number.isFinite(v) || v < 0 || Number.isNaN(tg)) { out.innerHTML = ""; return; }
      if (!Number.isFinite(tg)) rows = [[t("cv.u.deg"), "90°"], ["", t("cv.vertical")]];
      else {
        const deg = (Math.atan(tg) * 180) / Math.PI;
        rows = [
          [t("cv.u.pct"), fmt(tg * 100, 3) + " %"],
          [t("cv.u.permil"), fmt(tg * 1000, 2) + " ‰"],
          [t("cv.u.deg"), fmt(deg, 3) + "°"],
          ["1 : n", tg > 0 ? "1 : " + fmt(1 / tg, 2) : "—"]
        ];
        if (Number.isFinite(L0) && L0 > 0) rows.push([t("cv.rise") + ` (L = ${fmt(L0, 3)} m)`, fmt(tg * L0, 4) + " m  (" + fmt(tg * L0 * 1000, 0) + " mm)"]);
      }
    } else {
      const g = CONVERT[cvKind];
      const v = Number(cvValue);
      const f = (g.units.find(([u]) => u === cvFrom[cvKind]) || g.units[0])[1];
      if (!Number.isFinite(v)) { out.innerHTML = ""; return; }
      const base = v * f;
      rows = g.units.filter(([u]) => u !== cvFrom[cvKind]).map(([u, k]) => [unitLabel(u), fmt(base / k, 6)]);
    }
    out.innerHTML = `<div class="res-table">${rows.map(([a, b]) => `<button class="res-row" data-copy="${escapeHtml(b)}"><span>${escapeHtml(a)}</span><strong>${escapeHtml(b)}</strong></button>`).join("")}</div>`;
    out.querySelectorAll("[data-copy]").forEach((b) => { b.onclick = () => copyText(b.dataset.copy.replace(/\u202f/g, "")); });
  }

  /* ---------- Thẻ (tab) trong màn Tính toán ---------- */
  const TABS = ["quick", "convert", "struct", "mep", "infra", "arch"];
  let activeTab = "quick";
  function tabsRender() {
    const row = document.getElementById("calcTabs");
    if (!row) return;
    row.innerHTML = TABS.map((k) => `<button class="chip ${k === activeTab ? "active" : ""}" data-tab="${k}">${escapeHtml(t("calc.tab." + k))}</button>`).join("");
    row.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { activeTab = b.dataset.tab; tabsRender(); }; });
    TABS.forEach((k) => { const pane = document.getElementById("calcPane-" + k); if (pane) pane.hidden = k !== activeTab; });
    const sheet = document.querySelector("#calcModal .sheet");
    if (sheet) sheet.scrollTop = 0;
  }

  function buildKeypad() {
    const pad = document.getElementById("qcKeys");
    if (!pad || pad.dataset.built) return;
    pad.dataset.built = "1";
    pad.innerHTML = KEYS.flat().map((k) => {
      const cls = k === "=" ? "qc-key eq" : "+−×÷".includes(k) ? "qc-key op" : ["C", "(", ")", "%"].includes(k) ? "qc-key fn" : "qc-key";
      return `<button class="${cls}" data-k="${k}" type="button">${k}</button>`;
    }).join("");
    pad.querySelectorAll("[data-k]").forEach((b) => { b.onclick = () => qcPress(b.dataset.k); });
    document.getElementById("qcBack").onclick = () => qcPress("⌫");
    document.getElementById("qcCopy").onclick = () => {
      const pv = qcPreview();
      if (pv.value !== undefined) copyText(String(pv.value));
    };
    document.getElementById("qcInsert").onclick = () => {
      const pv = qcPreview();
      if (!qcExpr || pv.value === undefined) { showToast(t("qc.error")); return; }
      // Vừa bấm "=": dùng lại phép tính gốc thay vì chỉ con số kết quả.
      const h = qcHistory[0] && qcHistory[0].raw === qcExpr ? qcHistory[0] : null;
      const line = t("qc.insertText", { e: h ? h.e : qcExpr, r: (h ? h.r : fmt(pv.value, 8)).replace(/\u202f/g, " ") });
      window.labInsertIntoNewNote(line);
    };
    // Bàn phím thật (bản web trên máy tính)
    document.addEventListener("keydown", (e) => {
      if (!isOpen("calcModal") || activeTab !== "quick") return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const map = { "*": "×", "/": "÷", "-": "−", "+": "+", Enter: "=", "=": "=", Backspace: "⌫", Escape: "C", ",": "." };
      const k = map[e.key] || (/^[0-9.()%]$/.test(e.key) ? e.key : null);
      if (k) { e.preventDefault(); qcPress(k); }
    });
  }

  /* Gọi từ script chính */
  window.labCalcInit = function () { buildKeypad(); tabsRender(); qcRender(); cvRender(); };
  window.labCalcRefresh = function () { tabsRender(); qcRender(); cvRender(); if (window.labToolsRender) window.labToolsRender(); };
})();

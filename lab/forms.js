/* Plumbiqo — Mẫu ghi chép công trường (phần 5): Nhật ký công trường, Biên bản nghiệm thu, Danh sách lỗi (punch list).
   Nạp trước script chính. Dữ liệu biểu mẫu lưu trong note.form (chuỗi), lỗi trong note.punch.
   Hàm chạy sau khi app khởi động nên dùng được t(), escapeHtml(), curLang() của script chính. */
(function () {
  const L = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(L.vi, {
    "ctx.diary": "Nhật ký công trường",
    "ctx.acceptance": "Nghiệm thu",
    "ctx.punch": "Danh sách lỗi",
    "tpl.label": "Mẫu ghi chép",
    "tpl.free": "Ghi chú tự do",
    "tpl.diary": "Nhật ký công trường",
    "tpl.acceptance": "Biên bản nghiệm thu",
    "tpl.punch": "Danh sách lỗi",
    "tpl.formTitle": "Nội dung biên bản",
    "tpl.formHint": "Sửa trực tiếp, app tự lưu. Xuất PDF sẽ có logo và ô ký.",
    "tpl.needWork": "Hãy ghi công việc thực hiện trong ngày.",
    "tpl.needObject": "Hãy ghi đối tượng nghiệm thu.",
    "tpl.needPunch": "Hãy ghi khu vực hoặc ít nhất một lỗi.",
    "tpl.saved": "Đã lưu {name}.",
    "tpl.rawLabel": "Ghi chú thêm (không bắt buộc)",
    "d.date": "Ngày",
    "d.weatherAM": "Thời tiết buổi sáng",
    "d.weatherPM": "Thời tiết buổi chiều",
    "d.manpower": "Nhân lực trên công trường",
    "d.manpowerPh": "VD: thợ nề 8, phụ hồ 6, thợ sắt 4, thợ điện 2",
    "d.equipment": "Máy móc, thiết bị",
    "d.equipmentPh": "VD: cẩu tháp 1, máy trộn 2, máy đầm dùi 3",
    "d.work": "Công việc thực hiện trong ngày",
    "d.workPh": "Mỗi dòng một việc. VD: Đổ bê tông sàn tầng 3 trục 1–4, 42 m³",
    "d.materials": "Vật tư về công trường / nghiệm thu vật liệu",
    "d.issues": "Sự cố, vướng mắc",
    "d.safety": "An toàn lao động & vệ sinh môi trường",
    "d.instructions": "Ý kiến của giám sát / chỉ đạo",
    "d.plan": "Kế hoạch ngày mai",
    "d.recorder": "Người ghi",
    "w.sunny": "Nắng", "w.cloudy": "Râm mát", "w.lightRain": "Mưa nhỏ", "w.heavyRain": "Mưa to", "w.wind": "Gió lớn", "w.stop": "Nghỉ thi công",
    "a.object": "Đối tượng nghiệm thu",
    "a.objectPh": "VD: Cốt thép dầm, sàn tầng 3 trục A–D",
    "a.location": "Vị trí / hạng mục",
    "a.time": "Thời gian nghiệm thu",
    "a.participants": "Thành phần trực tiếp nghiệm thu",
    "a.participantsPh": "Mỗi dòng một người: Đơn vị – Họ tên – Chức vụ",
    "a.basis": "Căn cứ nghiệm thu",
    "a.basisDef": "Hồ sơ thiết kế được duyệt và thay đổi thiết kế (nếu có); tiêu chuẩn, chỉ dẫn kỹ thuật áp dụng; kết quả thí nghiệm, nghiệm thu vật liệu; nhật ký thi công.",
    "a.quality": "Đánh giá chất lượng, khối lượng",
    "a.result": "Kết luận",
    "a.r.ok": "Đồng ý nghiệm thu, cho phép triển khai công việc tiếp theo",
    "a.r.fix": "Đồng ý nghiệm thu, có yêu cầu sửa chữa, bổ sung",
    "a.r.no": "Không đồng ý nghiệm thu",
    "a.requests": "Yêu cầu sửa chữa, bổ sung / ý kiến khác",
    "p.area": "Khu vực / tầng kiểm tra",
    "p.areaPh": "VD: Căn hộ 12.05, tầng 12",
    "p.defaultCat": "Hạng mục mặc định",
    "p.items": "Các lỗi (mỗi dòng một lỗi)",
    "p.itemsPh": "VD: Bong tróc sơn tường phòng ngủ 1\nỔ cắm bếp chưa có điện",
    "pc.struct": "Kết cấu", "pc.arch": "Kiến trúc & hoàn thiện", "pc.elec": "Điện", "pc.plumb": "Cấp thoát nước", "pc.fire": "PCCC", "pc.hvac": "Điều hòa & thông gió", "pc.ext": "Ngoài nhà & hạ tầng", "pc.other": "Khác",
    "pu.title": "Danh sách lỗi (punch list)",
    "pu.count": "Mở {o} · Đã sửa {f} · Đã nghiệm thu {v}",
    "pu.empty": "Chưa có lỗi nào. Thêm lỗi phát hiện khi kiểm tra để theo dõi đến khi sửa xong.",
    "pu.add": "Thêm lỗi",
    "pu.addTitle": "Thêm lỗi mới",
    "pu.cat": "Hạng mục",
    "pu.desc": "Mô tả lỗi",
    "pu.descPh": "VD: Nứt chân tường WC tầng 2",
    "pu.loc": "Vị trí",
    "pu.locPh": "VD: Trục C3, tầng 2",
    "pu.owner": "Người / đơn vị sửa",
    "pu.ownerPh": "VD: Đội hoàn thiện A",
    "pu.st.open": "Mở", "pu.st.fixed": "Đã sửa", "pu.st.verified": "Đã nghiệm thu",
    "pu.tapStatus": "Chạm vào trạng thái để chuyển Mở → Đã sửa → Đã nghiệm thu.",
    "pu.all": "Tất cả",
    "pu.del": "Xóa lỗi",
    "pu.delConfirm": "Chạm lần nữa để xóa",
    "pu.needDesc": "Hãy nhập mô tả lỗi.",
    "pu.listOpen": "{n} lỗi mở",
    "r.diary": "NHẬT KÝ THI CÔNG XÂY DỰNG",
    "r.acceptance": "BIÊN BẢN NGHIỆM THU CÔNG VIỆC XÂY DỰNG",
    "r.punch": "DANH SÁCH LỖI CẦN KHẮC PHỤC",
    "r.sign": "Ký, ghi rõ họ tên",
    "r.recorder": "Người ghi nhật ký",
    "r.chief": "Chỉ huy trưởng công trường",
    "r.supervisor": "Tư vấn giám sát",
    "r.owner": "Đại diện chủ đầu tư",
    "r.contractor": "Đại diện nhà thầu thi công",
    "r.no": "STT",
    "r.status": "Trạng thái"
  });
  Object.assign(L.en, {
    "ctx.diary": "Site diary",
    "ctx.acceptance": "Inspection & acceptance",
    "ctx.punch": "Punch list",
    "tpl.label": "Template",
    "tpl.free": "Free note",
    "tpl.diary": "Site diary",
    "tpl.acceptance": "Acceptance record",
    "tpl.punch": "Punch list",
    "tpl.formTitle": "Record details",
    "tpl.formHint": "Edit in place; changes save automatically. PDF export includes your logo and signature boxes.",
    "tpl.needWork": "Add the work done today.",
    "tpl.needObject": "Add what is being inspected.",
    "tpl.needPunch": "Add an area or at least one defect.",
    "tpl.saved": "Saved {name}.",
    "tpl.rawLabel": "Extra notes (optional)",
    "d.date": "Date",
    "d.weatherAM": "Weather (morning)",
    "d.weatherPM": "Weather (afternoon)",
    "d.manpower": "Labour on site",
    "d.manpowerPh": "e.g. masons 8, labourers 6, steel fixers 4, electricians 2",
    "d.equipment": "Plant & equipment",
    "d.equipmentPh": "e.g. tower crane 1, mixers 2, poker vibrators 3",
    "d.work": "Work carried out today",
    "d.workPh": "One item per line. e.g. Poured level-3 slab grid 1–4, 42 m³",
    "d.materials": "Materials delivered / material inspections",
    "d.issues": "Incidents & issues",
    "d.safety": "Health, safety & environment",
    "d.instructions": "Supervisor's comments / instructions",
    "d.plan": "Plan for tomorrow",
    "d.recorder": "Recorded by",
    "w.sunny": "Sunny", "w.cloudy": "Overcast", "w.lightRain": "Light rain", "w.heavyRain": "Heavy rain", "w.wind": "Strong wind", "w.stop": "Work stopped",
    "a.object": "Work inspected",
    "a.objectPh": "e.g. Beam and slab reinforcement, level 3, grid A–D",
    "a.location": "Location / element",
    "a.time": "Inspection time",
    "a.participants": "Inspection attendees",
    "a.participantsPh": "One per line: Organisation – Name – Position",
    "a.basis": "Basis of inspection",
    "a.basisDef": "Approved design and any design changes; applicable standards and specifications; test results and material approvals; site diary.",
    "a.quality": "Quality & quantity assessment",
    "a.result": "Conclusion",
    "a.r.ok": "Accepted; the next activity may proceed",
    "a.r.fix": "Accepted subject to listed repairs/additions",
    "a.r.no": "Not accepted",
    "a.requests": "Repairs, additions / other comments",
    "p.area": "Area / level inspected",
    "p.areaPh": "e.g. Apartment 12.05, level 12",
    "p.defaultCat": "Default category",
    "p.items": "Defects (one per line)",
    "p.itemsPh": "e.g. Peeling paint, bedroom 1 wall\nKitchen socket not live",
    "pc.struct": "Structure", "pc.arch": "Architecture & finishes", "pc.elec": "Electrical", "pc.plumb": "Plumbing & drainage", "pc.fire": "Fire safety", "pc.hvac": "HVAC", "pc.ext": "External works", "pc.other": "Other",
    "pu.title": "Punch list",
    "pu.count": "Open {o} · Fixed {f} · Verified {v}",
    "pu.empty": "No defects yet. Add defects found during inspection and track them until they're fixed.",
    "pu.add": "Add defect",
    "pu.addTitle": "New defect",
    "pu.cat": "Category",
    "pu.desc": "Description",
    "pu.descPh": "e.g. Crack at base of level-2 WC wall",
    "pu.loc": "Location",
    "pu.locPh": "e.g. Grid C3, level 2",
    "pu.owner": "Assigned to",
    "pu.ownerPh": "e.g. Finishing crew A",
    "pu.st.open": "Open", "pu.st.fixed": "Fixed", "pu.st.verified": "Verified",
    "pu.tapStatus": "Tap a status to move it Open → Fixed → Verified.",
    "pu.all": "All",
    "pu.del": "Delete defect",
    "pu.delConfirm": "Tap again to delete",
    "pu.needDesc": "Add a description.",
    "pu.listOpen": "{n} open defects",
    "r.diary": "CONSTRUCTION SITE DIARY",
    "r.acceptance": "CONSTRUCTION WORK ACCEPTANCE RECORD",
    "r.punch": "PUNCH LIST",
    "r.sign": "Signature and full name",
    "r.recorder": "Recorded by",
    "r.chief": "Site manager",
    "r.supervisor": "Supervision consultant",
    "r.owner": "Owner's representative",
    "r.contractor": "Contractor's representative",
    "r.no": "No.",
    "r.status": "Status"
  });

  const WEATHER = ["sunny", "cloudy", "lightRain", "heavyRain", "wind", "stop"];
  const PUNCH_CATS = ["struct", "arch", "elec", "plumb", "fire", "hvac", "ext", "other"];
  const STATUSES = ["open", "fixed", "verified"];
  const today = () => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const nowLocal = () => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${today()}T${p(d.getHours())}:${p(d.getMinutes())}`; };

  // type: text | area | date | datetime | sel
  const TEMPLATES = {
    diary: {
      ctx: "Nhật ký công trường", disc: null,
      fields: [
        { k: "date", type: "date", l: "d.date", def: today, half: true },
        { k: "recorder", type: "text", l: "d.recorder", half: true },
        { k: "weatherAM", type: "sel", l: "d.weatherAM", opts: WEATHER.map((w) => [w, "w." + w]), def: () => "sunny", half: true },
        { k: "weatherPM", type: "sel", l: "d.weatherPM", opts: WEATHER.map((w) => [w, "w." + w]), def: () => "sunny", half: true },
        { k: "work", type: "area", l: "d.work", ph: "d.workPh" },
        { k: "manpower", type: "area", l: "d.manpower", ph: "d.manpowerPh", small: true },
        { k: "equipment", type: "area", l: "d.equipment", ph: "d.equipmentPh", small: true },
        { k: "materials", type: "area", l: "d.materials", small: true },
        { k: "issues", type: "area", l: "d.issues", small: true },
        { k: "safety", type: "area", l: "d.safety", small: true },
        { k: "instructions", type: "area", l: "d.instructions", small: true },
        { k: "plan", type: "area", l: "d.plan", small: true }
      ]
    },
    acceptance: {
      ctx: "Nghiệm thu", disc: null,
      fields: [
        { k: "object", type: "text", l: "a.object", ph: "a.objectPh" },
        { k: "location", type: "text", l: "a.location", half: true },
        { k: "time", type: "datetime", l: "a.time", def: nowLocal, half: true },
        { k: "participants", type: "area", l: "a.participants", ph: "a.participantsPh", small: true },
        { k: "basis", type: "area", l: "a.basis", def: () => t("a.basisDef"), small: true },
        { k: "quality", type: "area", l: "a.quality", small: true },
        { k: "result", type: "sel", l: "a.result", opts: [["ok", "a.r.ok"], ["fix", "a.r.fix"], ["no", "a.r.no"]], def: () => "ok" },
        { k: "requests", type: "area", l: "a.requests", small: true }
      ]
    },
    punch: {
      ctx: "Danh sách lỗi", disc: null,
      fields: [
        { k: "area", type: "text", l: "p.area", ph: "p.areaPh" },
        { k: "defaultCat", type: "sel", l: "p.defaultCat", opts: PUNCH_CATS.map((c) => [c, "pc." + c]), def: () => "arch" },
        { k: "items", type: "area", l: "p.items", ph: "p.itemsPh", createOnly: true }
      ]
    }
  };

  const lines = (s) => String(s || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const optLabel = (fd, v) => { const o = (fd.opts || []).find(([x]) => x === v); return o ? t(o[1]) : v || ""; };
  function fmtDate(v) { if (!v) return ""; const d = new Date(v.length === 10 ? v + "T00:00:00" : v); if (isNaN(d)) return v; return d.toLocaleDateString(curLang() === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }) + (v.length > 10 ? " " + d.toLocaleTimeString(curLang() === "vi" ? "vi-VN" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : ""); }
  function fieldValueText(fd, v) {
    if (fd.type === "sel") return optLabel(fd, v);
    if (fd.type === "date" || fd.type === "datetime") return fmtDate(v);
    return String(v || "");
  }

  /* HTML các ô của một mẫu. mode "create" (có ô chỉ dùng khi tạo) hoặc "edit". */
  function fieldsHtml(tpl, values, prefix, mode) {
    const T = TEMPLATES[tpl];
    if (!T) return "";
    return `<div class="grid-2">${T.fields.filter((fd) => mode === "create" || !fd.createOnly).map((fd) => {
      const id = `${prefix}-${fd.k}`;
      const raw = values && values[fd.k] !== undefined ? values[fd.k] : (fd.def ? fd.def() : "");
      const val = escapeHtml(raw);
      const ph = fd.ph ? ` placeholder="${escapeHtml(t(fd.ph))}"` : "";
      let ctl;
      if (fd.type === "area") ctl = `<textarea id="${id}" data-fk="${fd.k}"${ph} style="min-height:${fd.small ? 64 : 110}px;">${val}</textarea>`;
      else if (fd.type === "sel") ctl = `<select id="${id}" data-fk="${fd.k}">${fd.opts.map(([v, lk]) => `<option value="${v}" ${String(raw) === v ? "selected" : ""}>${escapeHtml(t(lk))}</option>`).join("")}</select>`;
      else ctl = `<input class="input" id="${id}" data-fk="${fd.k}" type="${fd.type === "date" ? "date" : fd.type === "datetime" ? "datetime-local" : "text"}" value="${val}"${ph} />`;
      return `<div class="field" style="${fd.half ? "" : "grid-column:1 / -1;"}"><label for="${id}">${escapeHtml(t(fd.l))}</label>${ctl}</div>`;
    }).join("")}</div>`;
  }
  function readValues(root) {
    const out = {};
    root.querySelectorAll("[data-fk]").forEach((el) => { out[el.dataset.fk] = String(el.value || "").slice(0, 4000); });
    return out;
  }

  /* Tạo nội dung ghi chú (tiêu đề, tóm tắt...) từ dữ liệu mẫu. Trả về { error } nếu thiếu thông tin chính. */
  function toNote(tpl, v) {
    const T = TEMPLATES[tpl];
    const now = Date.now();
    if (tpl === "diary") {
      const work = lines(v.work);
      if (!work.length) return { error: t("tpl.needWork") };
      const plan = lines(v.plan);
      return {
        title: `${t("tpl.diary")} ${fmtDate(v.date)}`,
        summary: work.slice(0, 6),
        decisions: lines(v.instructions),
        blockers: lines(v.issues),
        steps: plan.map((p, i) => ({ order: i + 1, title: p, detail: "" })),
        tasks: plan.map((p, i) => ({ id: `t-${now}-${i}`, title: p, done: false })),
        punch: [], context: T.ctx
      };
    }
    if (tpl === "acceptance") {
      if (!String(v.object || "").trim()) return { error: t("tpl.needObject") };
      const req = lines(v.requests);
      return {
        title: `${t("ctx.acceptance")}: ${String(v.object).trim()}`.slice(0, 110),
        summary: [v.location ? `${t("a.location")}: ${v.location}` : "", ...lines(v.quality)].filter(Boolean).slice(0, 6),
        decisions: [optLabel(TEMPLATES.acceptance.fields.find((x) => x.k === "result"), v.result)],
        blockers: v.result === "ok" ? [] : req,
        steps: [],
        tasks: req.map((r, i) => ({ id: `t-${now}-${i}`, title: r, done: false })),
        punch: [], context: T.ctx
      };
    }
    if (tpl === "punch") {
      const items = lines(v.items);
      if (!items.length && !String(v.area || "").trim()) return { error: t("tpl.needPunch") };
      const cat = PUNCH_CATS.includes(v.defaultCat) ? v.defaultCat : "other";
      return {
        title: `${t("tpl.punch")}${v.area ? " – " + String(v.area).trim() : ""}`.slice(0, 110),
        summary: [t("pu.listOpen", { n: items.length })],
        decisions: [], blockers: [], steps: [], tasks: [],
        punch: items.map((d, i) => ({ id: `p-${now}-${i}`, cat, desc: d.slice(0, 500), loc: String(v.area || "").slice(0, 120), owner: "", status: "open", at: new Date().toISOString() })),
        context: T.ctx, formOverride: { area: v.area || "", defaultCat: cat }
      };
    }
    return null;
  }

  function sanitizeForm(form) {
    if (!form || typeof form !== "object" || Array.isArray(form)) return {};
    const out = {};
    Object.keys(form).slice(0, 40).forEach((k) => { if (/^[A-Za-z]{1,24}$/.test(k) && typeof form[k] === "string") out[k] = form[k].slice(0, 4000); });
    return out;
  }
  function sanitizePunch(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter((p) => p && typeof p === "object" && typeof p.desc === "string").slice(0, 500).map((p, i) => ({
      id: typeof p.id === "string" ? p.id.slice(0, 60) : "p-" + i,
      cat: PUNCH_CATS.includes(p.cat) ? p.cat : "other",
      desc: p.desc.slice(0, 500),
      loc: typeof p.loc === "string" ? p.loc.slice(0, 120) : "",
      owner: typeof p.owner === "string" ? p.owner.slice(0, 80) : "",
      status: STATUSES.includes(p.status) ? p.status : "open",
      at: typeof p.at === "string" ? p.at.slice(0, 40) : ""
    }));
  }

  /* ---------- Punch list trong chi tiết ghi chú ---------- */
  let punchFilter = "all";
  let punchFormOpen = false;
  let punchDelArmed = null;
  function punchCounts(note) {
    const c = { open: 0, fixed: 0, verified: 0 };
    (note.punch || []).forEach((p) => { c[p.status]++; });
    return c;
  }
  function renderPunch(container, note, onChange) {
    const items = note.punch || [];
    const c = punchCounts(note);
    const cats = PUNCH_CATS.filter((k) => items.some((p) => p.cat === k));
    if (punchFilter !== "all" && !cats.includes(punchFilter)) punchFilter = "all";
    const shown = items.filter((p) => punchFilter === "all" || p.cat === punchFilter);
    const groups = PUNCH_CATS.filter((k) => shown.some((p) => p.cat === k));
    container.innerHTML = `
      <div class="pu-head">
        <div class="box-title" style="margin:0;">${escapeHtml(t("pu.title"))}</div>
        ${items.length ? `<div class="pu-count">${escapeHtml(t("pu.count", { o: c.open, f: c.fixed, v: c.verified }))}</div>` : ""}
      </div>
      ${items.length ? `<div class="pu-bar"><span style="width:${(c.verified / items.length) * 100}%; background:var(--success);"></span><span style="width:${(c.fixed / items.length) * 100}%; background:var(--warn);"></span></div>` : ""}
      ${cats.length > 1 ? `<div class="chip-row" style="margin:8px 0 4px;">${["all", ...cats].map((k) => `<button class="chip ${punchFilter === k ? "active" : ""}" type="button" data-pf="${k}">${escapeHtml(k === "all" ? t("pu.all") : t("pc." + k))}</button>`).join("")}</div>` : ""}
      ${items.length ? groups.map((g) => `
        <div class="pu-group">${escapeHtml(t("pc." + g))}</div>
        ${shown.filter((p) => p.cat === g).map((p) => `
          <div class="pu-row">
            <button class="pu-st ${p.status}" type="button" data-pst="${escapeHtml(p.id)}">${escapeHtml(t("pu.st." + p.status))}</button>
            <div class="pu-text">
              <div class="${p.status === "verified" ? "pu-done" : ""}">${escapeHtml(p.desc)}</div>
              ${p.loc || p.owner ? `<div class="pu-meta">${escapeHtml([p.loc, p.owner].filter(Boolean).join(" · "))}</div>` : ""}
            </div>
            <button class="pu-del" type="button" data-pdel="${escapeHtml(p.id)}" aria-label="${escapeHtml(t("pu.del"))}">${punchDelArmed === p.id ? `<span style="font-size:11px; color:var(--danger); font-weight:700;">${escapeHtml(t("pu.delConfirm"))}</span>` : "✕"}</button>
          </div>`).join("")}`).join("") : `<div class="card-meta" style="margin:8px 0;">${escapeHtml(t("pu.empty"))}</div>`}
      ${items.length ? `<div class="card-meta" style="margin:6px 0 0;">${escapeHtml(t("pu.tapStatus"))}</div>` : ""}
      <div class="pu-form" ${punchFormOpen ? "" : "hidden"}>
        <div class="grid-2" style="margin-top:10px;">
          <div class="field"><label for="puCat">${escapeHtml(t("pu.cat"))}</label><select id="puCat">${PUNCH_CATS.map((k) => `<option value="${k}" ${k === ((note.form && note.form.defaultCat) || "arch") ? "selected" : ""}>${escapeHtml(t("pc." + k))}</option>`).join("")}</select></div>
          <div class="field"><label for="puLoc">${escapeHtml(t("pu.loc"))}</label><input class="input" id="puLoc" placeholder="${escapeHtml(t("pu.locPh"))}" value="${escapeHtml((note.form && note.form.area) || "")}" /></div>
          <div class="field" style="grid-column:1 / -1;"><label for="puDesc">${escapeHtml(t("pu.desc"))}</label><input class="input" id="puDesc" placeholder="${escapeHtml(t("pu.descPh"))}" /></div>
          <div class="field" style="grid-column:1 / -1;"><label for="puOwner">${escapeHtml(t("pu.owner"))}</label><input class="input" id="puOwner" placeholder="${escapeHtml(t("pu.ownerPh"))}" /></div>
        </div>
      </div>
      <button class="${punchFormOpen ? "primary-btn" : "secondary-btn"}" type="button" id="puAddBtn" style="width:100%; margin-top:8px;">＋ ${escapeHtml(t("pu.add"))}</button>`;
    container.querySelectorAll("[data-pf]").forEach((b) => { b.onclick = () => { punchFilter = b.dataset.pf; renderPunch(container, note, onChange); }; });
    container.querySelectorAll("[data-pst]").forEach((b) => {
      b.onclick = async () => {
        const p = items.find((x) => x.id === b.dataset.pst);
        if (!p) return;
        p.status = STATUSES[(STATUSES.indexOf(p.status) + 1) % STATUSES.length];
        await onChange();
      };
    });
    container.querySelectorAll("[data-pdel]").forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.pdel;
        if (punchDelArmed !== id) { punchDelArmed = id; renderPunch(container, note, onChange); setTimeout(() => { if (punchDelArmed === id) { punchDelArmed = null; if (container.isConnected) renderPunch(container, note, onChange); } }, 4000); return; }
        punchDelArmed = null;
        note.punch = items.filter((x) => x.id !== id);
        await onChange();
      };
    });
    container.querySelector("#puAddBtn").onclick = async () => {
      if (!punchFormOpen) { punchFormOpen = true; renderPunch(container, note, onChange); const d = container.querySelector("#puDesc"); if (d) d.focus(); return; }
      const desc = container.querySelector("#puDesc").value.trim();
      if (!desc) { showToast(t("pu.needDesc")); return; }
      if (!Array.isArray(note.punch)) note.punch = [];
      note.punch.push({
        id: "p-" + Date.now(), cat: container.querySelector("#puCat").value, desc: desc.slice(0, 500),
        loc: container.querySelector("#puLoc").value.trim().slice(0, 120), owner: container.querySelector("#puOwner").value.trim().slice(0, 80),
        status: "open", at: new Date().toISOString()
      });
      punchFormOpen = true;
      await onChange();
      const d = document.querySelector("#puDesc"); if (d) d.focus();
    };
  }

  /* ---------- Xuất PDF / Markdown ---------- */
  function reportFormHtml(note) {
    const T = TEMPLATES[note.template];
    if (!T || note.template === "punch") return "";
    const rows = T.fields.filter((fd) => !fd.createOnly).map((fd) => {
      const txt = fieldValueText(fd, (note.form || {})[fd.k]);
      if (!txt.trim()) return "";
      return `<tr><th>${escapeHtml(t(fd.l))}</th><td>${escapeHtml(txt).replace(/\n/g, "<br>")}</td></tr>`;
    }).join("");
    return rows ? `<table class="rep-table">${rows}</table>` : "";
  }
  function reportPunchHtml(note) {
    const items = note.punch || [];
    if (!items.length) return "";
    return `<table class="rep-table rep-grid"><tr><th>${escapeHtml(t("r.no"))}</th><th>${escapeHtml(t("pu.cat"))}</th><th>${escapeHtml(t("pu.desc"))}</th><th>${escapeHtml(t("pu.loc"))}</th><th>${escapeHtml(t("pu.owner"))}</th><th>${escapeHtml(t("r.status"))}</th></tr>${items.map((p, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(t("pc." + p.cat))}</td><td>${escapeHtml(p.desc)}</td><td>${escapeHtml(p.loc)}</td><td>${escapeHtml(p.owner)}</td><td>${escapeHtml(t("pu.st." + p.status))}</td></tr>`).join("")}</table>`;
  }
  function signers(note) {
    if (note.template === "diary") return [t("r.recorder"), t("r.chief"), t("r.supervisor")];
    if (note.template === "acceptance") {
      const ppl = lines((note.form || {}).participants).slice(0, 6);
      return ppl.length ? ppl : [t("r.owner"), t("r.supervisor"), t("r.contractor")];
    }
    if (note.template === "punch") return [t("r.supervisor"), t("r.contractor")];
    return [];
  }
  function reportSignHtml(note) {
    const s = signers(note);
    if (!s.length) return "";
    return `<div class="rep-sign">${s.map((x) => `<div><strong>${escapeHtml(x)}</strong><div class="rep-sign-note">(${escapeHtml(t("r.sign"))})</div></div>`).join("")}</div>`;
  }
  function reportHeading(note) { return TEMPLATES[note.template] ? t("r." + note.template) : ""; }
  function markdownExtra(note) {
    const out = [];
    const T = TEMPLATES[note.template];
    if (T && note.template !== "punch") {
      out.push("", `## ${t("tpl.formTitle")}`);
      T.fields.filter((fd) => !fd.createOnly).forEach((fd) => { const v = fieldValueText(fd, (note.form || {})[fd.k]); if (v.trim()) out.push(`- **${t(fd.l)}:** ${v.replace(/\n/g, "; ")}`); });
    }
    if ((note.punch || []).length) {
      out.push("", `## ${t("pu.title")}`);
      note.punch.forEach((p) => out.push(`- [${p.status === "open" ? " " : "x"}] (${t("pc." + p.cat)}) ${p.desc}${p.loc ? " — " + p.loc : ""}${p.owner ? " — " + p.owner : ""} · ${t("pu.st." + p.status)}`));
    }
    return out;
  }

  window.LAB_TEMPLATES = TEMPLATES;
  window.labForms = {
    fieldsHtml, readValues, toNote, sanitizeForm, sanitizePunch, renderPunch, punchCounts,
    reportFormHtml, reportPunchHtml, reportSignHtml, reportHeading, markdownExtra,
    resetPunchUi() { punchFilter = "all"; punchFormOpen = false; punchDelArmed = null; }
  };
})();

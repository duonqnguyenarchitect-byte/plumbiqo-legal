/* Plumbiqo — Bộ công cụ tính theo 4 nhóm: Kết cấu, MEP, Hạ tầng, Kiến trúc (phần 2).
   Mỗi công cụ là dữ liệu: các ô nhập + hàm calc() trả về các dòng kết quả. Chữ song ngữ viết tại chỗ [vi, en].
   Tất cả là ƯỚC TÍNH SƠ BỘ cho hiện trường; quy chuẩn ghi ở từng công cụ đã tra bản mới nhất ngày 03/12/2026.
   Nạp trước script chính; hàm giao diện chạy sau khi app khởi động (dùng t, state, escapeHtml, showToast...). */
(function () {
  const LI = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(LI.vi, {
    "tool.save": "Lưu thành ghi chú",
    "tool.copy": "Sao chép kết quả",
    "tool.disclaimer": "Ước tính sơ bộ để kiểm tra nhanh ở hiện trường. Đối chiếu hồ sơ thiết kế và quy chuẩn hiện hành trước khi dùng chính thức.",
    "tool.invalid": "Kiểm tra lại các ô nhập (phải là số hợp lệ).",
    "tool.saved": "Đã lưu kết quả thành ghi chú.",
    "tool.inputs": "Số liệu nhập",
    "tool.results": "Kết quả",
    "tool.task": "Đối chiếu kết quả với hồ sơ thiết kế",
    "tool.project": "Tính toán hiện trường"
  });
  Object.assign(LI.en, {
    "tool.save": "Save as note",
    "tool.copy": "Copy results",
    "tool.disclaimer": "Preliminary estimate for quick site checks. Check against the design documents and current codes before formal use.",
    "tool.invalid": "Check the inputs (they must be valid numbers).",
    "tool.saved": "Results saved as a note.",
    "tool.inputs": "Inputs",
    "tool.results": "Results",
    "tool.task": "Check the results against the design documents",
    "tool.project": "Site calculations"
  });

  const tr = (x) => (Array.isArray(x) ? (curLang() === "en" ? x[1] : x[0]) : String(x));
  const f = (x, d) => window.labFmt(x, d === undefined ? 3 : d);
  const ceil = Math.ceil;

  /* ---------- Bảng số liệu tra cứu ---------- */
  // Định mức sử dụng vật liệu, Phụ lục VII Thông tư 38/2026/TT-BXD: 1 m³ bê tông thường, độ sụt 6–8 cm, đá Dmax 20 mm.
  // [xi măng kg, cát vàng m³, đá dăm m³, nước lít, mã hiệu]
  const MIX = {
    "40-150": [224, 0.520, 0.849, 190, "11.12321"], "40-200": [266, 0.511, 0.833, 190, "11.12322"],
    "40-250": [310, 0.501, 0.817, 190, "11.12323"], "40-300": [352, 0.491, 0.801, 190, "11.12324"],
    "30-150": [275, 0.508, 0.829, 191, "11.11322"], "30-200": [324, 0.497, 0.811, 191, "11.11323"],
    "30-250": [372, 0.486, 0.793, 191, "11.11324"], "30-300": [407, 0.482, 0.786, 185, "11.11325"]
  };
  // Khả năng mang tải dây đồng cách điện PVC, đi trong ống trên tường (IEC 60364-5-52 phương pháp B1, 30 °C).
  const WIRE = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
  const IZ2 = [17.5, 24, 32, 41, 57, 76, 101, 125, 151, 192, 232, 269]; // 2 dây mang tải (1 pha)
  const IZ3 = [15.5, 21, 28, 36, 50, 68, 89, 110, 134, 171, 207, 239]; // 3 dây mang tải (3 pha)
  const CB = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
  // Ống PPR PN10: [đường kính ngoài, đường kính trong] mm
  const PPR = [[20, 16.2], [25, 20.4], [32, 26.0], [40, 32.6], [50, 40.8], [63, 51.4], [75, 61.4], [90, 73.6], [110, 90.0]];
  const DRAIN_D = [200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000];
  const AC_SIZES = [9000, 12000, 18000, 24000, 28000, 36000, 48000];
  // Mật độ xây dựng thuần tối đa nhà ở riêng lẻ theo diện tích lô đất (QCVN 01:2021/BXD), nội suy tuyến tính.
  const DENSITY = [[90, 100], [100, 90], [200, 70], [300, 60], [500, 50], [1000, 40]];

  const num = (v) => { const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  const pick = (list, need) => list.find((x) => x >= need);
  // Một dòng tọa độ "x y". Có khoảng trắng hoặc ";" ngăn cách → dấu phẩy là phẩy thập phân ("2,5 3,4" = 2.5, 3.4);
  // không có → dấu phẩy ngăn x và y như trước ("8,5" = 8, 5). Dấu "−" (U+2212) coi như dấu trừ.
  function polyLine(ln) {
    const s = String(ln).trim().replace(/\u2212/g, "-");
    const parts = s.split(/[\s;]+/).filter((x) => x && !/^,+$/.test(x));
    if (parts.length >= 2) return parts.map((x) => Number(x.replace(/,/g, ".")));
    return s.split(/,+/).filter(Boolean).map(Number);
  }

  /* ---------- Định nghĩa công cụ ---------- */
  // field: { k, l:[vi,en], u: đơn vị, d: mặc định, opts: [[giá trị,[vi,en]]], show(v), min }
  const TOOLS = [
    /* ===== KẾT CẤU ===== */
    {
      id: "concrete", tab: "struct",
      title: ["Khối lượng bê tông & vật liệu", "Concrete volume & materials"],
      sub: ["Móng, dầm, sàn, cột vuông/tròn, cọc", "Footings, beams, slabs, columns, piles"],
      ref: ["Cấp phối: Định mức sử dụng vật liệu, Phụ lục VII Thông tư 38/2026/TT-BXD (độ sụt 6–8 cm, đá Dmax 20 mm)", "Mix: Material-use norms, Annex VII of Circular 38/2026/TT-BXD (slump 6–8 cm, aggregate Dmax 20 mm)"],
      fields: [
        { k: "shape", l: ["Dạng cấu kiện", "Element shape"], d: "rect", opts: [["rect", ["Hộp chữ nhật (móng, dầm, sàn, cột vuông)", "Box (footing, beam, slab, square column)"]], ["cyl", ["Trụ tròn (cột tròn, cọc khoan nhồi)", "Cylinder (round column, bored pile)"]]] },
        { k: "L", l: ["Dài L", "Length L"], u: "m", d: "2", show: (v) => v.shape === "rect" },
        { k: "B", l: ["Rộng B", "Width B"], u: "m", d: "1.5", show: (v) => v.shape === "rect" },
        { k: "D", l: ["Đường kính D", "Diameter D"], u: "m", d: "0.6", show: (v) => v.shape === "cyl" },
        { k: "H", l: ["Cao / dày H", "Height / thickness H"], u: "m", d: "0.5" },
        { k: "n", l: ["Số cấu kiện", "Number of elements"], d: "4" },
        { k: "w", l: ["Hao hụt", "Wastage"], u: "%", d: "2" },
        { k: "mix", l: ["Mác bê tông (tính vật liệu)", "Concrete grade (materials)"], d: "40-250", opts: [["none", ["Không tính vật liệu", "Skip materials"]], ["40-150", "M150 · PCB40"], ["40-200", "M200 · PCB40"], ["40-250", "M250 · PCB40"], ["40-300", "M300 · PCB40"], ["30-150", "M150 · PCB30"], ["30-200", "M200 · PCB30"], ["30-250", "M250 · PCB30"], ["30-300", "M300 · PCB30"]] }
      ],
      calc(v) {
        const H = num(v.H), n = num(v.n), w = num(v.w);
        const one = v.shape === "cyl" ? (Math.PI * num(v.D) ** 2 / 4) * H : num(v.L) * num(v.B) * H;
        if (!(one > 0) || !(n > 0) || !(w >= 0)) return null;
        const tot = one * n, withW = tot * (1 + w / 100);
        const rows = [
          [["Thể tích 1 cấu kiện", "Volume of one element"], f(one, 3) + " m³"],
          [["Tổng thể tích", "Total volume"], f(tot, 3) + " m³"],
          [["Có hao hụt " + f(w, 1) + "%", "Incl. " + f(w, 1) + "% wastage"], f(withW, 3) + " m³", true],
          [["Số chuyến xe bồn 7 m³", "7 m³ truck-mixer loads"], String(ceil(withW / 7))]
        ];
        const m = MIX[v.mix];
        if (m) {
          rows.push([["Xi măng", "Cement"], f(m[0] * withW, 0) + " kg ≈ " + ceil((m[0] * withW) / 50) + [" bao 50 kg", " × 50 kg bags"][curLang() === "en" ? 1 : 0]]);
          rows.push([["Cát vàng", "Sand"], f(m[1] * withW, 3) + " m³"]);
          rows.push([["Đá dăm", "Crushed stone"], f(m[2] * withW, 3) + " m³"]);
          rows.push([["Nước", "Water"], f(m[3] * withW, 0) + [" lít", " L"][curLang() === "en" ? 1 : 0]]);
          rows.push([["Mã định mức", "Norm code"], m[4]]);
        }
        return { rows, head: f(withW, 2) + " m³" };
      }
    },
    {
      id: "rebar", tab: "struct",
      title: ["Trọng lượng thép tròn", "Rebar weight"],
      sub: ["Theo đường kính, chiều dài, số thanh", "By diameter, length and count"],
      ref: ["Khối lượng riêng thép 7 850 kg/m³ → kg/m = 0,00617 × d²", "Steel density 7,850 kg/m³ → kg/m = 0.00617 × d²"],
      fields: [
        { k: "d", l: ["Đường kính", "Diameter"], d: "16", opts: [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32].map((x) => [String(x), "Ø" + x]) },
        { k: "L", l: ["Chiều dài 1 thanh", "Length of one bar"], u: "m", d: "11.7" },
        { k: "n", l: ["Số thanh", "Number of bars"], d: "20" },
        { k: "w", l: ["Hao hụt (cắt, nối)", "Wastage (cutting, laps)"], u: "%", d: "2" }
      ],
      calc(v) {
        const d = num(v.d), L = num(v.L), n = num(v.n), w = num(v.w);
        if (!(d > 0 && L > 0 && n > 0 && w >= 0)) return null;
        const kgm = (Math.PI / 4) * (d / 1000) ** 2 * 7850;
        const len = L * n, kg = kgm * len * (1 + w / 100);
        return {
          rows: [
            [["Khối lượng 1 m", "Weight per metre"], f(kgm, 3) + " kg/m"],
            [["Tổng chiều dài", "Total length"], f(len, 2) + " m"],
            [["Tổng khối lượng (có hao hụt)", "Total weight (incl. wastage)"], f(kg, 1) + " kg = " + f(kg / 1000, 3) + " t", true],
            [["Quy ra cây 11,7 m", "Equivalent 11.7 m bars"], String(ceil((len * (1 + w / 100)) / 11.7))]
          ],
          head: "Ø" + d + ": " + f(kg, 0) + " kg"
        };
      }
    },
    {
      id: "slabload", tab: "struct",
      title: ["Tải trọng sàn sơ bộ", "Preliminary floor load"],
      sub: ["Tĩnh tải + hoạt tải theo công năng", "Dead + live load by occupancy"],
      ref: ["TCVN 2737:2023 Tải trọng và tác động: hoạt tải Bảng 4 (kho: Bảng 2), γf BTCT 1,1, lớp hoàn thiện tại công trường 1,3 (Bảng 1), hoạt tải 1,3 cho mọi tải phân bố đều trên sàn (mục 8.3.5; khác TCVN 2737:1995 dùng 1,2 khi ≥ 2 kPa)", "TCVN 2737:2023 Loads and actions: live loads Table 4 (storage: Table 2), γf RC 1.1, on-site finishes 1.3 (Table 1), live load 1.3 for all uniformly distributed floor loads (cl. 8.3.5; unlike TCVN 2737:1995, which used 1.2 at ≥ 2 kPa)"],
      fields: [
        { k: "use", l: ["Công năng", "Occupancy"], d: "1.5", opts: [["1.5", ["Căn hộ, phòng ở, phòng ngủ KS (1,5 kPa)", "Dwelling, hotel bedroom (1.5 kPa)"]], ["2.0", ["Văn phòng, lớp học, ban công (2,0 kPa)", "Office, classroom, balcony (2.0 kPa)"]], ["3.0", ["Nhà hàng, sảnh, hành lang, cầu thang (3,0 kPa)", "Restaurant, lobby, corridor, stair (3.0 kPa)"]], ["0.3", ["Mái không sử dụng (0,3 kPa)", "Roof, maintenance only (0.3 kPa)"]], ["5.0", ["Kho thương mại (≥ 5,0 kPa)", "Commercial storage (≥ 5.0 kPa)"]]] },
        { k: "t", l: ["Chiều dày sàn BTCT", "RC slab thickness"], u: "mm", d: "120" },
        { k: "fin", l: ["Lớp hoàn thiện + trần", "Finishes + ceiling"], u: "kN/m²", d: "1.2" },
        { k: "wall", l: ["Tường ngăn quy đổi", "Partitions (equivalent)"], u: "kN/m²", d: "0" }
      ],
      calc(v) {
        const q = num(v.use), t = num(v.t), fin = num(v.fin), wall = num(v.wall);
        if (!(q >= 0 && t > 0 && fin >= 0 && wall >= 0)) return null;
        const gSlab = 25 * (t / 1000);
        const gk = gSlab + fin + wall;
        const gd = gSlab * 1.1 + (fin + wall) * 1.3;
        const qd = q * 1.3;
        const tot = gd + qd;
        return {
          rows: [
            [["Trọng lượng bản sàn (25 kN/m³)", "Slab self-weight (25 kN/m³)"], f(gSlab, 2) + " kN/m²"],
            [["Tĩnh tải tiêu chuẩn / tính toán", "Dead load characteristic / design"], f(gk, 2) + " / " + f(gd, 2) + " kN/m²"],
            [["Hoạt tải tiêu chuẩn / tính toán", "Live load characteristic / design"], f(q, 2) + " / " + f(qd, 2) + " kN/m²"],
            [["Tổng tải tính toán", "Total design load"], f(tot, 2) + " kN/m² = " + f(tot * 100, 0) + " daN/m²", true]
          ],
          head: f(tot, 2) + " kN/m²"
        };
      }
    },
    /* ===== MEP ===== */
    {
      id: "wire", tab: "mep",
      title: ["Chọn tiết diện dây điện & CB", "Cable size & breaker"],
      sub: ["Theo công suất, chiều dài, sụt áp", "By power, length and voltage drop"],
      ref: ["Dòng cho phép: IEC 60364-5-52 (TCVN 7447-5-52), dây đồng PVC đi trong ống, 30 °C. Thiết kế lắp đặt điện nhà ở: TCVN 9207:2012", "Current capacity: IEC 60364-5-52, PVC copper in conduit, 30 °C. Domestic wiring design: TCVN 9207:2012"],
      fields: [
        { k: "ph", l: ["Hệ thống", "Supply"], d: "1", opts: [["1", ["1 pha 220 V", "Single-phase 220 V"]], ["3", ["3 pha 380 V", "Three-phase 380 V"]]] },
        { k: "P", l: ["Công suất", "Load"], u: "kW", d: "5" },
        { k: "cos", l: ["Hệ số công suất cosφ", "Power factor cosφ"], d: "0.85" },
        { k: "L", l: ["Chiều dài tuyến (1 chiều)", "Route length (one way)"], u: "m", d: "30" },
        { k: "du", l: ["Sụt áp cho phép", "Allowed voltage drop"], u: "%", d: "3" }
      ],
      calc(v) {
        const P = num(v.P), cos = num(v.cos), L = num(v.L), du = num(v.du);
        if (!(P > 0 && cos > 0 && cos <= 1 && L >= 0 && du > 0)) return null;
        const three = v.ph === "3", U = three ? 380 : 220;
        const I = (P * 1000) / ((three ? Math.sqrt(3) : 1) * U * cos);
        const iz = three ? IZ3 : IZ2;
        const cb = pick(CB, I);
        let idx = -1, dU = 0;
        for (let i = 0; i < WIRE.length; i++) {
          const drop = ((three ? Math.sqrt(3) : 2) * L * I * 0.0225 * cos) / WIRE[i];
          if (iz[i] >= I && (!cb || iz[i] >= cb) && (drop / U) * 100 <= du) { idx = i; dU = (drop / U) * 100; break; }
        }
        const rows = [[["Dòng điện tính toán", "Design current"], f(I, 1) + " A"]];
        if (idx < 0) return { rows: rows.concat([[["Tiết diện", "Cable size"], "> 120 mm²"]]), status: ["bad", ["Vượt bảng tra: chia mạch hoặc dùng cáp lớn, cần thiết kế riêng.", "Beyond the table: split the circuit or use larger cable; needs a proper design."]], head: f(I, 1) + " A" };
        rows.push([["Tiết diện dây đồng đề xuất", "Suggested copper size"], (three ? "4×" : "2×") + WIRE[idx] + " mm²", true]);
        rows.push([["Dòng cho phép của dây", "Cable current rating"], iz[idx] + " A"]);
        rows.push([["Sụt áp", "Voltage drop"], f(dU, 2) + " %"]);
        if (cb) rows.push([["CB/MCB đề xuất", "Suggested breaker"], cb + " A"]);
        return { rows, head: WIRE[idx] + " mm² · CB " + (cb || "—") + " A" };
      }
    },
    {
      id: "aircon", tab: "mep",
      title: ["Công suất điều hòa theo phòng", "Air-conditioner size by room"],
      sub: ["Ước tính BTU theo diện tích", "BTU estimate by floor area"],
      ref: ["Kinh nghiệm thông dụng ≈ 600 BTU/h cho 1 m² sàn, trần 3 m. Công trình lớn cần tính tải lạnh chi tiết.", "Rule of thumb ≈ 600 BTU/h per m² with a 3 m ceiling. Larger projects need a full cooling-load calculation."],
      fields: [
        { k: "A", l: ["Diện tích phòng", "Room area"], u: "m²", d: "20" },
        { k: "h", l: ["Chiều cao trần", "Ceiling height"], u: "m", d: "3" },
        { k: "sun", l: ["Nắng", "Sun exposure"], d: "1", opts: [["1", ["Bình thường", "Normal"]], ["1.2", ["Hướng Tây, tầng mái, nhiều kính", "West-facing, top floor, lots of glass"]]] },
        { k: "use", l: ["Công năng", "Use"], d: "1", opts: [["1", ["Phòng ngủ, phòng ở", "Bedroom, living"]], ["1.15", ["Văn phòng", "Office"]], ["1.3", ["Phòng khách, ăn, cửa hàng đông người", "Busy lounge, dining, shop"]]] },
        { k: "p", l: ["Số người thường xuyên", "Usual occupants"], d: "2" }
      ],
      calc(v) {
        const A = num(v.A), h = num(v.h), sun = num(v.sun), use = num(v.use), p = num(v.p);
        if (!(A > 0 && h > 0 && p >= 0)) return null;
        const btu = A * 600 * (h / 3) * sun * use + Math.max(0, p - 2) * 600;
        const size = pick(AC_SIZES, btu);
        return {
          rows: [
            [["Tải lạnh ước tính", "Estimated load"], f(btu, 0) + " BTU/h"],
            [["Quy đổi", "Equivalent"], f(btu * 0.00029307, 2) + " kW ≈ " + f(btu / 9000, 1) + " HP"],
            [["Máy đề xuất", "Suggested unit"], size ? f(size, 0) + " BTU/h" : ["Chia nhiều máy / dùng hệ trung tâm", "Several units / central system"][curLang() === "en" ? 1 : 0], true]
          ],
          head: size ? f(size, 0) + " BTU" : f(btu, 0) + " BTU"
        };
      }
    },
    {
      id: "waterpipe", tab: "mep",
      title: ["Đường kính ống cấp nước", "Water supply pipe size"],
      sub: ["Theo lưu lượng và vận tốc", "By flow rate and velocity"],
      ref: ["Cấp nước bên trong: TCVN 4513:1988. Vận tốc thông dụng trong nhà 0,6–1,5 m/s. Kích thước ống PPR PN10.", "Internal water supply: TCVN 4513:1988. Typical indoor velocity 0.6–1.5 m/s. PPR PN10 pipe sizes."],
      fields: [
        { k: "Q", l: ["Lưu lượng tính toán", "Design flow"], u: "l/s", d: "1.2" },
        { k: "v", l: ["Vận tốc chọn", "Chosen velocity"], u: "m/s", d: "1.0" }
      ],
      calc(v) {
        const Q = num(v.Q), vel = num(v.v);
        if (!(Q > 0 && vel > 0)) return null;
        const D = Math.sqrt((4 * Q / 1000) / (Math.PI * vel)) * 1000;
        const p = PPR.find(([, id]) => id >= D);
        const rows = [[["Đường kính trong cần thiết", "Required inner diameter"], f(D, 1) + " mm"]];
        if (p) {
          const vr = (Q / 1000) / (Math.PI * (p[1] / 1000) ** 2 / 4);
          rows.push([["Ống PPR đề xuất", "Suggested PPR pipe"], "D" + p[0] + " (ID " + f(p[1], 1) + " mm)", true]);
          rows.push([["Vận tốc thực tế", "Actual velocity"], f(vr, 2) + " m/s"]);
          const st = vr > 1.5 ? ["warn", ["Vận tốc > 1,5 m/s: dễ ồn, nên tăng cỡ ống.", "Velocity > 1.5 m/s: may be noisy, consider a bigger pipe."]] : null;
          return { rows, status: st, head: "PPR D" + p[0] };
        }
        return { rows, status: ["warn", ["Lớn hơn D110: dùng ống HDPE/thép cỡ lớn.", "Larger than D110: use large HDPE/steel pipe."]], head: f(D, 0) + " mm" };
      }
    },
    {
      id: "tanks", tab: "mep",
      title: ["Bể nước & bể tự hoại", "Water tank & septic tank"],
      sub: ["Dung tích sơ bộ theo số người", "Preliminary volume by occupants"],
      ref: ["Phương pháp sơ bộ thông dụng: W = Wn + Wc; lưu nước 1 ngày, hút cặn 6 tháng (a = 0,5 l/người.ngày, độ ẩm cặn 95% → 90%).", "Common preliminary method: W = Wn + Wc; 1-day retention, desludging every 6 months (a = 0.5 l/person/day, sludge moisture 95% → 90%)."],
      fields: [
        { k: "N", l: ["Số người sử dụng", "Number of people"], d: "6" },
        { k: "q", l: ["Tiêu chuẩn dùng nước", "Water use per person"], u: "l/người.ngày", d: "150" },
        { k: "days", l: ["Số ngày dự trữ bể nước", "Storage days (water tank)"], d: "1" }
      ],
      calc(v) {
        const N = num(v.N), q = num(v.q), days = num(v.days);
        if (!(N > 0 && q > 0 && days > 0)) return null;
        const tank = (N * q * days) / 1000;
        const wn = (N * q) / 1000;
        const wc = (0.5 * 180 * (100 - 95) * 0.7 * 1.2 * N) / ((100 - 90) * 1000);
        const sep = wn + wc;
        return {
          rows: [
            [["Dung tích bể nước", "Water tank volume"], f(tank, 2) + " m³ (" + f(tank * 1000, 0) + [" lít)", " L)"][curLang() === "en" ? 1 : 0], true],
            [["Bể tự hoại: phần nước Wn", "Septic: liquid part Wn"], f(wn, 2) + " m³"],
            [["Bể tự hoại: phần cặn Wc", "Septic: sludge part Wc"], f(wc, 2) + " m³"],
            [["Bể tự hoại: tổng dung tích ướt", "Septic: total wet volume"], f(sep, 2) + " m³", true]
          ],
          status: sep < 2 ? ["warn", ["Nhà ở thường chọn bể tự hoại không nhỏ hơn khoảng 2 m³.", "Houses usually use a septic tank of at least about 2 m³."]] : null,
          head: f(tank, 1) + " / " + f(sep, 1) + " m³"
        };
      }
    },
    /* ===== HẠ TẦNG ===== */
    {
      id: "excav", tab: "infra",
      title: ["Đào đắp hố móng có mái dốc", "Sloped pit excavation & backfill"],
      sub: ["Thể tích theo công thức lăng trụ", "Prismoidal volume"],
      ref: ["V = H/6 × (S đáy + 4 S giữa + S miệng). Hệ số mái và hệ số tơi chọn theo loại đất và biện pháp thi công.", "V = H/6 × (A bottom + 4 A mid + A top). Choose slope and bulking factors to suit the soil and method."],
      fields: [
        { k: "a", l: ["Đáy hố: dài a (kể cả khoảng thao tác)", "Pit bottom length a (incl. working space)"], u: "m", d: "3" },
        { k: "b", l: ["Đáy hố: rộng b", "Pit bottom width b"], u: "m", d: "2.4" },
        { k: "H", l: ["Chiều sâu đào H", "Depth H"], u: "m", d: "1.8" },
        { k: "m", l: ["Hệ số mái dốc m (1 : m)", "Side slope m (1 : m)"], d: "0.5" },
        { k: "n", l: ["Số hố", "Number of pits"], d: "6" },
        { k: "Vs", l: ["Thể tích kết cấu chiếm chỗ (tổng)", "Structure volume inside (total)"], u: "m³", d: "10" },
        { k: "k", l: ["Hệ số tơi của đất", "Soil bulking factor"], d: "1.2" }
      ],
      calc(v) {
        const a = num(v.a), b = num(v.b), H = num(v.H), m = num(v.m), n = num(v.n), Vs = num(v.Vs), k = num(v.k);
        if (!(a > 0 && b > 0 && H > 0 && m >= 0 && n > 0 && Vs >= 0 && k >= 1)) return null;
        const A1 = a * b, A2 = (a + 2 * m * H) * (b + 2 * m * H), Am = (a + m * H) * (b + m * H);
        const one = (H / 6) * (A1 + 4 * Am + A2), tot = one * n;
        const back = Math.max(0, tot - Vs);
        return {
          rows: [
            [["Kích thước miệng hố", "Top opening"], f(a + 2 * m * H, 2) + " × " + f(b + 2 * m * H, 2) + " m"],
            [["Đào 1 hố", "One pit"], f(one, 2) + " m³"],
            [["Tổng khối lượng đào (nguyên thổ)", "Total excavation (in situ)"], f(tot, 2) + " m³", true],
            [["Đắp lại (đầm chặt)", "Backfill (compacted)"], f(back, 2) + " m³"],
            [["Đất thừa phải chở đi (đất tơi)", "Surplus to haul (loose)"], f((tot - back) * k, 2) + " m³"]
          ],
          head: f(tot, 1) + " m³"
        };
      }
    },
    {
      id: "storm", tab: "infra",
      title: ["Thoát nước mưa: lưu lượng & cỡ cống", "Storm water: flow & pipe size"],
      sub: ["Q = ψ·q·F, cống tròn chảy đầy (Manning)", "Q = ψ·q·F, full-bore circular pipe (Manning)"],
      ref: ["Cường độ mưa q lấy theo số liệu mưa địa phương và công thức trong TCVN 7957 (thoát nước – mạng lưới bên ngoài). Hệ số nhám n = 0,013 (bê tông).", "Take rainfall intensity q from local data and the formula in TCVN 7957 (external drainage networks). Roughness n = 0.013 (concrete)."],
      fields: [
        { k: "F", l: ["Diện tích lưu vực", "Catchment area"], u: "m²", d: "2500" },
        { k: "psi", l: ["Bề mặt (hệ số dòng chảy ψ)", "Surface (runoff coefficient ψ)"], d: "0.95", opts: [["0.95", ["Mái, bê tông, bê tông nhựa (0,95)", "Roof, concrete, asphalt (0.95)"]], ["0.7", ["Sân lát gạch, đá (0,70)", "Paved with pavers (0.70)"]], ["0.45", ["Sỏi, đá dăm (0,45)", "Gravel (0.45)"]], ["0.2", ["Đất, cỏ, cây xanh (0,20)", "Soil, grass, planting (0.20)"]], ["0.6", ["Hỗn hợp khu dân cư (0,60)", "Mixed residential (0.60)"]]] },
        { k: "q", l: ["Cường độ mưa tính toán q", "Design rainfall intensity q"], u: "l/s.ha", d: "300" },
        { k: "i", l: ["Độ dốc cống", "Pipe slope"], u: "%", d: "0.5" }
      ],
      calc(v) {
        const F = num(v.F), psi = num(v.psi), q = num(v.q), i = num(v.i) / 100;
        if (!(F > 0 && psi > 0 && q > 0 && i > 0)) return null;
        const Q = psi * q * (F / 10000); // l/s
        const Qm = Q / 1000;
        const D = Math.pow((Qm * 0.013 * Math.pow(4, 5 / 3)) / (Math.PI * Math.sqrt(i)), 3 / 8) * 1000;
        const Dc = pick(DRAIN_D, D);
        const rows = [
          [["Lưu lượng mưa", "Storm flow"], f(Q, 1) + " l/s"],
          [["Đường kính cần thiết (chảy đầy)", "Required diameter (full bore)"], f(D, 0) + " mm"]
        ];
        if (Dc) {
          const vel = (1 / 0.013) * Math.pow(Dc / 4000, 2 / 3) * Math.sqrt(i);
          rows.push([["Cống đề xuất", "Suggested pipe"], "D" + Dc, true]);
          rows.push([["Vận tốc chảy đầy", "Full-bore velocity"], f(vel, 2) + " m/s"]);
          const st = vel < 0.7 ? ["warn", ["Vận tốc thấp (< 0,7 m/s): dễ lắng cặn, xem lại độ dốc.", "Low velocity (< 0.7 m/s): risk of silting, review the slope."]] : null;
          return { rows, status: st, head: f(Q, 0) + " l/s · D" + Dc };
        }
        return { rows, status: ["warn", ["Lớn hơn D2000: dùng mương/cống hộp.", "Larger than D2000: use a culvert/box channel."]], head: f(Q, 0) + " l/s" };
      }
    },
    /* ===== KIẾN TRÚC ===== */
    {
      id: "stairs", tab: "arch",
      title: ["Tính bậc cầu thang", "Stair steps"],
      sub: ["Số bậc, chiều cao và bề rộng bậc", "Number of risers, riser and tread size"],
      ref: ["Quy tắc bước chân thông dụng 2h + b = 600–640 mm. Bậc tiếp cận cho người khuyết tật: h ≤ 150, b ≥ 300 mm (QCVN 10:2024/BXD, mục 2.2.5).", "Common step rule 2h + b = 600–640 mm. Accessible steps: h ≤ 150, b ≥ 300 mm (QCVN 10:2024/BXD, cl. 2.2.5)."],
      fields: [
        { k: "H", l: ["Chiều cao tầng (sàn đến sàn)", "Floor-to-floor height"], u: "mm", d: "3300" },
        { k: "h0", l: ["Chiều cao bậc mong muốn", "Target riser height"], u: "mm", d: "165" },
        { k: "fl", l: ["Số vế thang", "Number of flights"], d: "2", opts: [["1", ["1 vế", "1 flight"]], ["2", ["2 vế (có chiếu nghỉ)", "2 flights (with landing)"]], ["3", ["3 vế", "3 flights"]]] }
      ],
      calc(v) {
        const H = num(v.H), h0 = num(v.h0), fl = num(v.fl);
        if (!(H > 0 && h0 > 0)) return null;
        const n = Math.max(2, Math.round(H / h0)), h = H / n;
        const b = Math.round((630 - 2 * h) / 5) * 5;
        const perFlight = ceil(n / fl);
        const going = (perFlight - 1) * b;
        const ang = (Math.atan(h / b) * 180) / Math.PI;
        let st = ["ok", ["Bậc trong khoảng dễ đi (h 150–180 mm).", "Comfortable steps (riser 150–180 mm)."]];
        if (h > 180) st = ["warn", ["Bậc cao > 180 mm: dốc, nên tăng số bậc.", "Riser > 180 mm: steep, add more steps."]];
        else if (h < 140) st = ["warn", ["Bậc thấp < 140 mm: tốn diện tích, có thể giảm số bậc.", "Riser < 140 mm: uses a lot of space, fewer steps may suit."]];
        return {
          rows: [
            [["Số bậc (số lần bước lên)", "Number of risers"], String(n), true],
            [["Chiều cao bậc h", "Riser h"], f(h, 1) + " mm", true],
            [["Bề rộng mặt bậc b (2h + b ≈ 630)", "Tread b (2h + b ≈ 630)"], b + " mm", true],
            [["Số bậc mỗi vế", "Risers per flight"], String(perFlight)],
            [["Chiều dài mặt bằng 1 vế", "Plan length of one flight"], f(going, 0) + " mm"],
            [["Góc dốc", "Pitch"], f(ang, 1) + "°"]
          ],
          status: st,
          head: n + " × " + f(h, 0) + "/" + b + " mm"
        };
      }
    },
    {
      id: "ramp", tab: "arch",
      title: ["Đường dốc tiếp cận (xe lăn)", "Accessible ramp"],
      sub: ["Chiều dài, chiếu nghỉ theo QCVN 10:2024", "Length and landings per QCVN 10:2024"],
      ref: ["QCVN 10:2024/BXD (hiệu lực 01/02/2025, thay QCVN 10:2014), mục 2.2.3: độ dốc ≤ 1/12, rộng thông thủy ≥ 1 200 mm, mỗi đoạn dốc ≤ 9 000 mm thì có chiếu nghỉ dài ≥ 1 400 mm.", "QCVN 10:2024/BXD (in force 01/02/2025, replaces QCVN 10:2014), cl. 2.2.3: slope ≤ 1/12, clear width ≥ 1,200 mm, a landing ≥ 1,400 mm long after each 9,000 mm run."],
      fields: [
        { k: "rise", l: ["Chênh cao cần vượt", "Height to climb"], u: "mm", d: "450" },
        { k: "n", l: ["Độ dốc 1 : n", "Slope 1 : n"], d: "12" },
        { k: "w", l: ["Chiều rộng thông thủy", "Clear width"], u: "mm", d: "1200" }
      ],
      calc(v) {
        const rise = num(v.rise), n = num(v.n), w = num(v.w);
        if (!(rise > 0 && n > 0 && w > 0)) return null;
        const run = rise * n;
        const landings = Math.max(0, ceil(run / 9000) - 1);
        const total = run + landings * 1400;
        const okSlope = n >= 12, okW = w >= 1200;
        const st = okSlope && okW ? ["ok", ["Đạt độ dốc và chiều rộng theo QCVN 10:2024/BXD.", "Slope and width meet QCVN 10:2024/BXD."]]
          : ["bad", [(okSlope ? "" : "Dốc hơn 1/12. ") + (okW ? "" : "Rộng < 1 200 mm. ") + "Chưa đạt QCVN 10:2024/BXD.", (okSlope ? "" : "Steeper than 1/12. ") + (okW ? "" : "Width < 1,200 mm. ") + "Does not meet QCVN 10:2024/BXD."]];
        return {
          rows: [
            [["Chiều dài phần dốc", "Sloped length"], f(run, 0) + " mm", true],
            [["Số chiếu nghỉ giữa (≥ 1 400 mm)", "Intermediate landings (≥ 1,400 mm)"], String(landings)],
            [["Tổng chiều dài mặt bằng", "Total plan length"], f(total, 0) + " mm"],
            [["Độ dốc", "Gradient"], f(100 / n, 2) + " %"],
            [["Đầu và cuối dốc", "Top and bottom"], "≥ 1 400 × 1 400 mm"]
          ],
          status: st,
          head: f(run / 1000, 2) + " m"
        };
      }
    },
    {
      id: "shape", tab: "arch",
      title: ["Diện tích & chu vi hình cơ bản", "Area & perimeter of basic shapes"],
      sub: ["Chữ nhật, tam giác 3 cạnh, hình thang, tròn", "Rectangle, triangle (3 sides), trapezoid, circle"],
      ref: null,
      fields: [
        { k: "s", l: ["Hình", "Shape"], d: "tri", opts: [["rect", ["Chữ nhật", "Rectangle"]], ["tri", ["Tam giác (biết 3 cạnh)", "Triangle (3 sides)"]], ["trap", ["Hình thang", "Trapezoid"]], ["circ", ["Hình tròn", "Circle"]]] },
        { k: "a", l: ["Cạnh a / đáy lớn", "Side a / long base"], u: "m", d: "6", show: (v) => v.s !== "circ" },
        { k: "b", l: ["Cạnh b / đáy nhỏ", "Side b / short base"], u: "m", d: "5", show: (v) => v.s !== "circ" },
        { k: "c", l: ["Cạnh c / cạnh bên 1", "Side c / leg 1"], u: "m", d: "4", show: (v) => v.s === "tri" || v.s === "trap" },
        { k: "e", l: ["Cạnh bên 2", "Leg 2"], u: "m", d: "4", show: (v) => v.s === "trap" },
        { k: "h", l: ["Chiều cao hình thang", "Trapezoid height"], u: "m", d: "3", show: (v) => v.s === "trap" },
        { k: "D", l: ["Đường kính", "Diameter"], u: "m", d: "3", show: (v) => v.s === "circ" }
      ],
      calc(v) {
        let A, P;
        const a = num(v.a), b = num(v.b), c = num(v.c);
        if (v.s === "rect") { if (!(a > 0 && b > 0)) return null; A = a * b; P = 2 * (a + b); }
        else if (v.s === "tri") {
          if (!(a > 0 && b > 0 && c > 0) || a + b <= c || a + c <= b || b + c <= a) return { rows: [], status: ["bad", ["3 cạnh không tạo thành tam giác.", "These 3 sides can't form a triangle."]] };
          const p = (a + b + c) / 2; A = Math.sqrt(p * (p - a) * (p - b) * (p - c)); P = a + b + c;
        } else if (v.s === "trap") { const e = num(v.e), h = num(v.h); if (!(a > 0 && b > 0 && c > 0 && e > 0 && h > 0)) return null; A = ((a + b) / 2) * h; P = a + b + c + e; }
        else { const D = num(v.D); if (!(D > 0)) return null; A = (Math.PI * D * D) / 4; P = Math.PI * D; }
        return { rows: [[["Diện tích", "Area"], f(A, 3) + " m²", true], [["Chu vi", "Perimeter"], f(P, 3) + " m", true]], head: f(A, 2) + " m²" };
      }
    },
    {
      id: "poly", tab: "arch",
      title: ["Diện tích & chu vi hình phức tạp", "Area & perimeter of complex shapes"],
      sub: ["Nhập tọa độ các góc theo thứ tự (mặt bằng chữ L, U, đa giác bất kỳ)", "Enter corner coordinates in order (L, U or any polygon)"],
      ref: ["Công thức Gauss (shoelace). Mỗi dòng một góc: x y (m), cách nhau bằng dấu cách, đi vòng theo một chiều. Dùng phẩy hay chấm thập phân đều được (2,5 = 2.5).", "Shoelace formula. One corner per line: x y (m), separated by a space, going round in one direction. Decimal comma or point both work (2,5 = 2.5)."],
      fields: [{ k: "pts", l: ["Tọa độ góc x y (m), mỗi dòng 1 góc", "Corner x y (m), one per line"], d: "0 0\n8 0\n8 5\n3 5\n3 9\n0 9", area: true }],
      calc(v) {
        const pts = String(v.pts || "").split(/\n+/).map(polyLine).filter((p) => p.length >= 2 && p.every(Number.isFinite)).map((p) => [p[0], p[1]]);
        if (pts.length < 3) return { rows: [], status: ["bad", ["Cần ít nhất 3 góc.", "Need at least 3 corners."]] };
        let s = 0, P = 0;
        const sides = [];
        for (let i = 0; i < pts.length; i++) {
          const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
          s += x1 * y2 - x2 * y1;
          const d = Math.hypot(x2 - x1, y2 - y1); P += d; sides.push(f(d, 2));
        }
        const A = Math.abs(s) / 2;
        return {
          rows: [
            [["Số góc", "Corners"], String(pts.length)],
            [["Diện tích", "Area"], f(A, 3) + " m²", true],
            [["Chu vi", "Perimeter"], f(P, 3) + " m", true],
            [["Các cạnh (m)", "Sides (m)"], sides.join(" · ")]
          ],
          head: f(A, 2) + " m²"
        };
      }
    },
    {
      id: "paint", tab: "arch",
      title: ["Sơn tường", "Wall paint"],
      sub: ["Lít sơn lót, sơn phủ, số thùng", "Primer, topcoat litres and cans"],
      ref: ["Định mức phủ thông dụng 8–12 m²/lít/lớp; lấy theo hướng dẫn của hãng sơn đang dùng.", "Typical coverage 8–12 m²/litre/coat; use the paint maker's data."],
      fields: [
        { k: "mode", l: ["Cách nhập diện tích", "Area input"], d: "wall", opts: [["wall", ["Chu vi phòng × chiều cao − cửa", "Room perimeter × height − openings"]], ["area", ["Nhập thẳng m²", "Enter m² directly"]]] },
        { k: "P", l: ["Chu vi tường", "Wall perimeter"], u: "m", d: "18", show: (v) => v.mode === "wall" },
        { k: "H", l: ["Chiều cao sơn", "Painted height"], u: "m", d: "3", show: (v) => v.mode === "wall" },
        { k: "op", l: ["Trừ cửa đi, cửa sổ", "Less doors, windows"], u: "m²", d: "4", show: (v) => v.mode === "wall" },
        { k: "A", l: ["Diện tích sơn", "Area to paint"], u: "m²", d: "50", show: (v) => v.mode === "area" },
        { k: "coats", l: ["Số lớp sơn phủ", "Topcoats"], d: "2" },
        { k: "cov", l: ["Định mức phủ", "Coverage"], u: "m²/lít/lớp", d: "10" },
        { k: "primer", l: ["Sơn lót 1 lớp", "One primer coat"], d: "1", opts: [["1", ["Có", "Yes"]], ["0", ["Không", "No"]]] },
        { k: "w", l: ["Hao hụt", "Wastage"], u: "%", d: "5" }
      ],
      calc(v) {
        const A = v.mode === "area" ? num(v.A) : num(v.P) * num(v.H) - num(v.op);
        const coats = num(v.coats), cov = num(v.cov), w = num(v.w);
        if (!(A > 0 && coats >= 1 && cov > 0 && w >= 0)) return null;
        const k = 1 + w / 100;
        const top = (A * coats * k) / cov, prim = v.primer === "1" ? (A * k) / cov : 0;
        const cans = (L) => ceil(L / 18) + [" thùng 18 L", " × 18 L pails"][curLang() === "en" ? 1 : 0] + " / " + ceil(L / 5) + [" lon 5 L", " × 5 L cans"][curLang() === "en" ? 1 : 0];
        const rows = [[["Diện tích sơn", "Painted area"], f(A, 2) + " m²"], [["Sơn phủ", "Topcoat"], f(top, 1) + [" lít", " L"][curLang() === "en" ? 1 : 0], true], [["", ""], cans(top)]];
        if (prim) { rows.push([["Sơn lót", "Primer"], f(prim, 1) + [" lít", " L"][curLang() === "en" ? 1 : 0], true]); rows.push([["", ""], cans(prim)]); }
        return { rows, head: f(top + prim, 0) + " L" };
      }
    },
    {
      id: "tiles", tab: "arch",
      title: ["Gạch ốp lát", "Floor & wall tiles"],
      sub: ["Số viên, m² cần mua, số hộp", "Tiles, m² to buy, boxes"],
      ref: ["Hao hụt thông dụng: lát thẳng 3–5%, lát chéo hoặc phòng nhiều góc 8–12%.", "Typical wastage: straight lay 3–5%, diagonal or many corners 8–12%."],
      fields: [
        { k: "A", l: ["Diện tích ốp/lát", "Area"], u: "m²", d: "35" },
        { k: "a", l: ["Kích thước viên a", "Tile size a"], u: "mm", d: "600" },
        { k: "b", l: ["Kích thước viên b", "Tile size b"], u: "mm", d: "600" },
        { k: "j", l: ["Mạch", "Joint"], u: "mm", d: "2" },
        { k: "w", l: ["Hao hụt", "Wastage"], u: "%", d: "5" },
        { k: "box", l: ["m² mỗi hộp", "m² per box"], u: "m²", d: "1.44" }
      ],
      calc(v) {
        const A = num(v.A), a = num(v.a), b = num(v.b), j = num(v.j), w = num(v.w), box = num(v.box);
        if (!(A > 0 && a > 0 && b > 0 && j >= 0 && w >= 0 && box > 0)) return null;
        const per = ((a + j) / 1000) * ((b + j) / 1000);
        const cnt = ceil((A / per) * (1 + w / 100));
        const m2 = cnt * (a / 1000) * (b / 1000);
        return {
          rows: [
            [["Số viên (có hao hụt)", "Tiles (incl. wastage)"], String(cnt), true],
            [["Diện tích gạch cần mua", "Tile area to buy"], f(m2, 2) + " m²"],
            [["Số hộp", "Boxes"], String(ceil(m2 / box)), true]
          ],
          head: cnt + [" viên", " tiles"][curLang() === "en" ? 1 : 0]
        };
      }
    },
    {
      id: "masonry", tab: "arch",
      title: ["Xây tường: gạch & vữa", "Brick wall: bricks & mortar"],
      sub: ["Số viên gạch, khối lượng vữa xây", "Brick count and mortar volume"],
      ref: ["Tính hình học theo kích thước viên và mạch vữa; cấp phối vữa theo định mức vật liệu của Bộ Xây dựng.", "Geometric count from brick and joint sizes; mortar mix per the Ministry of Construction material norms."],
      fields: [
        { k: "L", l: ["Chiều dài tường", "Wall length"], u: "m", d: "10" },
        { k: "H", l: ["Chiều cao tường", "Wall height"], u: "m", d: "3.2" },
        { k: "op", l: ["Trừ cửa", "Less openings"], u: "m²", d: "3" },
        { k: "brick", l: ["Loại gạch", "Brick"], d: "220x105x60", opts: [["220x105x60", ["Gạch 220×105×60 (đặc/ống 2 lỗ)", "220×105×60 brick"]], ["180x80x80", ["Gạch ống 4 lỗ 180×80×80", "4-hole hollow 180×80×80"]], ["390x190x190", ["Gạch block 390×190×190", "Block 390×190×190"]], ["600x200x100", ["Gạch AAC 600×200×100", "AAC 600×200×100"]]] },
        { k: "t", l: ["Chiều dày tường", "Wall thickness"], d: "110", opts: [["100", "100 mm"], ["110", "110 mm"], ["190", "190 mm"], ["200", "200 mm"], ["220", "220 mm"]] },
        { k: "j", l: ["Mạch vữa", "Joint"], u: "mm", d: "10" },
        { k: "w", l: ["Hao hụt gạch", "Brick wastage"], u: "%", d: "2" }
      ],
      calc(v) {
        const A = num(v.L) * num(v.H) - num(v.op), t = num(v.t), j = num(v.j), w = num(v.w);
        const [l, bw, h] = String(v.brick).split("x").map(Number);
        if (!(A > 0 && t > 0 && j >= 0 && w >= 0)) return null;
        const across = Math.max(1, Math.round((t + j) / (bw + j)));
        const perM2 = across / (((l + j) / 1000) * ((h + j) / 1000));
        const cnt = A * perM2;
        const mortar = Math.max(0, A * (t / 1000) - cnt * (l / 1000) * (bw / 1000) * (h / 1000));
        return {
          rows: [
            [["Diện tích tường", "Wall area"], f(A, 2) + " m²"],
            [["Số viên / m²", "Bricks per m²"], f(perM2, 1)],
            [["Tổng số viên (có hao hụt)", "Total bricks (incl. wastage)"], f(ceil(cnt * (1 + w / 100)), 0), true],
            [["Vữa xây", "Masonry mortar"], f(mortar, 3) + " m³", true]
          ],
          status: Math.abs(across * (bw + j) - j - t) > 15 ? ["warn", ["Chiều dày tường không khớp bội số viên gạch đã chọn, kiểm tra lại.", "Wall thickness doesn't match the brick width, check the choice."]] : null,
          head: f(ceil(cnt * (1 + w / 100)), 0) + [" viên", " bricks"][curLang() === "en" ? 1 : 0]
        };
      }
    },
    {
      id: "plaster", tab: "arch",
      title: ["Vữa trát", "Plaster"],
      sub: ["Khối lượng vữa theo diện tích và chiều dày", "Mortar volume by area and thickness"],
      ref: ["Chiều dày trát thông dụng 10–15 mm (trong), 15–20 mm (ngoài).", "Typical plaster thickness 10–15 mm inside, 15–20 mm outside."],
      fields: [
        { k: "A", l: ["Diện tích trát", "Area"], u: "m²", d: "60" },
        { k: "t", l: ["Chiều dày", "Thickness"], u: "mm", d: "15" },
        { k: "w", l: ["Hao hụt", "Wastage"], u: "%", d: "10" }
      ],
      calc(v) {
        const A = num(v.A), t = num(v.t), w = num(v.w);
        if (!(A > 0 && t > 0 && w >= 0)) return null;
        const V = A * (t / 1000) * (1 + w / 100);
        return { rows: [[["Vữa trát", "Plaster mortar"], f(V, 3) + " m³", true]], head: f(V, 2) + " m³" };
      }
    },
    {
      id: "light", tab: "arch",
      title: ["Số đèn theo độ rọi", "Number of luminaires"],
      sub: ["Phương pháp quang thông", "Lumen method"],
      ref: ["Độ rọi duy trì yêu cầu theo TCVN 7114-1:2008 (Ecgônômi – Chiếu sáng nơi làm việc trong nhà). Nhà ở là giá trị thông dụng.", "Maintained illuminance per TCVN 7114-1:2008 (ISO 8995-1, indoor workplaces). Dwellings use common practice values."],
      fields: [
        { k: "S", l: ["Diện tích phòng", "Room area"], u: "m²", d: "40" },
        { k: "E", l: ["Loại phòng (độ rọi)", "Room type (illuminance)"], d: "500", opts: [["500", ["Văn phòng làm việc, phòng họp, bếp công nghiệp (500 lx)", "Office work, meeting room, commercial kitchen (500 lx)"]], ["300", ["Lớp học, khu bán hàng (300 lx)", "Classroom, sales area (300 lx)"]], ["200", ["Nhà vệ sinh, phòng thay đồ (200 lx)", "Toilets, changing rooms (200 lx)"]], ["150", ["Cầu thang (150 lx)", "Stairs (150 lx)"]], ["100", ["Hành lang, sảnh vào, kho (100 lx)", "Corridors, entrance halls, stores (100 lx)"]], ["200h", ["Nhà ở – phòng khách, bếp (thông dụng ~200 lx)", "Home living room, kitchen (common ~200 lx)"]]] },
        { k: "phi", l: ["Quang thông 1 đèn", "Lumens per luminaire"], u: "lm", d: "3600" },
        { k: "W", l: ["Công suất 1 đèn", "Power per luminaire"], u: "W", d: "36" },
        { k: "cu", l: ["Hệ số sử dụng CU", "Utilisation factor CU"], d: "0.6" },
        { k: "mf", l: ["Hệ số duy trì MF", "Maintenance factor MF"], d: "0.8" }
      ],
      calc(v) {
        const S = num(v.S), E = parseFloat(v.E), phi = num(v.phi), W = num(v.W), cu = num(v.cu), mf = num(v.mf);
        if (!(S > 0 && E > 0 && phi > 0 && cu > 0 && mf > 0 && W >= 0)) return null;
        const N = ceil((E * S) / (phi * cu * mf));
        const Eact = (N * phi * cu * mf) / S;
        return {
          rows: [
            [["Số đèn cần", "Luminaires needed"], String(N), true],
            [["Độ rọi đạt được", "Achieved illuminance"], f(Eact, 0) + " lx"],
            [["Mật độ công suất", "Power density"], f((N * W) / S, 1) + " W/m²"]
          ],
          head: N + [" đèn", " luminaires"][curLang() === "en" ? 1 : 0]
        };
      }
    },
    {
      id: "density", tab: "arch",
      title: ["Mật độ xây dựng & hệ số sử dụng đất", "Site coverage & floor area ratio"],
      sub: ["So với mật độ tối đa nhà ở riêng lẻ", "Against the max for individual houses"],
      ref: ["QCVN 01:2021/BXD mục 2.6: mật độ xây dựng thuần tối đa nhà ở riêng lẻ ≤90 m²: 100%, 100: 90%, 200: 70%, 300: 60%, 500: 50%, ≥1 000: 40% (giữa các mốc app nội suy tuyến tính để tham khảo); hệ số sử dụng đất ≤ 7 lần. Quy hoạch chi tiết được duyệt của khu đất được ưu tiên áp dụng.", "QCVN 01:2021/BXD cl. 2.6: max net coverage for individual houses ≤90 m²: 100%, 100: 90%, 200: 70%, 300: 60%, 500: 50%, ≥1,000: 40% (the app interpolates linearly between steps as a guide); floor area ratio ≤ 7. The approved detailed plan for the site prevails."],
      fields: [
        { k: "lot", l: ["Diện tích lô đất", "Lot area"], u: "m²", d: "120" },
        { k: "fp", l: ["Diện tích chiếm đất của công trình", "Building footprint"], u: "m²", d: "100" },
        { k: "gfa", l: ["Tổng diện tích sàn", "Total floor area"], u: "m²", d: "420" }
      ],
      calc(v) {
        const lot = num(v.lot), fp = num(v.fp), gfa = num(v.gfa);
        if (!(lot > 0 && fp >= 0 && gfa >= 0)) return null;
        let max;
        if (lot <= DENSITY[0][0]) max = DENSITY[0][1];
        else if (lot >= DENSITY[DENSITY.length - 1][0]) max = DENSITY[DENSITY.length - 1][1];
        else for (let i = 0; i < DENSITY.length - 1; i++) {
          const [a1, d1] = DENSITY[i], [a2, d2] = DENSITY[i + 1];
          if (lot >= a1 && lot <= a2) { max = d1 + ((d2 - d1) * (lot - a1)) / (a2 - a1); break; }
        }
        const dens = (fp / lot) * 100;
        return {
          rows: [
            [["Mật độ xây dựng", "Site coverage"], f(dens, 1) + " %", true],
            [["Mật độ tối đa (nhà ở riêng lẻ)", "Max coverage (individual house)"], f(max, 1) + " %"],
            [["Hệ số sử dụng đất", "Floor area ratio"], f(gfa / lot, 2) + [" lần", "×"][curLang() === "en" ? 1 : 0], true]
          ],
          status: dens > max + 1e-9 ? ["bad", ["Vượt mật độ tối đa cho lô đất này.", "Exceeds the maximum coverage for this lot."]]
            : gfa / lot > 7 ? ["bad", ["Hệ số sử dụng đất vượt 7 lần.", "Floor area ratio exceeds 7."]]
            : ["ok", ["Trong giới hạn mật độ và hệ số sử dụng đất.", "Within the coverage and floor area ratio limits."]],
          head: f(dens, 0) + "% · " + f(gfa / lot, 1)
        };
      }
    }
  ];

  const DISC = { struct: "Kết cấu", mep: "MEP (Cơ điện)", infra: "Hạ tầng", arch: "Kiến trúc (KTS)" };
  const vals = {};
  const openIds = new Set();
  TOOLS.forEach((tl) => { vals[tl.id] = {}; tl.fields.forEach((fd) => { vals[tl.id][fd.k] = fd.d; }); });

  function fieldHtml(tl, fd) {
    const v = vals[tl.id];
    const id = `tf-${tl.id}-${fd.k}`;
    const label = escapeHtml(tr(fd.l)) + (fd.u ? ` <span style="font-weight:500;">(${escapeHtml(fd.u === "l/người.ngày" && curLang() === "en" ? "l/person/day" : fd.u === "m²/lít/lớp" && curLang() === "en" ? "m²/L/coat" : fd.u)})</span>` : "");
    let ctl;
    // Ô chọn: chữ của lựa chọn hiện tại hiện ở .sel-face (xuống dòng được, không bị cắt); select trong suốt phủ lên trên.
    if (fd.opts) {
      const cur = fd.opts.find(([val]) => String(v[fd.k]) === String(val)) || fd.opts[0];
      ctl = `<div class="sel-box"><select id="${id}" data-k="${fd.k}">${fd.opts.map(([val, lab]) => `<option value="${escapeHtml(val)}" ${String(v[fd.k]) === String(val) ? "selected" : ""}>${escapeHtml(tr(lab))}</option>`).join("")}</select><div class="sel-face" aria-hidden="true">${escapeHtml(tr(cur[1]))}</div></div>`;
    }
    else if (fd.area) ctl = `<textarea id="${id}" data-k="${fd.k}" style="min-height:120px; font-variant-numeric:tabular-nums;" spellcheck="false">${escapeHtml(v[fd.k])}</textarea>`;
    else ctl = `<input class="input" id="${id}" data-k="${fd.k}" type="text" inputmode="decimal" autocomplete="off" value="${escapeHtml(v[fd.k])}" />`;
    const wide = fd.opts || fd.area;
    return `<div class="field" data-fk="${fd.k}" style="${wide ? "grid-column:1 / -1;" : ""}"><label for="${id}">${label}</label>${ctl}</div>`;
  }

  function resultHtml(tl) {
    let r;
    try { r = tl.calc(vals[tl.id]); } catch { r = null; }
    if (!r) return `<div class="tool-status bad">${escapeHtml(t("tool.invalid"))}</div>`;
    const rows = r.rows.map(([l, val, strong]) => `<button class="res-row" type="button" data-copy="${escapeHtml(val)}"><span>${escapeHtml(tr(l))}</span>${strong ? `<strong>${escapeHtml(val)}</strong>` : `<span style="color:var(--text); font-variant-numeric:tabular-nums;">${escapeHtml(val)}</span>`}</button>`).join("");
    return (rows ? `<div class="tool-res">${rows}</div>` : "") + (r.status ? `<div class="tool-status ${r.status[0]}">${escapeHtml(tr(r.status[1]))}</div>` : "");
  }

  function updateVisibility(tl, card) {
    tl.fields.forEach((fd) => {
      const el = card.querySelector(`[data-fk="${fd.k}"]`);
      if (el) el.hidden = !!(fd.show && !fd.show(vals[tl.id]));
    });
  }

  function render() {
    ["struct", "mep", "infra", "arch"].forEach((tab) => {
      const pane = document.getElementById("toolsPane-" + tab);
      if (!pane) return;
      pane.innerHTML = TOOLS.filter((tl) => tl.tab === tab).map((tl) => `
        <details class="tool" data-tool="${tl.id}" ${openIds.has(tl.id) ? "open" : ""}>
          <summary><span>${escapeHtml(tr(tl.title))}<span class="tool-sub">${escapeHtml(tr(tl.sub))}</span></span></summary>
          <div class="tool-body">
            <div class="grid-2">${tl.fields.map((fd) => fieldHtml(tl, fd)).join("")}</div>
            <div class="tool-out">${resultHtml(tl)}</div>
            ${tl.ref ? `<div class="tool-ref">📘 ${escapeHtml(tr(tl.ref))}</div>` : ""}
            <div class="grid-2">
              <button class="secondary-btn" type="button" data-act="copy">${escapeHtml(t("tool.copy"))}</button>
              <button class="primary-btn" type="button" data-act="save">${escapeHtml(t("tool.save"))}</button>
            </div>
            <div class="disclaimer">${escapeHtml(t("tool.disclaimer"))}</div>
          </div>
        </details>`).join("");
      pane.querySelectorAll("details.tool").forEach((card) => {
        const tl = TOOLS.find((x) => x.id === card.dataset.tool);
        updateVisibility(tl, card);
        card.addEventListener("toggle", () => { if (card.open) openIds.add(tl.id); else openIds.delete(tl.id); });
        const out = card.querySelector(".tool-out");
        const bindCopy = () => out.querySelectorAll("[data-copy]").forEach((b) => { b.onclick = () => window.labCopyText(b.dataset.copy.replace(/ /g, " ")); });
        bindCopy();
        card.querySelectorAll("[data-k]").forEach((el) => {
          const h = () => {
            vals[tl.id][el.dataset.k] = el.value;
            if (el.tagName === "SELECT" && el.nextElementSibling && el.selectedIndex >= 0) el.nextElementSibling.textContent = el.options[el.selectedIndex].text;
            updateVisibility(tl, card); out.innerHTML = resultHtml(tl); bindCopy();
          };
          el.addEventListener(el.tagName === "SELECT" ? "change" : "input", h);
        });
        card.querySelector('[data-act="copy"]').onclick = () => window.labCopyText(summaryText(tl).join("\n"));
        card.querySelector('[data-act="save"]').onclick = () => saveAsNote(tl);
      });
    });
  }

  function inputLines(tl) {
    const v = vals[tl.id];
    return tl.fields.filter((fd) => !(fd.show && !fd.show(v))).map((fd) => {
      let val = v[fd.k];
      if (fd.opts) { const o = fd.opts.find(([x]) => String(x) === String(val)); val = o ? tr(o[1]) : val; }
      if (fd.area) val = String(val).split(/\n+/).filter(Boolean).join(" ; ");
      return `${tr(fd.l)}: ${String(val).replace(/ /g, " ")}${fd.u && !fd.opts ? " " + fd.u : ""}`;
    });
  }
  function resultLines(tl) {
    let r; try { r = tl.calc(vals[tl.id]); } catch { r = null; }
    if (!r) return null;
    return { r, lines: r.rows.map(([l, val]) => (tr(l) ? tr(l) + ": " : "") + String(val).replace(/ /g, " ")) };
  }
  function summaryText(tl) {
    const res = resultLines(tl);
    return [tr(tl.title), ...inputLines(tl).map((x) => "• " + x), ...(res ? res.lines.map((x) => "→ " + x) : []), ...(res && res.r.status ? [tr(res.r.status[1])] : [])];
  }

  async function saveAsNote(tl) {
    const res = resultLines(tl);
    if (!res) { showToast(t("tool.invalid")); return; }
    if (!state.isPro && state.notes.length >= 10) { showToast(t("create.limit")); if (IS_IOS_APP) openPaywall(); return; }
    const head = res.r.head ? String(res.r.head).replace(/ /g, " ") : "";
    state.notes.unshift({
      id: "note-tool-" + Date.now(),
      title: tr(tl.title) + (head ? " – " + head : ""),
      discipline: DISC[tl.tab], context: "Khảo sát hiện trường", project: "",
      pinned: false, createdAt: new Date().toISOString(),
      summary: [t("tool.inputs") + ": " + inputLines(tl).join("; "), t("tool.results") + ": " + res.lines.join("; ")],
      decisions: res.r.status ? [tr(res.r.status[1])] : [],
      blockers: res.r.status && res.r.status[0] === "bad" ? [tr(res.r.status[1])] : [],
      steps: [],
      references: tl.ref ? [tr(tl.ref)] : [],
      tasks: [{ id: "t-tool-" + Date.now(), title: t("tool.task"), done: false }],
      photos: [],
      rawText: summaryText(tl).join("\n"),
      sourceFiles: []
    });
    await saveState();
    closeModal("calcModal");
    renderNotes();
    showToast(t("tool.saved"));
  }

  window.LAB_TOOLS = TOOLS;
  window.labToolsRender = render;
})();

/* Plumbiqo — Thư viện tra nhanh cho KTS & công trường: bảng màu, vật liệu, kích thước chuẩn (phần 6).
   Nạp TRƯỚC script chính. Chuỗi giao diện vào window.LAB_I18N (khóa "lib."); dữ liệu song ngữ nằm ngay trong mảng.
   Số liệu là giá trị tham khảo / thông dụng. Chỉ các mục ghi "QCVN 10:2024/BXD" là trích quy chuẩn
   (QCVN 10:2024/BXD hiệu lực từ 01/02/2025, thay QCVN 10:2014/BXD). */
(function () {
  const L = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(L.vi, {
    "lib.title": "Thư viện",
    "lib.sec.colors": "Bảng màu",
    "lib.sec.materials": "Vật liệu",
    "lib.sec.dims": "Kích thước chuẩn",
    "lib.search": "Tìm trong mục này…",
    "lib.ral": "Màu RAL Classic thông dụng",
    "lib.palettes": "Bảng phối màu gợi ý",
    "lib.colorNote": "Màu trên màn hình chỉ gần đúng. Luôn đối chiếu quạt màu / mẫu sơn thật trước khi chốt.",
    "lib.tapCopy": "Chạm vào một mục để sao chép.",
    "lib.matNote": "Quy cách và khối lượng riêng là giá trị tham khảo, thay đổi theo nhà sản xuất. Kiểm tra catalogue và hồ sơ thiết kế.",
    "lib.dimNote": "Giá trị \"thông dụng\" là kinh nghiệm thực tế, không phải quy chuẩn. Mục có ghi QCVN 10:2024/BXD là yêu cầu tối thiểu về tiếp cận sử dụng (hiệu lực từ 01/02/2025).",
    "lib.common": "thông dụng",
    "lib.ref": "tham khảo",
    "lib.empty": "Không tìm thấy mục phù hợp.",
    "lib.weight": "Khối lượng riêng",
    "lib.spec": "Quy cách"
  });
  Object.assign(L.en, {
    "lib.title": "Library",
    "lib.sec.colors": "Colours",
    "lib.sec.materials": "Materials",
    "lib.sec.dims": "Standard sizes",
    "lib.search": "Search this section…",
    "lib.ral": "Common RAL Classic colours",
    "lib.palettes": "Suggested palettes",
    "lib.colorNote": "On-screen colours are approximate. Always check a physical fan deck / paint sample before approving.",
    "lib.tapCopy": "Tap an item to copy it.",
    "lib.matNote": "Sizes and unit weights are typical reference values and vary by manufacturer. Check the catalogue and the design documents.",
    "lib.dimNote": "\"Common\" values are everyday practice, not code requirements. Items marked QCVN 10:2024/BXD are minimum accessibility requirements (in force from 01/02/2025).",
    "lib.common": "common",
    "lib.ref": "reference",
    "lib.empty": "No matching items.",
    "lib.weight": "Unit weight",
    "lib.spec": "Size / spec"
  });

  /* ---------- Màu RAL Classic (hex sRGB gần đúng) ---------- */
  const RAL = [
    ["9010", "#F1ECE1", "Trắng tinh", "Pure white"],
    ["9016", "#F1F0EA", "Trắng giao thông", "Traffic white"],
    ["9001", "#E9E0D2", "Trắng kem", "Cream"],
    ["1013", "#E3D9C6", "Trắng ngà (hàu)", "Oyster white"],
    ["1015", "#E6D2B5", "Ngà nhạt", "Light ivory"],
    ["1001", "#D0B084", "Be", "Beige"],
    ["1023", "#F7B500", "Vàng giao thông", "Traffic yellow"],
    ["2004", "#E25303", "Cam tươi", "Pure orange"],
    ["3000", "#A72920", "Đỏ lửa", "Flame red"],
    ["3009", "#6D342D", "Đỏ ô-xít (đỏ gạch)", "Oxide red"],
    ["5010", "#13447C", "Xanh lam đậm", "Gentian blue"],
    ["5015", "#2874B2", "Xanh da trời", "Sky blue"],
    ["6005", "#114232", "Xanh rêu", "Moss green"],
    ["6021", "#87A180", "Xanh lá nhạt", "Pale green"],
    ["7035", "#CBD0CC", "Xám nhạt", "Light grey"],
    ["7040", "#9DA3A6", "Xám cửa sổ", "Window grey"],
    ["7037", "#7D7F7D", "Xám bụi", "Dusty grey"],
    ["7012", "#575D5E", "Xám bazan", "Basalt grey"],
    ["7024", "#474A50", "Xám graphite", "Graphite grey"],
    ["7016", "#383E42", "Xám than (anthracite)", "Anthracite grey"],
    ["9006", "#A1A1A0", "Nhôm trắng (bạc)", "White aluminium"],
    ["9007", "#878581", "Nhôm xám", "Grey aluminium"],
    ["8017", "#45302B", "Nâu sô-cô-la", "Chocolate brown"],
    ["9005", "#0A0A0D", "Đen tuyền", "Jet black"]
  ];

  /* ---------- Bảng phối màu gợi ý (nội dung tự xây dựng) ---------- */
  const R = {
    wall: ["Tường chính", "Main walls"], accent: ["Điểm nhấn", "Accent"], wood: ["Gỗ / sàn", "Timber / floor"],
    metal: ["Kim loại / khung", "Metal / frames"], roof: ["Mái / trần", "Roof / ceiling"], wall2: ["Tường phụ", "Secondary walls"],
    stone: ["Đá / nền", "Stone / base"], plant: ["Cây xanh / phụ kiện", "Planting / fittings"], trim: ["Viền / phào", "Trim / mouldings"]
  };
  const PALETTES = [
    ["Nhiệt đới hiện đại", "Modern tropical", [["#F2EEE6", "wall"], ["#D9CBB5", "wall2"], ["#8B5E3C", "wood"], ["#3E5641", "plant"], ["#2F2F2F", "metal"]]],
    ["Đông Dương (Indochine)", "Indochine", [["#F3E9D2", "wall"], ["#E6C86E", "accent"], ["#5A3A22", "wood"], ["#1F5C4D", "trim"], ["#1C1C1C", "metal"]]],
    ["Tối giản ấm", "Warm minimal", [["#F6F3EE", "wall"], ["#E4DDD3", "wall2"], ["#C9A982", "wood"], ["#9A9187", "stone"], ["#4B4844", "metal"]]],
    ["Công nghiệp", "Industrial", [["#D6D3CE", "wall"], ["#8C8A86", "stone"], ["#9C5A3C", "accent"], ["#6B4A35", "wood"], ["#2B2D2F", "metal"]]],
    ["Ven biển", "Coastal", [["#FAF8F3", "wall"], ["#CFE0E3", "wall2"], ["#2E6F8E", "accent"], ["#D8C3A5", "wood"], ["#7A8B8F", "roof"]]],
    ["Nhà phố hiện đại", "Modern townhouse", [["#EDEDEB", "wall"], ["#B9B6B0", "stone"], ["#A0764F", "wood"], ["#383E42", "metal"], ["#5C6B73", "roof"]]]
  ];

  /* ---------- Vật liệu: [vi tên, en tên, vi quy cách, en quy cách, khối lượng riêng (chuỗi trung tính)] ---------- */
  const MATERIALS = [
    ["Bê tông cốt thép", "Reinforced concrete", "Sàn, dầm, cột đổ tại chỗ", "Cast-in-situ slabs, beams, columns", "≈ 2 500 kg/m³"],
    ["Bê tông thường (không cốt thép)", "Plain concrete", "Lót móng, nền", "Blinding, ground slabs", "≈ 2 300–2 400 kg/m³"],
    ["Gạch đặc đất sét nung", "Solid fired clay brick", "220×105×60 mm (≈ 55–60 viên/m² tường 110)", "220×105×60 mm (≈ 55–60 bricks/m² of 110 wall)", ["≈ 1 800 kg/m³ (khối xây)", "≈ 1,800 kg/m³ (masonry)"]],
    ["Gạch ống / gạch rỗng 2–4 lỗ", "Hollow clay brick (2–4 holes)", "80×80×180, 95×135×190, 220×105×60 mm", "80×80×180, 95×135×190, 220×105×60 mm", ["≈ 1 300–1 500 kg/m³ (khối xây)", "≈ 1,300–1,500 kg/m³ (masonry)"]],
    ["Gạch block bê tông", "Concrete block", "390×190×190, 390×100×190 mm", "390×190×190, 390×100×190 mm", "≈ 1 600–2 000 kg/m³"],
    ["Gạch bê tông khí chưng áp (AAC)", "Autoclaved aerated concrete (AAC)", "600×200×(75–200) mm", "600×200×(75–200) mm", "≈ 500–800 kg/m³"],
    ["Vữa xi măng cát", "Cement–sand mortar", "Xây mạch 10 mm, trát dày 15–20 mm", "Bed joints 10 mm, render 15–20 mm", "≈ 1 800 kg/m³"],
    ["Thép xây dựng", "Structural / reinforcing steel", "Thanh vằn Ø10–Ø32 dài 11,7 m; kg/m ≈ 0,00617×d²", "Rebar Ø10–Ø32 in 11.7 m bars; kg/m ≈ 0.00617×d²", "7 850 kg/m³"],
    ["Nhôm định hình", "Aluminium profiles", "Hệ cửa, vách kính", "Window/door and curtain-wall systems", "≈ 2 700 kg/m³"],
    ["Kính xây dựng", "Building glass", "Dày 5, 6, 8, 10, 12 mm; kính hộp 5+9A+5…", "5, 6, 8, 10, 12 mm; IGU e.g. 5+9A+5", ["≈ 2 500 kg/m³ (≈ 2,5 kg/m² mỗi mm dày)", "≈ 2,500 kg/m³ (≈ 2.5 kg/m² per mm)"]],
    ["Tấm thạch cao", "Gypsum board", "1 200×2 400 mm, dày 9 / 12,7 / 15,9 mm", "1,200×2,400 mm, 9 / 12.7 / 15.9 mm thick", ["≈ 7–11 kg/m² (tấm 9–12,7 mm)", "≈ 7–11 kg/m² (9–12.7 mm boards)"]],
    ["Tấm xi măng sợi (Cemboard)", "Fibre-cement board", "1 220×2 440 mm, dày 6–20 mm", "1,220×2,440 mm, 6–20 mm thick", "≈ 1 300–1 500 kg/m³"],
    ["Xi măng bao", "Bagged cement", "Bao 50 kg (≈ 0,036 m³ xốp)", "50 kg bag (≈ 0.036 m³ loose)", ["≈ 1 300–1 400 kg/m³ (xốp)", "≈ 1,300–1,400 kg/m³ (loose)"]],
    ["Cát xây dựng", "Building sand", "Cát vàng (bê tông), cát đen/mịn (xây trát)", "Coarse sand (concrete), fine sand (masonry, render)", ["≈ 1 400–1 600 kg/m³ (xốp)", "≈ 1,400–1,600 kg/m³ (loose)"]],
    ["Đá dăm", "Crushed stone", "1×2, 2×4, 4×6 cm; đá mi, đá 0×4", "1×2, 2×4, 4×6 cm; stone dust, 0×4 base", ["≈ 1 400–1 600 kg/m³ (xốp)", "≈ 1,400–1,600 kg/m³ (loose)"]],
    ["Gạch ceramic / porcelain", "Ceramic / porcelain tiles", "300×300, 300×600, 400×400, 600×600, 800×800, 600×1 200 mm", "300×300, 300×600, 400×400, 600×600, 800×800, 600×1,200 mm", ["≈ 20–25 kg/m² (dày 9–11 mm)", "≈ 20–25 kg/m² (9–11 mm thick)"]],
    ["Đá granite / marble ốp lát", "Granite / marble slabs", "Dày 18–20 mm (lát), 20–30 mm (ốp, bậc)", "18–20 mm (floors), 20–30 mm (cladding, treads)", "≈ 2 600–2 800 kg/m³"],
    ["Gỗ tự nhiên / gỗ công nghiệp", "Timber / engineered wood", "Gỗ nhóm, MDF, HDF, plywood 9–25 mm", "Hardwood, MDF, HDF, plywood 9–25 mm", "≈ 500–900 kg/m³"],
    ["Tôn sóng mạ màu", "Colour-coated corrugated sheet", "Khổ hữu dụng ≈ 1 000–1 070 mm, dày 0,35–0,50 mm", "Effective width ≈ 1,000–1,070 mm, 0.35–0.50 mm", ["≈ 3,5–5 kg/m²", "≈ 3.5–5 kg/m²"]],
    ["Ống nhựa PPR (cấp nước)", "PPR pipe (water supply)", "Ø20, 25, 32, 40, 50, 63, 75, 90, 110 mm", "Ø20, 25, 32, 40, 50, 63, 75, 90, 110 mm", "—"],
    ["Ống nhựa uPVC (thoát nước)", "uPVC pipe (drainage)", "Ø42, 60, 90, 114, 140, 168, 200 mm", "Ø42, 60, 90, 114, 140, 168, 200 mm", "—"],
    ["Sơn nước nội / ngoại thất", "Interior / exterior emulsion paint", "Định mức phủ ≈ 8–12 m²/lít/lớp; 1 lớp lót + 2 lớp phủ", "Coverage ≈ 8–12 m²/litre/coat; 1 primer + 2 finish coats", "—"]
  ];

  /* ---------- Kích thước chuẩn: nhóm → mục [vi, en, giá trị vi, giá trị en, nguồn ("common" | "QCVN 10:2024/BXD, mục x")] ---------- */
  const Q = (c) => "QCVN 10:2024/BXD, " + c;
  const DIMS = [
    ["Cửa", "Doors", [
      ["Cửa đi chính nhà ở", "Main entrance door (house)", "rộng 900–1 400 mm (1–2 cánh), cao 2 200–2 400 mm", "900–1,400 mm wide (1–2 leaves), 2,200–2,400 mm high", "common"],
      ["Cửa phòng ngủ / phòng làm việc", "Bedroom / study door", "rộng 800–900 mm, cao 2 100–2 200 mm", "800–900 mm wide, 2,100–2,200 mm high", "common"],
      ["Cửa WC", "WC door", "rộng 700–800 mm, cao 2 000–2 100 mm", "700–800 mm wide, 2,000–2,100 mm high", "common"],
      ["Cửa sổ", "Window", "bệ cửa cao 800–1 000 mm, cao cửa 1 200–1 600 mm", "sill 800–1,000 mm, window height 1,200–1,600 mm", "common"],
      ["Cửa ra vào công trình (tiếp cận)", "Building entrance door (accessible)", "rộng thông thủy ≥ 900 mm", "clear width ≥ 900 mm", Q("mục 2.3.1")],
      ["Cửa phòng chức năng bên trong (tiếp cận)", "Doors to rooms inside (accessible)", "rộng thông thủy ≥ 800 mm", "clear width ≥ 800 mm", Q("mục 2.3.1")],
      ["Khoảng trống trước và sau cửa (tiếp cận)", "Clear space before/after doors (accessible)", "≥ 1 400 × 1 400 mm", "≥ 1,400 × 1,400 mm", Q("mục 2.3.2")]
    ]],
    ["Cầu thang & đường dốc", "Stairs & ramps", [
      ["Chiều cao bậc (nhà ở)", "Riser height (housing)", "150–175 mm", "150–175 mm", "common"],
      ["Chiều rộng mặt bậc", "Tread depth", "250–300 mm", "250–300 mm", "common"],
      ["Quy tắc bước chân", "Step comfort rule", "2h + b = 600–640 mm", "2h + b = 600–640 mm", "common"],
      ["Chiều rộng vế thang nhà ở", "Stair flight width (house)", "900–1 200 mm", "900–1,200 mm", "common"],
      ["Chiều cao lan can / tay vịn cầu thang", "Stair handrail height", "900–1 000 mm", "900–1,000 mm", "common"],
      ["Bậc tiếp cận (người khuyết tật)", "Accessible steps", "cao bậc ≤ 150 mm, mặt bậc ≥ 300 mm", "riser ≤ 150 mm, tread ≥ 300 mm", Q("mục 2.2.5")],
      ["Đường dốc tiếp cận: độ dốc", "Accessible ramp: slope", "≤ 1:12", "≤ 1:12", Q("mục 2.2.3")],
      ["Đường dốc tiếp cận: chiều rộng", "Accessible ramp: width", "rộng thông thủy ≥ 1 200 mm", "clear width ≥ 1,200 mm", Q("mục 2.2.3")],
      ["Đường dốc tiếp cận: chiều dài & chiếu nghỉ", "Accessible ramp: length & landings", "mỗi đoạn ≤ 9 000 mm, quá thì có chiếu nghỉ dài ≥ 1 400 mm; đầu và cuối dốc trống ≥ 1 400 × 1 400 mm", "each run ≤ 9,000 mm, then a landing ≥ 1,400 mm long; 1,400 × 1,400 mm clear at top and bottom", Q("mục 2.2.3")],
      ["Tay vịn đường dốc", "Ramp handrails", "cao 900 mm (tay vịn dưới 700 mm), kéo dài ≥ 300 mm ở hai đầu", "900 mm high (lower rail 700 mm), extending ≥ 300 mm at both ends", Q("mục 2.2.4")]
    ]],
    ["WC", "WC / bathroom", [
      ["Buồng WC nhỏ nhất (có xí bệt)", "Smallest WC cubicle (with WC pan)", "≈ 900 × 1 200 mm (cửa mở ra ngoài)", "≈ 900 × 1,200 mm (door opening outwards)", "common"],
      ["Khoảng trống trước bệ xí", "Clear space in front of WC pan", "≥ 600 mm (thoải mái 750–800 mm)", "≥ 600 mm (comfortable 750–800 mm)", "common"],
      ["Tâm bệ xí đến tường bên", "WC centreline to side wall", "≥ 400 mm", "≥ 400 mm", "common"],
      ["Chiều cao lavabo", "Washbasin height", "800–850 mm", "800–850 mm", "common"],
      ["Chiều cao tiểu nam (mép)", "Urinal rim height", "500–600 mm", "500–600 mm", "common"],
      ["Vòi sen", "Shower head", "cao 2 000–2 100 mm; khu tắm ≥ 800 × 800 mm", "2,000–2,100 mm high; shower area ≥ 800 × 800 mm", "common"],
      ["WC tiếp cận: không gian tại bệ xí", "Accessible WC: space at WC pan", "thông thủy ≥ 1 400 × 1 400 mm", "clear ≥ 1,400 × 1,400 mm", Q("mục 2.5.5.4")],
      ["WC tiếp cận: cửa", "Accessible WC: door", "rộng thông thủy ≥ 800 mm; cửa mở vào không lấn không gian bệ xí", "clear width ≥ 800 mm; an inward door must not reduce the WC space", Q("mục 2.5.5.5")],
      ["WC tiếp cận: số lượng (công trình công cộng)", "Accessible WC: number (public buildings)", "ít nhất 1 phòng và ≥ 5 % tổng số phòng vệ sinh", "at least 1 and ≥ 5 % of all WCs", Q("mục 2.5.5.1")]
    ]],
    ["Bếp", "Kitchen", [
      ["Mặt bếp (bàn bếp dưới)", "Base worktop", "cao 850–900 mm, sâu 600 mm", "850–900 mm high, 600 mm deep", "common"],
      ["Tủ bếp trên", "Wall cabinets", "sâu 300–350 mm, cách mặt bếp 600–750 mm", "300–350 mm deep, 600–750 mm above worktop", "common"],
      ["Lối đi giữa hai dãy bếp", "Aisle between two runs", "1 000–1 200 mm", "1,000–1,200 mm", "common"],
      ["Máy hút mùi trên bếp nấu", "Cooker hood above hob", "650–750 mm", "650–750 mm", "common"],
      ["Bàn ăn", "Dining table", "cao 750 mm; 600 mm chiều dài cho mỗi người", "750 mm high; 600 mm length per person", "common"]
    ]],
    ["Phòng ngủ & nội thất", "Bedroom & furniture", [
      ["Giường đôi", "Double bed", "1 600 × 2 000 mm (queen), 1 800 × 2 000 mm (king)", "1,600 × 2,000 mm (queen), 1,800 × 2,000 mm (king)", "common"],
      ["Giường đơn", "Single bed", "900–1 200 × 2 000 mm", "900–1,200 × 2,000 mm", "common"],
      ["Lối đi quanh giường", "Clearance around bed", "≥ 600 mm", "≥ 600 mm", "common"],
      ["Tủ quần áo", "Wardrobe", "sâu 550–600 mm, cao 2 000–2 400 mm", "550–600 mm deep, 2,000–2,400 mm high", "common"],
      ["Bàn làm việc", "Desk", "cao 720–750 mm, sâu 500–600 mm", "720–750 mm high, 500–600 mm deep", "common"],
      ["Ghế sofa", "Sofa", "sâu 800–950 mm, cao ngồi 400–450 mm", "800–950 mm deep, 400–450 mm seat height", "common"],
      ["Chiều cao ổ cắm / công tắc", "Socket / switch height", "ổ cắm 300–400 mm, công tắc 1 200–1 400 mm", "sockets 300–400 mm, switches 1,200–1,400 mm", "common"]
    ]],
    ["Đỗ xe", "Parking", [
      ["Chỗ đỗ ô tô con", "Car parking bay", "2 500 × 5 000 mm", "2,500 × 5,000 mm", "common"],
      ["Lối xe chạy giữa hai dãy đỗ vuông góc", "Aisle between 90° bays", "≈ 6 000 mm", "≈ 6,000 mm", "common"],
      ["Chỗ đỗ xe máy", "Motorbike bay", "≈ 700–900 × 2 000 mm", "≈ 700–900 × 2,000 mm", "common"],
      ["Chiều cao thông thủy tầng hầm đỗ xe con", "Clear height of car park level", "≥ 2 200 mm (thoải mái 2 400 mm+)", "≥ 2,200 mm (comfortable 2,400 mm+)", "common"],
      ["Bán kính quay xe con (mép trong)", "Car turning radius (inner)", "≈ 3 000–3 500 mm", "≈ 3,000–3,500 mm", "common"]
    ]]
  ];

  /* ---------- Trạng thái & tiện ích ---------- */
  let section = "colors";
  let query = "";
  const fold = (s) => String(s || "").toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const isEn = () => (typeof curLang === "function" ? curLang() : "vi") === "en";
  const pick = (vi, en) => (isEn() ? en : vi);
  const match = (...parts) => !query || fold(parts.join(" ")).includes(fold(query));
  const copy = (s) => { if (window.labCopyText) window.labCopyText(s); };

  function injectStyle() {
    if (document.getElementById("labLibStyle")) return;
    const st = document.createElement("style");
    st.id = "labLibStyle";
    st.textContent = `
      .lib-search { margin-bottom: 10px; }
      .lib-swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; }
      .lib-sw { text-align: left; background: var(--bg); border: 1px solid var(--border); border-radius: 11px; padding: 0; overflow: hidden; color: var(--text); }
      .lib-sw-chip { height: 46px; border-bottom: 1px solid var(--border); }
      .lib-sw-txt { padding: 5px 7px 6px; font-size: 11.5px; line-height: 1.3; }
      .lib-sw-txt b { display: block; font-size: 12px; }
      .lib-sw-txt span { color: var(--text-muted); }
      .lib-pal { background: var(--bg); border: 1px solid var(--border); border-radius: 11px; padding: 8px; margin-bottom: 8px; }
      .lib-pal-name { font-size: 13px; font-weight: 700; margin-bottom: 6px; }
      .lib-pal-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
      .lib-pal-c { padding: 0; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--bg-secondary); color: var(--text); text-align: left; }
      .lib-pal-c i { display: block; height: 34px; }
      .lib-pal-c span { display: block; font-size: 10px; line-height: 1.2; padding: 3px 4px 1px; color: var(--text-muted); min-height: 27px; overflow-wrap: anywhere; }
      .lib-pal-c b { display: block; font-size: 10px; padding: 0 4px 3px; color: var(--text); font-weight: 600; }
      .lib-row { display: block; width: 100%; text-align: left; background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 9px 11px; margin-bottom: 6px; color: var(--text); }
      .lib-row-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
      .lib-row-name { font-size: 13.5px; font-weight: 600; }
      .lib-row-val { font-size: 13px; margin-top: 3px; }
      .lib-row-sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
      .lib-tag { flex-shrink: 0; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 5px; white-space: nowrap;
        background: var(--bg-secondary); color: var(--text-muted); border: 1px solid var(--border); }
      .lib-tag.qc { background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--text); border-color: transparent; }
      .lib-group { font-size: 11.5px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.3px; margin: 12px 0 6px; }
      .lib-group:first-child { margin-top: 0; }
    `;
    document.head.appendChild(st);
  }

  function renderColors() {
    const ral = RAL.filter(([code, hex, vi, en]) => match("RAL", code, hex, vi, en));
    const pals = PALETTES.map(([vi, en, cols]) => {
      const nameHit = match(vi, en);
      const shown = cols.filter(([hex, role]) => nameHit || match(hex, R[role][0], R[role][1]));
      return shown.length ? [vi, en, nameHit ? cols : shown] : null;
    }).filter(Boolean);
    if (!ral.length && !pals.length) return `<div class="card-meta">${escapeHtml(t("lib.empty"))}</div>`;
    let h = "";
    if (ral.length) {
      h += `<div class="lib-group">${escapeHtml(t("lib.ral"))}</div><div class="lib-swatches">` +
        ral.map(([code, hex, vi, en]) => `
          <button class="lib-sw" data-copy="${escapeHtml(`RAL ${code} ${hex}`)}">
            <div class="lib-sw-chip" style="background:${hex};"></div>
            <div class="lib-sw-txt"><b>RAL ${code}</b>${escapeHtml(pick(vi, en))}<br /><span>${hex}</span></div>
          </button>`).join("") + `</div>`;
    }
    if (pals.length) {
      h += `<div class="lib-group" style="margin-top:14px;">${escapeHtml(t("lib.palettes"))}</div>` +
        pals.map(([vi, en, cols]) => `
          <div class="lib-pal">
            <div class="lib-pal-name">${escapeHtml(pick(vi, en))}</div>
            <div class="lib-pal-row">${cols.map(([hex, role]) => `
              <button class="lib-pal-c" data-copy="${hex}" title="${escapeHtml(pick(R[role][0], R[role][1]))}">
                <i style="background:${hex};"></i><span>${escapeHtml(pick(R[role][0], R[role][1]))}</span><b>${hex}</b>
              </button>`).join("")}</div>
          </div>`).join("");
    }
    return h + `<div class="disclaimer">${escapeHtml(t("lib.colorNote"))} ${escapeHtml(t("lib.tapCopy"))}</div>`;
  }

  function renderMaterials() {
    const rows = MATERIALS.filter((m) => match(...m.flat()));
    if (!rows.length) return `<div class="card-meta">${escapeHtml(t("lib.empty"))}</div>`;
    return rows.map(([nv, ne, sv, se, w]) => {
      const name = pick(nv, ne), spec = pick(sv, se);
      const wTxt = Array.isArray(w) ? pick(w[0], w[1]) : (isEn() ? w.replace(/(\d) (\d{3})/g, "$1,$2") : w);
      const copyTxt = `${name}: ${spec}${w !== "—" ? "; " + wTxt : ""}`;
      return `
        <button class="lib-row" data-copy="${escapeHtml(copyTxt)}">
          <div class="lib-row-top"><span class="lib-row-name">${escapeHtml(name)}</span><span class="lib-tag">${escapeHtml(t("lib.ref"))}</span></div>
          <div class="lib-row-val">${escapeHtml(spec)}</div>
          ${w !== "—" ? `<div class="lib-row-sub">${escapeHtml(t("lib.weight"))}: ${escapeHtml(wTxt)}</div>` : ""}
        </button>`;
    }).join("") + `<div class="disclaimer">${escapeHtml(t("lib.matNote"))} ${escapeHtml(t("lib.tapCopy"))}</div>`;
  }

  function renderDims() {
    let any = false;
    const h = DIMS.map(([gv, ge, items]) => {
      const groupHit = match(gv, ge);
      const rows = items.filter((it) => groupHit || match(...it));
      if (!rows.length) return "";
      any = true;
      return `<div class="lib-group">${escapeHtml(pick(gv, ge))}</div>` + rows.map(([nv, ne, vv, ve, src]) => {
        const name = pick(nv, ne), val = pick(vv, ve);
        const isQc = src !== "common";
        const srcTxt = isQc && isEn() ? src.replace("mục", "cl.") : src;
        const tag = isQc ? srcTxt : t("lib.common");
        return `
          <button class="lib-row" data-copy="${escapeHtml(`${name}: ${val}${isQc ? " (" + srcTxt + ")" : ""}`)}">
            <div class="lib-row-top"><span class="lib-row-name">${escapeHtml(name)}</span><span class="lib-tag ${isQc ? "qc" : ""}">${escapeHtml(tag)}</span></div>
            <div class="lib-row-val">${escapeHtml(val)}</div>
          </button>`;
      }).join("");
    }).join("");
    if (!any) return `<div class="card-meta">${escapeHtml(t("lib.empty"))}</div>`;
    return h + `<div class="disclaimer">${escapeHtml(t("lib.dimNote"))} ${escapeHtml(t("lib.tapCopy"))}</div>`;
  }

  function renderBody(container) {
    const body = container.querySelector(".lib-body");
    if (!body) return;
    body.innerHTML = section === "colors" ? renderColors() : section === "materials" ? renderMaterials() : renderDims();
    body.querySelectorAll("[data-copy]").forEach((b) => { b.onclick = () => copy(b.dataset.copy); });
  }

  window.labLibraryRender = function (container) {
    if (!container) return;
    injectStyle();
    const secs = ["colors", "materials", "dims"];
    container.innerHTML = `
      <div class="chip-row lib-tabs">${secs.map((s) => `<button class="chip ${s === section ? "active" : ""}" data-lib-sec="${s}">${escapeHtml(t("lib.sec." + s))}</button>`).join("")}</div>
      <input type="search" class="input lib-search" placeholder="${escapeHtml(t("lib.search"))}" value="${escapeHtml(query)}" />
      <div class="lib-body"></div>`;
    container.querySelectorAll("[data-lib-sec]").forEach((b) => {
      b.onclick = () => { section = b.dataset.libSec; query = ""; window.labLibraryRender(container); };
    });
    const inp = container.querySelector(".lib-search");
    inp.oninput = () => { query = inp.value; renderBody(container); };
    renderBody(container);
  };
})();

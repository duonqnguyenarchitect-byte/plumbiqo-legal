/* Plumbiqo — "Tra nhanh": các con số anh em hay hỏi, mỗi mục ghi rõ văn bản, điều khoản và ngày rà soát.
   Nạp TRƯỚC script chính. Dữ liệu song ngữ [vi, en]. Chỉ đưa vào số liệu đã đối chiếu với văn bản gốc
   (công báo, datafiles.chinhphu.vn, moc.gov.vn) tại ngày QUICK_REVIEWED; không có trong văn bản thì không ghi.
   Người dùng vẫn phải đối chiếu bản gốc khi dùng cho hồ sơ chính thức. */
(function () {
  const QUICK_REVIEWED = "03/12/2026";
  const L = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(L.vi, {
    "qk.title": "Tra nhanh",
    "qk.hint": "Chạm một mục để xem con số và điều khoản.",
    "qk.src": "Nguồn",
    "qk.reviewed": "rà soát",
    "qk.related": "Văn bản liên quan:",
    "qk.none": "Chưa có mục tra nhanh hay văn bản nào khớp với câu hỏi. Thử từ khóa cụ thể hơn (vd: \"lan can chung cư\", \"ram dốc\", \"hoạt tải sàn\", \"thang máy\"), hoặc mở danh sách Tra nhanh bên trên.",
    "qk.check": "Số liệu trích từ văn bản gốc, rà soát {date}. Đối chiếu bản gốc trước khi dùng cho hồ sơ chính thức."
  });
  Object.assign(L.en, {
    "qk.title": "Quick facts",
    "qk.hint": "Tap an item to see the figures and the clause.",
    "qk.src": "Source",
    "qk.reviewed": "reviewed",
    "qk.related": "Related documents:",
    "qk.none": "No quick fact or document matches your question. Try more specific words (e.g. \"apartment balcony railing\", \"ramp\", \"floor live load\", \"lift\"), or open the Quick facts list above.",
    "qk.check": "Figures taken from the original texts, reviewed {date}. Check the original before using them in official submissions."
  });

  const Q04 = "QCVN 04:2021/BXD Nhà chung cư (TT 03/2021/TT-BXD; Sửa đổi 01:2026 theo TT 31/2026/TT-BXD hiệu lực 15/12/2026, không đổi các số liệu này)";
  const Q04en = "QCVN 04:2021/BXD Apartment buildings (Circular 03/2021/TT-BXD; Amendment 01:2026 by Circular 31/2026/TT-BXD effective 15/12/2026 does not change these figures)";
  const Q10 = "QCVN 10:2024/BXD Tiếp cận sử dụng (TT 06/2024/TT-BXD, hiệu lực 01/02/2025)";
  const Q10en = "QCVN 10:2024/BXD Accessibility (Circular 06/2024/TT-BXD, effective 01/02/2025)";
  const T2737 = "TCVN 2737:2023 Tải trọng và tác động";
  const T2737en = "TCVN 2737:2023 Loads and actions";

  /* Mỗi mục: id, r (ngày rà soát riêng, nếu khác QUICK_REVIEWED), t (tiêu đề), kw (từ khóa — cụm cụ thể, không dấu cũng được), a (các dòng trả lời), s (nguồn + điều khoản). */
  const QUICK = [
    { id: "railing-apt", kw: ["lan can", "ban cong", "lo gia", "lan can chung cu", "chieu cao lan can", "railing", "balcony", "loggia", "guardrail", "balustrade"],
      t: ["Chiều cao lan can ban công, lô gia (chung cư)", "Balcony / loggia railing height (apartment buildings)"],
      a: [["Chung cư: chiều cao bảo vệ của rào, lan can ban công, lô gia không nhỏ hơn 1,4 m tính từ mặt sàn.", "Vị trí khác và các yêu cầu an toàn chung: theo QCXDVN 05:2008/BXD."],
          ["Apartment buildings: guard height of balcony/loggia railings not less than 1.4 m above the floor.", "Other locations and general safety requirements: QCXDVN 05:2008/BXD."]],
      s: [Q04 + ", mục 2.2.12", Q04en + ", cl. 2.2.12"] },
    { id: "window-apt", kw: ["cua so chung cu", "cua so", "cuu nan", "600x600", "window", "rescue opening"],
      t: ["Cửa sổ căn hộ chung cư", "Apartment windows"],
      a: [["Cửa sổ chỉ được làm cửa trượt hoặc cửa lật có cữ an toàn khi mở.", "Căn hộ không có ban công/lô gia: tối thiểu 1 cửa sổ ở tường ngoài, lỗ thông thủy không nhỏ hơn 600 × 600 mm để cứu nạn, cứu hộ."],
          ["Windows must be sliding or tilt windows with a safety restrictor.", "Apartments without a balcony/loggia: at least one window in an external wall with a clear opening of at least 600 × 600 mm for rescue."]],
      s: [Q04 + ", mục 2.2.11", Q04en + ", cl. 2.2.11"] },
    { id: "clear-height-apt", kw: ["thong thuy", "chieu cao thong thuy", "chieu cao tang", "tran", "clear height", "ceiling height", "headroom"],
      t: ["Chiều cao thông thủy phòng (chung cư)", "Clear room heights (apartment buildings)"],
      a: [["Phòng ở: ≥ 2,6 m.", "Bếp, vệ sinh: ≥ 2,3 m.", "Tầng hầm, tầng nửa hầm, tầng kỹ thuật: ≥ 2,0 m.", "Gác mái dốc làm phòng ngủ/sinh hoạt: ≥ 2,1 m trên ít nhất 1/2 diện tích.", "Phòng khác: theo nhiệm vụ thiết kế."],
          ["Habitable rooms: ≥ 2.6 m.", "Kitchens, toilets: ≥ 2.3 m.", "Basement, semi-basement, plant floors: ≥ 2.0 m.", "Sloping attic used as a bedroom/living room: ≥ 2.1 m over at least half the area.", "Other rooms: per the design brief."]],
      s: [Q04 + ", mục 2.2.10", Q04en + ", cl. 2.2.10"] },
    { id: "area-apt", kw: ["dien tich can ho", "can ho toi thieu", "phong ngu", "25 m2", "apartment size", "minimum apartment", "bedroom area"],
      t: ["Diện tích tối thiểu căn hộ, phòng ngủ", "Minimum apartment and bedroom area"],
      a: [["Diện tích sử dụng căn hộ: không nhỏ hơn 25 m².", "Phòng ngủ: không nhỏ hơn 9 m².", "Nhà ở thương mại: căn dưới 45 m² không quá 25% tổng số căn."],
          ["Apartment usable area: not less than 25 m².", "Bedroom: not less than 9 m².", "Commercial housing: units under 45 m² ≤ 25% of all units."]],
      s: [Q04 + ", mục 2.2.4.1, 2.2.4.2, 2.2.4.4", Q04en + ", cl. 2.2.4.1, 2.2.4.2, 2.2.4.4"] },
    { id: "lift-apt", kw: ["thang may", "so thang may", "bang ca", "thang may chua chay", "lift", "elevator", "stretcher"],
      t: ["Thang máy chung cư", "Lifts in apartment buildings"],
      a: [["Từ 5 tầng trở lên: tối thiểu 1 thang máy. Từ 10 tầng trở lên: tối thiểu 2 thang máy, trong đó 1 thang có cabin chở được băng ca cấp cứu.", "Số lượng: 1 thang cho 200 người (không kể tầng 1) hoặc 70 căn hộ. Tải trọng ≥ 450 kg; nếu chỉ có 1 thang thì ≥ 630 kg.", "Chiều cao PCCC trên 50 m hoặc tầng hầm sâu trên 9 m: mỗi khoang cháy có tối thiểu 1 thang máy chữa cháy."],
          ["5 storeys or more: at least 1 lift. 10 storeys or more: at least 2 lifts, one with a cabin that takes an emergency stretcher.", "Number: 1 lift per 200 people (excluding ground floor) or 70 apartments. Load ≥ 450 kg; ≥ 630 kg if there is only one lift.", "Fire-safety height over 50 m or basement deeper than 9 m: at least 1 firefighting lift per fire compartment."]],
      s: [Q04 + ", mục 2.4.1 – 2.4.3", Q04en + ", cl. 2.4.1 – 2.4.3"] },
    { id: "parking-apt", kw: ["cho de xe", "do xe", "bai xe", "tang ham de xe", "xe may", "parking", "car park"],
      t: ["Chỗ để xe chung cư", "Parking in apartment buildings"],
      a: [["Ô tô: tối thiểu 25 m² cho 4 căn hộ, nhưng không nhỏ hơn 20 m² cho 100 m² diện tích sử dụng căn hộ.", "Xe máy, xe đạp: tối thiểu 6 m² cho mỗi căn hộ.", "Nhà ở xã hội, tái định cư: 60% mức trên, nhưng xe máy/xe đạp vẫn ≥ 6 m²/căn.", "Gara cơ khí: 12 m² cho 100 m² diện tích sử dụng.", "Chỗ đỗ cho người khuyết tật: theo QCVN 10:2024/BXD."],
          ["Cars: at least 25 m² per 4 apartments, and not less than 20 m² per 100 m² of apartment usable area.", "Motorbikes, bicycles: at least 6 m² per apartment.", "Social housing, resettlement: 60% of the above, but still ≥ 6 m²/apartment for motorbikes/bicycles.", "Mechanical car parks: 12 m² per 100 m² usable area.", "Accessible parking: per QCVN 10:2024/BXD."]],
      s: [Q04 + ", mục 2.2.17.1", Q04en + ", cl. 2.2.17.1"] },
    { id: "ramp", kw: ["ram doc", "duong doc", "doc xe lan", "nguoi khuyet tat", "ramp", "wheelchair ramp"],
      t: ["Đường dốc (ram dốc) tiếp cận", "Accessible ramps"],
      a: [["Độ dốc không lớn hơn 1/12 (8,3%).", "Chiều rộng thông thủy không nhỏ hơn 1 200 mm.", "Mỗi đoạn dốc dài không quá 9 000 mm, sau đó phải có chiếu nghỉ dài không nhỏ hơn 1 400 mm.", "Đầu và cuối đường dốc có khoảng trống không nhỏ hơn 1 400 × 1 400 mm."],
          ["Slope not steeper than 1/12 (8.3%).", "Clear width not less than 1,200 mm.", "Each run no longer than 9,000 mm, then a landing at least 1,400 mm long.", "A clear space of at least 1,400 × 1,400 mm at the top and bottom."]],
      s: [Q10 + ", mục 2.2.3", Q10en + ", cl. 2.2.3"] },
    { id: "handrail", kw: ["tay vin", "handrail", "grab rail"],
      t: ["Tay vịn đường dốc, bậc thang tiếp cận", "Handrails on accessible ramps and steps"],
      a: [["Cao 900 mm tính từ mặt hoàn thiện; nếu làm 2 tầng tay vịn thì tay vịn dưới cao 700 mm.", "Kéo dài ở đầu và cuối không nhỏ hơn 300 mm.", "Khoảng cách tới tường không nhỏ hơn 40 mm."],
          ["900 mm above the finished surface; with a double rail, the lower rail at 700 mm.", "Extend at least 300 mm at the top and bottom.", "Clearance to the wall at least 40 mm."]],
      s: [Q10 + ", mục 2.2.4", Q10en + ", cl. 2.2.4"] },
    { id: "steps-acc", kw: ["bac thang tiep can", "chieu cao bac", "be rong bac", "bac tam cap", "accessible steps", "riser", "tread"],
      t: ["Bậc thang tiếp cận", "Accessible steps"],
      a: [["Chiều cao bậc h ≤ 150 mm; chiều rộng mặt bậc b ≥ 300 mm.", "Quy tắc bước chân thông dụng (kinh nghiệm, không phải quy chuẩn): 2h + b = 600–640 mm."],
          ["Riser h ≤ 150 mm; tread b ≥ 300 mm.", "Common stride rule (practice, not a code requirement): 2h + b = 600–640 mm."]],
      s: [Q10 + ", mục 2.2.5", Q10en + ", cl. 2.2.5"] },
    { id: "door-acc", kw: ["cua di tiep can", "chieu rong cua", "cua ra vao", "door width", "clear door width", "accessible door"],
      t: ["Chiều rộng cửa tiếp cận", "Accessible door widths"],
      a: [["Cửa ra vào công trình: thông thủy không nhỏ hơn 900 mm.", "Cửa các phòng chức năng: không nhỏ hơn 800 mm.", "Trước và sau cửa có khoảng trống không nhỏ hơn 1 400 × 1 400 mm."],
          ["Building entrance doors: clear width not less than 900 mm.", "Doors to functional rooms: not less than 800 mm.", "A clear space of at least 1,400 × 1,400 mm on both sides of the door."]],
      s: [Q10 + ", mục 2.3.1, 2.3.2", Q10en + ", cl. 2.3.1, 2.3.2"] },
    { id: "wc-acc", kw: ["ve sinh nguoi khuyet tat", "wc tiep can", "phong ve sinh tiep can", "accessible toilet", "accessible wc"],
      t: ["Phòng vệ sinh tiếp cận", "Accessible toilets"],
      a: [["Công trình công cộng: tối thiểu 1 phòng và không dưới 5% tổng số phòng vệ sinh.", "Không gian quanh bệ xí không nhỏ hơn 1 400 × 1 400 mm.", "Cửa thông thủy không nhỏ hơn 800 mm."],
          ["Public buildings: at least 1 room and not less than 5% of all toilets.", "Clear space around the WC not less than 1,400 × 1,400 mm.", "Clear door width not less than 800 mm."]],
      s: [Q10 + ", mục 2.5.5", Q10en + ", cl. 2.5.5"] },
    { id: "parking-acc", kw: ["cho do xe nguoi khuyet tat", "do xe khuyet tat", "accessible parking", "disabled parking"],
      t: ["Chỗ đỗ xe cho người khuyết tật", "Accessible parking spaces"],
      a: [["Bãi 5–50 chỗ: 1; 51–100: 2; 101–150: 3; 151–200: 4; trên 200: 5 + 1 cho mỗi 100 chỗ tăng thêm. Bãi không quá 5 chỗ: không bắt buộc.", "Lối bên cạnh ô đỗ: ≥ 1 200 mm (bãi dưới 24 chỗ), ≥ 2 500 mm (bãi trên 24 chỗ)."],
          ["5–50 spaces: 1; 51–100: 2; 101–150: 3; 151–200: 4; over 200: 5 + 1 per extra 100. Car parks with ≤ 5 spaces: not required.", "Access aisle beside the space: ≥ 1,200 mm (under 24 spaces), ≥ 2,500 mm (over 24 spaces)."]],
      s: [Q10 + ", mục 2.1.1, Bảng 1", Q10en + ", cl. 2.1.1, Table 1"] },
    { id: "lift-acc", kw: ["thang may tiep can", "cabin thang may", "accessible lift", "lift car size"],
      t: ["Thang máy tiếp cận", "Accessible lifts"],
      a: [["Cửa thang thông thủy ≥ 900 mm; cabin ≥ 1 100 × 1 400 mm; sảnh chờ ≥ 1 400 × 1 400 mm."],
          ["Lift door clear width ≥ 900 mm; car ≥ 1,100 × 1,400 mm; lobby ≥ 1,400 × 1,400 mm."]],
      s: [Q10 + ", mục 2.4.1, 2.4.2", Q10en + ", cl. 2.4.1, 2.4.2"] },
    { id: "live-load", kw: ["hoat tai", "tai trong san", "tai trong phan bo", "kpa", "live load", "imposed load", "floor load"],
      t: ["Hoạt tải sàn thường gặp", "Common floor live loads"],
      a: [["Căn hộ (phòng ở, ngủ, bếp, vệ sinh): 1,5 kPa; ban công, lô gia nhà ở: 2,0 kPa.", "Văn phòng: 2,0 kPa; ban công văn phòng: 2,5 kPa.", "Sảnh, hành lang, cầu thang bộ thông với căn hộ: 3,0 kPa.", "Mái không sử dụng (chỉ đi lại sửa chữa): 0,3 kPa.", "Hệ số độ tin cậy γf cho tải phân bố đều trên sàn: 1,3 (mục 8.3.5)."],
          ["Dwellings (living, bedrooms, kitchen, toilet): 1.5 kPa; residential balconies/loggias: 2.0 kPa.", "Offices: 2.0 kPa; office balconies: 2.5 kPa.", "Lobbies, corridors, stairs serving dwellings: 3.0 kPa.", "Non-accessible roofs (maintenance only): 0.3 kPa.", "Partial factor γf for uniformly distributed floor loads: 1.3 (cl. 8.3.5)."]],
      s: [T2737 + ", Bảng 4 (mục 8.3.1), mục 8.3.5", T2737en + ", Table 4 (cl. 8.3.1), cl. 8.3.5"] },
    { id: "dead-load-factor", kw: ["he so vuot tai", "he so do tin cay", "tinh tai", "gamma f", "dead load", "load factor", "partial factor"],
      t: ["Hệ số độ tin cậy γf cho tĩnh tải", "Partial factors γf for self-weight"],
      a: [["Kết cấu kim loại: 1,05.", "Bê tông > 1 600 kg/m³, bê tông cốt thép, khối xây, gỗ: 1,1.", "Bê tông ≤ 1 600 kg/m³, lớp ngăn cách, lớp hoàn thiện (kể cả lớp láng): 1,2 nếu sản xuất tại nhà máy, 1,3 nếu làm tại công trường.", "Đất nguyên thổ 1,1; đất đắp 1,15.", "Khi trọng lượng nhỏ đi làm bất lợi hơn (kiểm tra lật): 0,9."],
          ["Metal structures: 1.05.", "Concrete > 1,600 kg/m³, reinforced concrete, masonry, timber: 1.1.", "Concrete ≤ 1,600 kg/m³, insulation, finishes (incl. screeds): 1.2 if factory-made, 1.3 if made on site.", "Natural soil 1.1; fill 1.15.", "Where less weight is unfavourable (overturning checks): 0.9."]],
      s: [T2737 + ", Bảng 1 (mục 7.2, 7.3)", T2737en + ", Table 1 (cl. 7.2, 7.3)"] },
    { id: "pccc-height", kw: ["chieu cao pccc", "chieu cao phong chay", "fire safety height", "fire height"],
      t: ["Cách đo chiều cao PCCC", "How fire-safety height is measured"],
      a: [["Là khoảng cách lớn nhất từ mặt đường cho xe chữa cháy tới mép dưới lỗ cửa (cửa sổ) trên tường ngoài của tầng trên cùng, không tính tầng kỹ thuật trên cùng.", "Không có lỗ cửa: lấy bằng 1/2 tổng khoảng cách từ mặt đường tới mặt sàn và tới trần của tầng trên cùng.", "Kích thước thoát nạn (rộng, cao của lối ra, hành lang, thang) được phép sai số thi công ± 5% (mục 1.5.5)."],
          ["The greatest distance from the fire-appliance access road to the bottom of the openings (windows) in the external wall of the top storey, excluding a top plant floor.", "Without openings: half the sum of the distances from the road to the floor and to the ceiling of the top storey.", "Escape dimensions (widths, heights of exits, corridors, stairs) allow a ± 5% construction tolerance (cl. 1.5.5)."]],
      s: ["QCVN 06:2022/BXD + Sửa đổi 1:2023 (VBHN 92/2026/VBHN-BXD), mục 1.4.9, 1.5.5", "QCVN 06:2022/BXD + Amendment 1:2023 (consolidated 92/2026/VBHN-BXD), cl. 1.4.9, 1.5.5"] },
    { id: "coverage", kw: ["mat do xay dung", "mat do", "he so su dung dat", "nha o rieng le", "nha pho", "site coverage", "plot ratio", "coverage"],
      t: ["Mật độ xây dựng thuần nhà ở riêng lẻ", "Net site coverage for individual houses"],
      a: [["Lô ≤ 90 m²: 100%; 100 m²: 90%; 200 m²: 70%; 300 m²: 60%; 500 m²: 50%; ≥ 1 000 m²: 40%. Giữa các mốc thì nội suy.", "Hệ số sử dụng đất không quá 7 lần.", "Quy hoạch chi tiết được duyệt của khu đất được ưu tiên áp dụng.", "QCVN 01:2026/BXD (TT 46/2026/TT-BXD) thay thế từ 01/01/2027."],
          ["Plot ≤ 90 m²: 100%; 100 m²: 90%; 200 m²: 70%; 300 m²: 60%; 500 m²: 50%; ≥ 1,000 m²: 40%. Interpolate between steps.", "Floor area ratio not more than 7.", "The approved detailed plan for the site prevails.", "QCVN 01:2026/BXD (Circular 46/2026/TT-BXD) replaces it from 01/01/2027."]],
      s: ["QCVN 01:2021/BXD Quy hoạch xây dựng, mục 2.6", "QCVN 01:2021/BXD Construction planning, cl. 2.6"] },
    { id: "water-tank", kw: ["be chua nuoc sach", "be chua", "cong suat tram cap nuoc", "water storage tank", "clear water tank"],
      t: ["Bể chứa nước sạch của công trình cấp nước", "Clear-water storage of water-supply works"],
      a: [["Sửa đổi 1:2025: dung tích bể chứa nước sạch tối thiểu 20% công suất (QCVN 07-1:2023/BXD, mục 2.5.9.1); mạng cấp nước được đặt trong hào/tuy nen kỹ thuật (mục 2.6.2.1)."],
          ["Amendment 1:2025: clear-water tank volume at least 20% of plant capacity (QCVN 07-1:2023/BXD, cl. 2.5.9.1); supply mains may run in utility trenches/tunnels (cl. 2.6.2.1)."]],
      s: ["QCVN 07:2023/BXD + Sửa đổi 1:2025 (TT 42/2025/TT-BXD, hiệu lực 23/01/2026)", "QCVN 07:2023/BXD + Amendment 1:2025 (Circular 42/2025/TT-BXD, effective 23/01/2026)"] },
    { id: "drain-slope", kw: ["do doc ong", "do doc ong thoat nuoc", "ong thoat nuoc trong nha", "thoat nuoc ben trong", "do doc ong nhanh", "do day ong", "tcvn 4474", "ong thoat nuoc d110", "ong thoat nuoc d100", "indoor drain slope", "drain pipe slope", "drain gradient", "pipe gradient"],
      t: ["Độ dốc ống thoát nước thải sinh hoạt trong nhà", "Gradient of indoor domestic drain pipes"],
      a: [["Độ dốc theo đường kính ống (tiêu chuẩn / nhỏ nhất):", "Ø50: 0,035 / 0,025 (3,5% / 2,5%).", "Ø75: 0,03 / 0,02 (3% / 2%).", "Ø100: 0,02 / 0,012 (2% / 1,2%).", "Ø125: 0,015 / 0,01 (1,5% / 1%).", "Ø150: 0,01 / 0,007 (1% / 0,7%).", "Ø200: 0,008 / 0,005 (0,8% / 0,5%).", "Độ đầy lớn nhất: 0,5 đường kính (Ø50 đến Ø125), 0,6 đường kính (Ø150, Ø200).", "Ống thoát nước từ nhóm chậu rửa mặt đến xi phông chung cho phép độ dốc 0,01.", "Ống nhánh treo: độ dốc nhỏ nhất 0,005 (Điều 9.13). Độ dốc lớn nhất của ống thoát nước không quá 0,15, trừ ống nhánh dài đến 1,5 m nối từ dụng cụ vệ sinh (Bảng 7, chú thích 2)."],
          ["Gradient by pipe diameter (standard / minimum):", "Ø50: 0.035 / 0.025 (3.5% / 2.5%).", "Ø75: 0.03 / 0.02 (3% / 2%).", "Ø100: 0.02 / 0.012 (2% / 1.2%).", "Ø125: 0.015 / 0.01 (1.5% / 1%).", "Ø150: 0.01 / 0.007 (1% / 0.7%).", "Ø200: 0.008 / 0.005 (0.8% / 0.5%).", "Maximum fill ratio: 0.5 of the diameter (Ø50 to Ø125), 0.6 (Ø150, Ø200).", "Drain from a group of wash basins to a common trap may use a gradient of 0.01.", "Suspended branch pipes: minimum gradient 0.005 (cl. 9.13). Maximum gradient of drain pipes 0.15, except branches up to 1.5 m long from a fixture (Table 7, note 2)."]],
      s: ["TCVN 4474:1987 Thoát nước bên trong — Tiêu chuẩn thiết kế, Bảng 6 (Điều 6.6), Điều 9.13, Bảng 7 chú thích 2 (đối chiếu bản gốc)", "TCVN 4474:1987 Internal drainage — Design standard, Table 6 (cl. 6.6), cl. 9.13, Table 7 note 2 (checked against the original)"] },
    { id: "drain-fixture", kw: ["ong nhanh thoat nuoc", "dung cu ve sinh", "duong kinh ong nhanh", "ong thoat chau rua", "ong thoat chau xi", "ong thoat bon tam", "luu luong thai dung cu", "fixture drain", "branch drain", "fixture unit drain"],
      t: ["Ống nhánh thoát nước từ dụng cụ vệ sinh", "Branch drain pipes from sanitary fixtures"],
      a: [["Dụng cụ: lưu lượng thải (l/s), đường kính ống (mm), độ dốc tối thiểu:", "Chậu xí có bình xả, nối trực tiếp với ống đứng: 1,5 – 1,6 l/s, Ø100.", "Chậu xí có bình xả, nối với đường ngang theo tầng có ống nhánh dài từ 1,5 m: 0,8 – 0,9 l/s, Ø100, i = 0,02.", "Chậu xí có vòi xả (không bình xả): 1,2 – 1,4 l/s, Ø100, i = 0,02.", "Chậu tiểu: 0,05 l/s, Ø50, i = 0,02. Chậu tiểu xả tự động: 0,3 l/s, Ø50, i = 0,02.", "Chậu rửa mặt (không nút): 0,07 l/s, Ø40 – 50, i = 0,02.", "Chậu rửa nhà bếp một ngăn: 0,67 l/s, Ø50, i = 0,025. Hai ngăn: 1 l/s, Ø50, i = 0,025.", "Bồn rửa: 5 l/s, Ø100, i = 0,02. Bồn tắm: 1,1 l/s, Ø50, i = 0,02.", "Vòi tắm hương sen: 0,2 l/s, Ø50, i = 0,025.", "Chậu vệ sinh phụ nữ (bidê): 0,15 l/s, Ø50, i = 0,02. Vòi rửa: 0,07 l/s, Ø50, i = 0,02.", "Chậu trút nước thải: 0,33 l/s, Ø50, i = 0,025."],
          ["Fixture: discharge (l/s), pipe diameter (mm), minimum gradient:", "WC with cistern, connected directly to a stack: 1.5 – 1.6 l/s, Ø100.", "WC with cistern, connected to a floor-level horizontal line with a branch 1.5 m or longer: 0.8 – 0.9 l/s, Ø100, i = 0.02.", "WC with flush valve (no cistern): 1.2 – 1.4 l/s, Ø100, i = 0.02.", "Urinal: 0.05 l/s, Ø50, i = 0.02. Automatic flush urinal: 0.3 l/s, Ø50, i = 0.02.", "Wash basin (no plug): 0.07 l/s, Ø40 – 50, i = 0.02.", "Kitchen sink, one bowl: 0.67 l/s, Ø50, i = 0.025. Two bowls: 1 l/s, Ø50, i = 0.025.", "Washing trough: 5 l/s, Ø100, i = 0.02. Bathtub: 1.1 l/s, Ø50, i = 0.02.", "Shower rose: 0.2 l/s, Ø50, i = 0.025.", "Bidet: 0.15 l/s, Ø50, i = 0.02. Tap: 0.07 l/s, Ø50, i = 0.02.", "Slop sink: 0.33 l/s, Ø50, i = 0.025."]],
      s: ["TCVN 4474:1987 Thoát nước bên trong — Tiêu chuẩn thiết kế, Điều 2.2, Bảng 1 (đối chiếu bản gốc)", "TCVN 4474:1987 Internal drainage — Design standard, cl. 2.2, Table 1 (checked against the original)"] },
    { id: "egress-door", kw: ["loi ra thoat nan", "cua thoat nan", "chieu rong cua thoat nan", "chieu cao cua thoat nan", "cua thoat hiem", "qcvn 06", "thong thuy cua thoat nan", "exit door width", "escape exit width", "exit clear height", "means of escape"],
      t: ["Lối ra thoát nạn: chiều cao và chiều rộng thông thủy", "Escape exits: clear height and width"],
      a: [["Chiều cao thông thủy của lối ra thoát nạn: không nhỏ hơn 1,9 m.", "Chiều rộng thông thủy không nhỏ hơn 1,2 m: từ gian phòng nhóm F1.1 khi có hơn 15 người thoát nạn; từ gian phòng và nhà thuộc nhóm nguy hiểm cháy khác có hơn 50 người thoát nạn (ngoại trừ nhóm F1.3).", "Chiều rộng không nhỏ hơn 0,8 m: tất cả trường hợp còn lại.", "Cửa hai cánh: chỉ tính chiều rộng bên cánh mở, không tính cánh đóng hoặc cánh cố định.", "Tầng kỹ thuật: lối ra thoát nạn cao không nhỏ hơn 1,8 m."],
          ["Clear height of an escape exit: not less than 1.9 m.", "Clear width not less than 1.2 m: from rooms of group F1.1 with more than 15 people escaping; from rooms and buildings of other fire hazard groups with more than 50 people escaping (except F1.3).", "Clear width not less than 0.8 m: in all other cases.", "Double-leaf doors: count only the width of the opening leaf, not the closed or fixed leaf.", "Technical floors: escape exits at least 1.8 m high."]],
      s: ["QCVN 06:2022/BXD (TT 06/2022/TT-BXD), điều 3.2.9, 3.2.14 — đối chiếu bản gốc 2022 trên PDF; Sửa đổi 1:2023 (TT 09/2023/TT-BXD) không nêu sửa các điều này", "QCVN 06:2022/BXD (Circular 06/2022/TT-BXD), cl. 3.2.9, 3.2.14 — checked against the 2022 original PDF; Amendment 1:2023 (Circular 09/2023/TT-BXD) does not list these clauses as amended"] },
    { id: "egress-corridor", kw: ["hanh lang thoat nan", "duong thoat nan", "chieu rong hanh lang", "hanh lang chung", "chenh lech cao do", "giat cap", "chieu cao thong thuy hanh lang", "escape route width", "corridor width", "escape corridor", "level change"],
      t: ["Đường thoát nạn, hành lang: kích thước thông thủy", "Escape routes and corridors: clear dimensions"],
      a: [["Chiều cao thông thủy các đoạn nằm ngang của đường thoát nạn: không nhỏ hơn 2 m.", "Chiều rộng thông thủy các đoạn nằm ngang và đoạn dốc không nhỏ hơn: 1,2 m đối với hành lang chung thoát nạn cho hơn 15 người từ các gian phòng nhóm F1 (hơn 50 người từ gian phòng nhóm nguy hiểm cháy khác); 0,7 m đối với lối đi đến các chỗ làm việc đơn lẻ; 1,0 m trong tất cả trường hợp còn lại.", "Sàn đường thoát nạn không có giật cấp chênh cao nhỏ hơn 45 cm hoặc gờ nhỏ lên (trừ ngưỡng cửa). Chỗ chênh cao phải làm bậc thì tối thiểu 3 bậc, hoặc làm đường dốc không lớn hơn 1:6 (cao tối đa 10 cm trên 60 cm dài, góc không quá 9,5°).", "Chỗ có chênh cao lớn hơn 45 cm phải bố trí lan can tay vịn."],
          ["Clear height of horizontal sections of an escape route: not less than 2 m.", "Clear width of horizontal sections and ramps not less than: 1.2 m for a shared corridor serving more than 15 people from group F1 rooms (more than 50 people from other fire hazard groups); 0.7 m for routes to individual workplaces; 1.0 m in all other cases.", "No single steps with a level difference under 45 cm and no raised thresholds on the route (except door sills). Where a level change needs steps, use at least 3 steps, or a ramp no steeper than 1:6 (max 10 cm rise per 60 cm run, angle not over 9.5°).", "Handrails are required where the level difference is more than 45 cm."]],
      s: ["QCVN 06:2022/BXD (TT 06/2022/TT-BXD), điều 3.3.6, 3.3.7 — đối chiếu bản gốc 2022 trên PDF; Sửa đổi 1:2023 (TT 09/2023/TT-BXD) không nêu sửa các điều này", "QCVN 06:2022/BXD (Circular 06/2022/TT-BXD), cl. 3.3.6, 3.3.7 — checked against the 2022 original PDF; Amendment 1:2023 (Circular 09/2023/TT-BXD) does not list these clauses as amended"] },
    { id: "egress-stair", kw: ["cau thang thoat nan", "bac thang thoat nan", "do doc cau thang", "chieu rong mat bac", "chieu cao bac thang", "chieu nghi", "chieu thang", "thang bo thoat nan", "escape stair", "stair riser", "stair tread", "stair landing"],
      t: ["Thang bộ thoát nạn: độ dốc, bậc, chiếu nghỉ", "Escape stairs: slope, steps, landings"],
      a: [["Độ dốc (góc nghiêng) thang bộ trên đường thoát nạn: không lớn hơn 1:1 (45°).", "Chiều rộng mặt bậc: không nhỏ hơn 25 cm (trừ cầu thang ngoài nhà). Chiều cao bậc: không lớn hơn 22 cm và không nhỏ hơn 5 cm.", "Thang bộ hở đi tới chỗ làm việc đơn lẻ: độ dốc được tăng đến 2:1 (63,5°).", "Chiều rộng chiếu thang không nhỏ hơn chiều rộng bản thang. Chiếu nghỉ trung gian của bản thang thẳng: dài không nhỏ hơn 1,0 m.", "Bề rộng bản thang (điều 3.4.1) đã được Sửa đổi 1:2023 điều chỉnh nên chưa đưa vào đây: xem bản hợp nhất (VBHN 92/2026/VBHN-BXD)."],
          ["Slope (angle) of stairs on escape routes: not steeper than 1:1 (45°).", "Tread width: not less than 25 cm (except external stairs). Riser height: not more than 22 cm and not less than 5 cm.", "Open stairs to individual workplaces: slope may be increased to 2:1 (63.5°).", "Landing width not less than the flight width. Intermediate landings of straight flights: not less than 1.0 m long.", "Flight width (clause 3.4.1) was changed by Amendment 1:2023, so it is not listed here: see the consolidated text (VBHN 92/2026/VBHN-BXD)."]],
      s: ["QCVN 06:2022/BXD (TT 06/2022/TT-BXD), điều 3.4.2, 3.4.3 — đối chiếu bản gốc 2022 trên PDF; Sửa đổi 1:2023 (TT 09/2023/TT-BXD) không nêu sửa các điều này", "QCVN 06:2022/BXD (Circular 06/2022/TT-BXD), cl. 3.4.2, 3.4.3 — checked against the 2022 original PDF; Amendment 1:2023 (Circular 09/2023/TT-BXD) does not list these clauses as amended"] },
    { id: "egress-scope", kw: ["thoat nan", "khoang cach thoat nan", "so loi ra thoat nan", "phu luc g", "bang g.1", "bang g.2", "chieu rong ban thang", "qcvn 06", "escape distance", "travel distance", "number of exits", "appendix g"],
      t: ["QCVN 06 thoát nạn: phần chưa có trong Tra nhanh", "QCVN 06 means of escape: not yet in Quick facts"],
      a: [["Khoảng cách thoát nạn giới hạn (Phụ lục G, Bảng G.1, G.2a…), số lối ra thoát nạn (3.2.5, 3.2.6), khoảng cách giữa hai lối ra (3.2.8), đo đường thoát nạn (3.3.2, 3.3.5) và bề rộng bản thang (3.4.1): chưa đưa vào vì Sửa đổi 1:2023 đã sửa các điều này (hoặc chưa đối chiếu được Phụ lục G với bản sửa đổi).", "Tra các nội dung trên trong Văn bản hợp nhất 92/2026/VBHN-BXD trước khi dùng cho hồ sơ.", "Các số liệu khác của QCVN 06 đã đối chiếu có trong ba mục: Lối ra thoát nạn, Đường thoát nạn, Thang bộ thoát nạn."],
          ["Limiting escape travel distances (Appendix G, Tables G.1, G.2a…), number of exits (3.2.5, 3.2.6), spacing of two exits (3.2.8), measuring escape routes (3.3.2, 3.3.5) and stair flight width (3.4.1): not included because Amendment 1:2023 changed these clauses (or Appendix G could not yet be checked against the amendment).", "Look these up in the consolidated text 92/2026/VBHN-BXD before using them in a submission.", "The other QCVN 06 figures that were checked are in three items: Escape exits, Escape routes and Escape stairs."]],
      s: ["QCVN 06:2022/BXD + Sửa đổi 1:2023; Văn bản hợp nhất 92/2026/VBHN-BXD (28/9/2026)", "QCVN 06:2022/BXD + Amendment 1:2023; consolidated text 92/2026/VBHN-BXD (28/09/2026)"] },
    { id: "permit-house", r: "09/12/2026", kw: ["giay phep xay dung", "giay phep xay dung nha o", "cap phep xay dung", "xin phep xay dung", "xin giay phep", "phai xin giay phep", "phai xin phep", "mien giay phep", "mien phep", "thong bao khoi cong", "nha o rieng le", "xay nha", "building permit", "permit exemption", "construction permit", "notice of commencement"],
      t: ["Giấy phép xây dựng nhà ở riêng lẻ (từ 01/7/2026)", "Building permits for individual houses (from 01/07/2026)"],
      a: [["Miễn giấy phép: nhà ở riêng lẻ dưới 7 tầng và tổng diện tích sàn dưới 500 m² (cùng công trình cấp IV), TRỪ khi nằm trong: khu chức năng, khu phát triển đô thị theo quy hoạch chung; khu dân cư nông thôn đã có quy hoạch; khu vực đã có quy chế quản lý kiến trúc; một số khu du lịch, khu kinh tế (Điều 43 khoản 2 điểm g).",
           "Cũng miễn phép: sửa chữa, cải tạo bên trong, hoặc mặt ngoài không hướng ra đường đô thị có yêu cầu quản lý kiến trúc, nếu không ảnh hưởng công năng, an toàn kết cấu, PCCC, môi trường, đấu nối hạ tầng (điểm h).",
           "Nhà ở riêng lẻ của hộ gia đình, cá nhân thuộc diện miễn phép: không phải gửi thông báo khởi công (Điều 43 khoản 3). Pháp luật không có thủ tục cấp phép cho nhà đã thuộc diện miễn (Bộ Xây dựng trả lời).",
           "Phải xin phép (từ 7 tầng hoặc từ 500 m² sàn, hay nằm trong khu vực loại trừ): thời hạn cấp phép mới, điều chỉnh, sửa chữa, cải tạo, di dời, có thời hạn là 07 ngày làm việc kể từ khi nhận đủ hồ sơ hợp lệ (NĐ 217/2026/NĐ-CP, Điều 54 khoản 1 điểm b).",
           "Lô đất có nằm trong khu vực loại trừ hay không: hỏi cơ quan quản lý xây dựng tại xã, phường nơi xây trước khi khởi công."],
          ["Exempt: individual houses under 7 storeys with total floor area under 500 m² (and grade IV works), EXCEPT in: functional zones and urban development areas of a general plan; planned rural residential areas; areas with architectural management regulations; certain tourism and economic zones (Art. 43(2)(g)).",
           "Also exempt: interior repairs/renovation, or exterior work not facing an urban road under architectural management, if use, structural safety, fire safety, environment and utility connections are unaffected (point h).",
           "Exempt individual houses of households/individuals need no notice of commencement (Art. 43(3)). There is no procedure to obtain a permit for a house that is already exempt (Ministry of Construction reply).",
           "Permit required (7 storeys or more, 500 m² floor area or more, or inside an excluded area): new, amended, repair/renovation, relocation and time-limited permits are issued within 7 working days of a complete application (Decree 217/2026/ND-CP, Art. 54(1)(b)).",
           "Whether a plot is inside an excluded area: ask the commune/ward construction authority before starting work."]],
      s: ["Luật Xây dựng 135/2025/QH15, Điều 43 (hiệu lực 01/7/2026); Nghị định 217/2026/NĐ-CP, Điều 54", "Construction Law 135/2025/QH15, Art. 43 (in force 01/07/2026); Decree 217/2026/ND-CP, Art. 54"] },
    { id: "law-2025", kw: ["luat xay dung", "luat xay dung 2025", "135/2025", "khoi cong", "construction law"],
      t: ["Luật Xây dựng mới và các nghị định từ 01/7/2026", "New Construction Law and decrees from 01/07/2026"],
      a: [["Luật Xây dựng số 135/2025/QH15 có hiệu lực từ 01/7/2026, thay Luật Xây dựng 2014 (đã sửa đổi 2020).", "Nghị định 217/2026/NĐ-CP: quản lý hoạt động xây dựng, cấp giấy phép xây dựng.", "Nghị định 207/2026/NĐ-CP: quản lý chất lượng, thi công và bảo trì (thay Nghị định 06/2021/NĐ-CP).", "Nghị định 206/2026 (chi phí), 209/2026 (vật liệu), 210/2026 (hợp đồng), 212/2026 (điều kiện năng lực). Các nghị định có hiệu lực từ 01/7/2026."],
          ["Construction Law No. 135/2025/QH15 is in force from 01/07/2026, replacing the 2014 Law (amended 2020).", "Decree 217/2026/ND-CP: construction activity management, building permits.", "Decree 207/2026/ND-CP: quality management, construction and maintenance (replaces Decree 06/2021/ND-CP).", "Decrees 206/2026 (costs), 209/2026 (materials), 210/2026 (contracts), 212/2026 (capability). In force from 01/07/2026."]],
      s: ["Luật 135/2025/QH15; tin Chính phủ (hatinh.gov.vn, 22/6/2026); moc.gov.vn", "Law 135/2025/QH15; government news (hatinh.gov.vn, 22/06/2026); moc.gov.vn"] },
    { id: "norms-2026", kw: ["dinh muc", "dinh muc xay dung", "du toan", "chi phi dau tu", "don gia", "38/2026", "construction norms", "cost estimate"],
      t: ["Định mức và chi phí xây dựng đang áp dụng", "Current construction norms and cost rules"],
      a: [["Thông tư 38/2026/TT-BXD: ban hành định mức xây dựng (thay Thông tư 12/2021/TT-BXD).", "Thông tư 36/2026/TT-BXD: xác định và quản lý chi phí đầu tư xây dựng (bãi bỏ Thông tư 11/2021/TT-BXD).", "Thông tư 37/2026/TT-BXD: phương pháp xác định định mức dự toán (thay Thông tư 13/2021/TT-BXD).", "Cả ba ký 26/6/2026, hiệu lực 01/7/2026."],
          ["Circular 38/2026/TT-BXD: construction norms (replaces Circular 12/2021/TT-BXD).", "Circular 36/2026/TT-BXD: determining and managing construction investment costs (repeals Circular 11/2021/TT-BXD).", "Circular 37/2026/TT-BXD: methods for estimating norms (replaces Circular 13/2021/TT-BXD).", "All signed 26/06/2026, in force 01/07/2026."]],
      s: ["datafiles.chinhphu.vn (bản ký số TT 36, 37, 38/2026/TT-BXD)", "datafiles.chinhphu.vn (signed Circulars 36, 37, 38/2026/TT-BXD)"] },
    { id: "upcoming", kw: ["sap co hieu luc", "van ban moi", "qcvn moi", "thay the", "new regulation", "upcoming"],
      t: ["Quy chuẩn sắp có hiệu lực", "Regulations coming into force"],
      a: [["15/12/2026: Sửa đổi 01:2026 QCVN 04:2021/BXD Nhà chung cư (TT 31/2026/TT-BXD) — thêm yêu cầu về sạc xe điện, đổi pin.", "01/01/2027: QCVN 01:2026/BXD Quy hoạch đô thị và nông thôn (TT 46/2026/TT-BXD) thay QCVN 01:2021/BXD.", "01/02/2027: QCVN 04-3:2026/BXD (TT 61/2026/TT-BXD) thay QCVN 09:2017/BXD về sử dụng năng lượng hiệu quả."],
          ["15/12/2026: Amendment 01:2026 to QCVN 04:2021/BXD Apartment buildings (Circular 31/2026/TT-BXD) — adds EV charging and battery-swap requirements.", "01/01/2027: QCVN 01:2026/BXD Urban and rural planning (Circular 46/2026/TT-BXD) replaces QCVN 01:2021/BXD.", "01/02/2027: QCVN 04-3:2026/BXD (Circular 61/2026/TT-BXD) replaces QCVN 09:2017/BXD on energy efficiency."]],
      s: ["datafiles.chinhphu.vn (VBHN 95/2026, TT 46/2026, TT 61/2026)", "datafiles.chinhphu.vn (consolidated 95/2026, Circulars 46/2026, 61/2026)"] }
  ];

  function fold(x) { return String(x || "").toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function hit(q, kw) {
    let i = q.indexOf(kw);
    while (i !== -1) {
      const a = i === 0 ? " " : q[i - 1], b = q[i + kw.length] || " ";
      if (!/[a-z0-9]/.test(a) && !/[a-z0-9]/.test(b)) return true;
      i = q.indexOf(kw, i + 1);
    }
    return false;
  }
  const IDX = QUICK.map((x) => ({ x, kws: x.kw.map(fold), title: fold(x.t[0] + " " + x.t[1]) }));
  /* Trả về tối đa `max` mục khớp, xếp theo số từ khóa khớp (cụm dài được cộng thêm). */
  function search(text, max = 2) {
    const q = fold(text);
    return IDX.map((r) => {
      let s = 0;
      r.kws.forEach((k) => { if (hit(q, k)) s += 2 + (k.includes(" ") ? 1 : 0); });
      return { x: r.x, s };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, max).map((r) => r.x);
  }
  function format(x, lang) {
    const i = lang === "en" ? 1 : 0;
    const T = (k) => (L[lang === "en" ? "en" : "vi"][k]);
    return `📌 ${x.t[i]}\n${x.a[i].map((l) => "• " + l).join("\n")}\n${T("qk.src")}: ${x.s[i]} — ${T("qk.reviewed")} ${x.r || QUICK_REVIEWED}`;
  }
  window.LAB_QUICK = { list: QUICK, search, format, reviewed: QUICK_REVIEWED };
})();

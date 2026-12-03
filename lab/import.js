/* Plumbiqo — Nhập văn bản từ PDF, Word (.docx), Excel (.xlsx/.xls/.ods) và CSV (phần 3).
   Nạp TRƯỚC script chính. Mọi xử lý chạy ngay trên máy, không gửi tệp đi đâu.
   Thư viện trong ./lab/vendor/ chỉ được nạp khi cần (mỗi loại một lần):
   - pdf.js 3.11.174 bản legacy (chạy được iOS 15). Nạp cả pdf.worker.min.js dạng script thường để pdf.js
     dùng "worker giả" trên luồng chính (globalThis.pdfjsWorker): trong WKWebView với file://, Web Worker
     từ URL file có thể bị chặn.
   - mammoth 1.8.0 (đọc .docx).  - SheetJS 0.18.5 (đọc .xlsx/.xls/.ods/.csv). */
(function () {
  const L = (window.LAB_I18N = window.LAB_I18N || { vi: {}, en: {} });
  Object.assign(L.vi, {
    "imp.page": "— Trang {n} —",
    "imp.reading": "Đang đọc {f}…",
    "imp.loaded": "Đã nạp nội dung từ {f}",
    "imp.loadedPdf": "Đã nạp {n} trang từ {f}",
    "imp.loadedSheet": "Đã nạp {n} sheet từ {f}",
    "imp.truncated": "Tệp dài, chỉ lấy 60 000 ký tự đầu.",
    "imp.err.doc-legacy": "{f} là tệp Word đời cũ (.doc). Hãy mở bằng Word rồi Lưu thành .docx, sau đó chọn lại.",
    "imp.err.pdf-no-text": "{f} không có chữ để lấy (có thể là bản scan hoặc ảnh chụp). Hãy đính kèm dạng ảnh hoặc gõ nội dung chính.",
    "imp.err.encrypted": "{f} được đặt mật khẩu nên không đọc được. Hãy mở khóa rồi thử lại.",
    "imp.err.too-large": "{f} lớn hơn 25 MB, quá nặng để đọc trên máy.",
    "imp.err.failed": "Không đọc được {f}. Tệp có thể bị hỏng hoặc định dạng không hỗ trợ.",
    "imp.err.empty": "{f} không có nội dung chữ."
  });
  Object.assign(L.en, {
    "imp.page": "— Page {n} —",
    "imp.reading": "Reading {f}…",
    "imp.loaded": "Loaded text from {f}",
    "imp.loadedPdf": "Loaded {n} pages from {f}",
    "imp.loadedSheet": "Loaded {n} sheets from {f}",
    "imp.truncated": "Long file: only the first 60,000 characters were kept.",
    "imp.err.doc-legacy": "{f} is an old Word file (.doc). Open it in Word, save it as .docx, then pick it again.",
    "imp.err.pdf-no-text": "{f} has no text to extract (it may be a scan or a photo). Attach it as an image or type the key points.",
    "imp.err.encrypted": "{f} is password-protected and can't be read. Unlock it and try again.",
    "imp.err.too-large": "{f} is larger than 25 MB, too heavy to read on the device.",
    "imp.err.failed": "Couldn't read {f}. The file may be damaged or in an unsupported format.",
    "imp.err.empty": "{f} has no text content."
  });

  const MAX_BYTES = 25 * 1024 * 1024;
  const MAX_CHARS = 60000;
  const MAX_ROWS = 2000;
  const VENDOR = "./lab/vendor/";

  const EXT_KIND = { pdf: "pdf", docx: "docx", doc: "doc", xlsx: "sheet", xlsm: "sheet", xls: "sheet", csv: "sheet", ods: "sheet" };
  const MIME_KIND = {
    "application/pdf": "pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "sheet",
    "application/vnd.ms-excel.sheet.macroenabled.12": "sheet",
    "application/vnd.ms-excel": "sheet",
    "text/csv": "sheet",
    "application/vnd.oasis.opendocument.spreadsheet": "sheet"
  };
  window.LAB_IMPORT_ACCEPT = Object.keys(EXT_KIND).map((e) => "." + e).concat(Object.keys(MIME_KIND)).join(",");

  function extOf(file) { return ((file && file.name ? file.name : "").split(".").pop() || "").toLowerCase(); }
  function kindOf(file) {
    const byExt = EXT_KIND[extOf(file)];
    if (byExt) return byExt;
    return MIME_KIND[String((file && file.type) || "").toLowerCase()] || null;
  }
  window.labIsImportable = function (file) { return !!kindOf(file); };

  function fail(code, cause) { const e = new Error(code); e.code = code; if (cause) e.cause = cause; return e; }

  const loading = {};
  function loadScript(name) {
    if (!loading[name]) {
      loading[name] = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = VENDOR + name;
        s.async = false;
        s.onload = () => resolve();
        s.onerror = () => { delete loading[name]; reject(fail("failed", new Error("load " + name))); };
        document.head.appendChild(s);
      });
    }
    return loading[name];
  }

  function readBuffer(file) {
    if (file.arrayBuffer) return file.arrayBuffer();
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      r.readAsArrayBuffer(file);
    });
  }

  function tidy(text) {
    return String(text || "")
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t ]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  /* ---------- PDF ---------- */
  async function pdfLib() {
    // Worker trước: khi có globalThis.pdfjsWorker, pdf.js chạy trên luồng chính, không cần tạo Web Worker.
    await loadScript("pdf.worker.min.js");
    await loadScript("pdf.min.js");
    const lib = window.pdfjsLib;
    if (!lib) throw fail("failed");
    lib.GlobalWorkerOptions.workerSrc = VENDOR + "pdf.worker.min.js";
    return lib;
  }
  function pageText(items) {
    let out = "";
    let lastY = null;
    for (const it of items) {
      if (typeof it.str !== "string") continue;
      const y = it.transform ? it.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > Math.max(2, (it.height || 0) * 0.5) && !out.endsWith("\n")) out += "\n";
      out += it.str;
      if (it.hasEOL) out += "\n";
      lastY = y;
    }
    return out.replace(/[ \t]{2,}/g, " ");
  }
  async function extractPdf(buf) {
    const lib = await pdfLib();
    let doc;
    try {
      doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, stopAtErrors: false }).promise;
    } catch (e) {
      if (e && (e.name === "PasswordException" || /password/i.test(e.message || ""))) throw fail("encrypted", e);
      throw fail("failed", e);
    }
    const parts = [];
    let chars = 0, truncated = false, realChars = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const tc = await page.getTextContent();
      const txt = tidy(pageText(tc.items));
      realChars += txt.replace(/\s/g, "").length;
      const block = (doc.numPages > 1 ? t("imp.page", { n }) + "\n" : "") + txt;
      parts.push(block);
      chars += block.length;
      page.cleanup && page.cleanup();
      if (chars > MAX_CHARS) { truncated = n < doc.numPages || chars > MAX_CHARS; break; }
    }
    const pages = doc.numPages;
    try { await doc.destroy(); } catch {}
    if (realChars === 0) throw fail("pdf-no-text");
    return { text: parts.join("\n\n"), kind: "pdf", pages, truncated };
  }

  /* ---------- Word .docx ---------- */
  async function extractDocx(buf) {
    await loadScript("mammoth.browser.min.js");
    if (!window.mammoth) throw fail("failed");
    let res;
    try { res = await window.mammoth.extractRawText({ arrayBuffer: buf }); }
    catch (e) { throw fail("failed", e); }
    return { text: tidy(res.value).replace(/\n{2,}/g, "\n"), kind: "docx", truncated: false };
  }

  /* ---------- Excel / CSV / ODS ---------- */
  async function extractSheet(buf, ext) {
    await loadScript("xlsx.full.min.js");
    const X = window.XLSX;
    if (!X) throw fail("failed");
    let wb;
    try {
      if (ext === "csv") {
        // CSV: đọc như UTF-8 (bỏ BOM) để giữ dấu tiếng Việt
        let s = new TextDecoder("utf-8").decode(new Uint8Array(buf));
        if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
        wb = X.read(s, { type: "string", raw: false });
      } else {
        wb = X.read(new Uint8Array(buf), { type: "array", cellDates: true });
      }
    } catch (e) {
      if (/password|encrypt/i.test((e && e.message) || "")) throw fail("encrypted", e);
      throw fail("failed", e);
    }
    const blocks = [];
    let chars = 0, truncated = false;
    for (const name of wb.SheetNames) {
      const ws = wb.Sheets[name];
      if (!ws) continue;
      const rows = X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "", blankrows: false, dateNF: "dd/mm/yyyy" });
      const lines = [];
      for (const r of rows) {
        const cells = r.map((c) => String(c == null ? "" : c).replace(/\s+/g, " ").trim());
        while (cells.length && !cells[cells.length - 1]) cells.pop();
        if (!cells.some((c) => c)) continue;
        if (lines.length >= MAX_ROWS) { truncated = true; break; }
        lines.push(cells.join(" | "));
      }
      if (!lines.length) continue;
      const block = `=== ${name} ===\n` + lines.join("\n");
      blocks.push(block);
      chars += block.length;
      if (chars > MAX_CHARS) { truncated = true; break; }
    }
    return { text: blocks.join("\n\n"), kind: "sheet", sheets: blocks.length, truncated };
  }

  window.labExtractText = async function (file) {
    const kind = kindOf(file);
    if (!kind) throw fail("failed");
    if (kind === "doc") throw fail("doc-legacy");
    if (file.size > MAX_BYTES) throw fail("too-large");
    let buf;
    try { buf = await readBuffer(file); } catch (e) { throw fail("failed", e); }
    // .docx đặt nhầm đuôi .doc (hoặc ngược lại): nhận diện theo chữ ký tệp
    const head = new Uint8Array(buf.slice(0, 8));
    const isZip = head[0] === 0x50 && head[1] === 0x4b;
    const isOle = head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0;
    let res;
    if (kind === "docx") {
      if (isOle) throw fail("doc-legacy");
      if (!isZip) throw fail("failed");
      res = await extractDocx(buf);
    } else if (kind === "pdf") res = await extractPdf(buf);
    else res = await extractSheet(buf, extOf(file));
    if (res.text.length > MAX_CHARS) { res.text = res.text.slice(0, MAX_CHARS); res.truncated = true; }
    if (!res.text.replace(/\s/g, "")) throw fail(kind === "pdf" ? "pdf-no-text" : "empty");
    return res;
  };

  window.labImportErrorText = function (code, fileName) {
    const k = "imp.err." + (["doc-legacy", "pdf-no-text", "encrypted", "too-large", "failed", "empty"].includes(code) ? code : "failed");
    return t(k, { f: fileName || "" });
  };
})();

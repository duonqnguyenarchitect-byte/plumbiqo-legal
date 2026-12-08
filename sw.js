/* Plumbiqo service worker — cache vỏ app để chạy ngoại tuyến.
   Đổi CACHE_VERSION mỗi lần phát hành để người dùng nhận bản mới. */
const CACHE_VERSION = "plumbiqo-v6.4.0-web10";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./privacy.html",
  "./terms.html",
  "./privacy-en.html",
  "./terms-en.html",
  "./lab/calc.js",
  "./lab/import.js",
  "./lab/tools.js",
  "./lab/annotate.js",
  "./lab/library.js",
  "./lab/forms.js",
  "./lab/quick.js",
  // web/lab/vendor/* (pdf.js, mammoth, SheetJS ~3 MB) được cache khi dùng lần đầu qua fetch bên dưới.
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // Chỉ xử lý GET cùng origin. KHÔNG đụng tới POST hay request tới OpenAI/proxy/trang tài trợ.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Vỏ app (trang, script lab/, manifest): ưu tiên mạng để luôn nhận bản mới; offline hoặc mạng quá chậm thì dùng cache.
  const isShell =
    req.mode === "navigate" ||
    (/\.(html|js|json)$/.test(url.pathname) && !url.pathname.includes("/lab/vendor/"));
  if (isShell) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const network = fetch(req, { cache: "no-cache" })
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res && res.ok ? res : null;
          })
          .catch(() => null);
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 4000));
        const first = await Promise.race([network, timeout]);
        if (first) return first;
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        const late = await network;
        if (late) return late;
        if (req.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
        return Response.error();
      })
    );
    return;
  }

  // Thư viện lớn (lab/vendor) và ảnh: cache trước, cập nhật nền cho lần sau.
  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) return cached;
      const res = await network;
      if (res) return res;
      // Offline và chưa có trong cache: với điều hướng, trả về trang chính.
      if (req.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
      return Response.error();
    })
  );
});

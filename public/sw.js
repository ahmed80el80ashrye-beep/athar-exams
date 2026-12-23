/* أثر — العمل بدون إنترنت
   غيّر VERSION فقط عند الحاجة لإجبار تحديث كامل للكاش. */
const VERSION = "athar-v14";
const CACHE = "athar-" + VERSION;

/* الملفات التي يجب أن تكون محفوظة قبل أول فتح بدون إنترنت */
const PRECACHE = [
  "/",
  "/index.html",
  "/data/schedule.json",
  "/data/students/y1.json",
  "/data/students/y2.json",
  "/data/students/y3.json",
  "/data/students/y4.json",
];

/* التثبيت: نحفظ القشرة والبيانات، ثم نلتقط أسماء الملفات المتغيّرة من HTML */
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.allSettled(
        PRECACHE.map(async (url) => {
          const res = await fetch(url, { cache: "reload" });
          if (res && res.ok) await cache.put(url, res);
        })
      );

      /* الملفات مثل /assets/index-XXXX.js لا نعرف اسمها مسبقًا، فنقرأها من صفحة HTML */
      try {
        const res = await fetch("/", { cache: "reload" });
        if (res && res.ok) {
          const html = await res.clone().text();
          await cache.put("/", res);
          const found = new Set();
          const re = /(?:src|href)="(\/assets\/[^"]+)"/g;
          let m;
          while ((m = re.exec(html)) !== null) found.add(m[1]);
          await Promise.allSettled(
            [...found].map(async (path) => {
              const r = await fetch(path, { cache: "reload" });
              if (r && r.ok) await cache.put(path, r);
            })
          );
        }
      } catch (e) {}

      await self.skipWaiting();
    })()
  );
});

/* التنشيط: نحذف كاش الإصدارات القديمة ونستلم الصفحات المفتوحة */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => (k === CACHE ? null : caches.delete(k))));
      await self.clients.claim();
    })()
  );
});

/* مفتاح الكاش: نتجاهل البارامترات مثل ?seat= حتى لا يتكرر نفس الملف */
function cacheKey(request) {
  const url = new URL(request.url);
  return url.origin + url.pathname;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js" || url.pathname === "/manifest.webmanifest") return;

  const isNavigation = request.mode === "navigate";
  const isData = url.pathname.startsWith("/data/");
  const key = isNavigation ? "/" : cacheKey(request);

  const cachePromise = caches.open(CACHE);

  const network = cachePromise
    .then((cache) =>
      fetch(request, { cache: "no-store" }).then(async (res) => {
        if (res && res.ok) {
          try {
            await cache.put(key, res.clone());
          } catch (e) {}
        }
        return res;
      })
    )
    .catch(() => null);

  event.waitUntil(network.catch(() => {}));

  event.respondWith(
    (async () => {
      const cache = await cachePromise;

      /* البيانات: الشبكة أولًا حتى لا يتغيّر موعد امتحان بدون أن يظهر */
      if (isData) {
        const fresh = await network;
        if (fresh) return fresh;
        const cached = await cache.match(key);
        if (cached) return cached;
        return new Response(JSON.stringify({ error: "offline" }), {
          status: 503,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }

      /* القشرة والأصول: الكاش أولًا والتحديث في الخلفية */
      const cached = await cache.match(key);
      if (cached) return cached;

      const fresh = await network;
      if (fresh) return fresh;

      if (isNavigation) {
        const shell = await cache.match("/");
        if (shell) return shell;
      }

      return new Response(
        '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لا يوجد اتصال</title></head><body style="font-family:system-ui;padding:2rem;text-align:center;background:#fffbf2;color:#082d1e"><h1>لا يوجد اتصال بالإنترنت</h1><p>افتح التطبيق مرة واحدة وأنت متصل ليُحفظ جدولك على جهازك.</p></body></html>',
        { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    })()
  );
});

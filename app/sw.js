const CACHE_NAME = "digital-freedom-v4";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-96.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-512-maskable.png",
  "./apple-touch-icon-180.png"
];

// تثبيت التطبيق وحفظ الملفات الأساسية بأمان
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      for (const file of FILES_TO_CACHE) {
        try {
          await cache.add(file);
        } catch (err) {
          console.warn("Skip caching file:", file, err);
        }
      }
    })
  );

  self.skipWaiting();
});

// تفعيل النسخة الجديدة وحذف النسخ القديمة الخاصة بهذا التطبيق فقط
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key =>
            key.startsWith("digital-freedom-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// تشغيل التطبيق وتوفير الملفات المحفوظة
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // الصفحات: الإنترنت أولاً، ثم النسخة المحفوظة
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();

            event.waitUntil(
              caches.open(CACHE_NAME).then(cache =>
                cache.put("./index.html", copy)
              )
            );
          }

          return response;
        })
        .catch(() => caches.match("./index.html"))
    );

    return;
  }

  // الملفات الأخرى: النسخة المحفوظة أولاً
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();

          event.waitUntil(
            caches.open(CACHE_NAME).then(cache =>
              cache.put(request, copy)
            )
          );
        }

        return response;
      });
    })
  );
});

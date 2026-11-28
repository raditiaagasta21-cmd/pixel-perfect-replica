function isAppWorker(registration: ServiceWorkerRegistration): boolean {
  const workers = [registration.active, registration.waiting, registration.installing];
  return workers.some((worker) => {
    if (!worker) return false;
    try {
      return new URL(worker.scriptURL).pathname === "/sw.js";
    } catch {
      return false;
    }
  });
}

function isPreviewOrBlockedHost(hostname: string): boolean {
  const previewDomain = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/;
  const devDomain = /^project--[a-z0-9-]+-dev\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/;
  return previewDomain.test(hostname) ||
    devDomain.test(hostname) ||
    hostname === "lovableproject.com" || hostname.endsWith(".lovableproject.com") ||
    hostname === "lovableproject-dev.com" || hostname.endsWith(".lovableproject-dev.com") ||
    hostname === "beta.lovable.dev" || hostname.endsWith(".beta.lovable.dev");
}

export async function registerOfflineWorker(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const hostname = window.location.hostname.toLowerCase();
  const isFramed = window.self !== window.top;
  const isBlocked = !import.meta.env.PROD || isFramed || isPreviewOrBlockedHost(hostname) ||
    new URLSearchParams(window.location.search).has("sw") &&
      new URLSearchParams(window.location.search).get("sw") === "off";

  const registrations = await navigator.serviceWorker.getRegistrations().catch(() => []);
  if (isBlocked) {
    await Promise.allSettled(registrations.filter(isAppWorker).map((registration) => registration.unregister()));
    return;
  }

  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  void (async () => {
    try {
      const cache = await caches.open(`workbox-runtime-${registration.scope}`);
      const pagePath = window.location.pathname;
      if (!(await cache.match(pagePath))) await cache.add(pagePath);
    } catch {
      // The service worker remains useful if the current-page warmup is unavailable.
    }
  })();
}
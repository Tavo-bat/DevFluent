import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

const PWA_RELOAD_GUARD_KEY = 'devfluent_pwa_reload_ts';
const PWA_RELOAD_COOLDOWN_MS = 15_000;

function triggerSafeSingleReload(): void {
  if (typeof window === 'undefined') return;
  try {
    const lastReloadRaw = window.sessionStorage.getItem(PWA_RELOAD_GUARD_KEY);
    const lastReload = lastReloadRaw ? Number(lastReloadRaw) : 0;
    if (Number.isFinite(lastReload) && Date.now() - lastReload < PWA_RELOAD_COOLDOWN_MS) {
      return;
    }
    window.sessionStorage.setItem(PWA_RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  window.location.reload();
}

let pwaUpdateHandlersInitialized = false;

export function setupPwaUpdateHandlers(): void {
  if (typeof window === 'undefined' || pwaUpdateHandlersInitialized) return;
  pwaUpdateHandlersInitialized = true;

  // Recover automatically if a stale HTML tries to load an outdated hashed chunk
  window.addEventListener('vite:preloadError', (event) => {
    if (typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    triggerSafeSingleReload();
  });

  if (!('serviceWorker' in navigator)) return;

  // Only reload when an already-active Service Worker is replaced by a newer version
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloadedForControllerChange = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloadedForControllerChange) return;
    reloadedForControllerChange = true;
    triggerSafeSingleReload();
  });

  // Check for fresh SW deployments when returning to an installed PWA
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    navigator.serviceWorker
      .getRegistration()
      .then((registration) => registration?.update())
      .catch(() => {
        // Ignore offline update check failures
      });
  });
}

"use client";

import { useEffect, useState } from "react";
import { X, Download, Share, PlusSquare, MoreVertical } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "ios" | "android" | null;

export function InstallPwaBanner() {
  const [platform, setPlatform] = useState<Platform>(null);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone) return;

    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);

    if (!isIos && !isAndroid) return;

    const wasDismissed =
      window.sessionStorage.getItem("pwa_banner_dismissed") === "1";
    if (wasDismissed) return;

    setPlatform(isIos ? "ios" : "android");
    setDismissed(false);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDismissed(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (dismissed || !platform) return null;

  const handleDismiss = () => {
    window.sessionStorage.setItem("pwa_banner_dismissed", "1");
    setDismissed(true);
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDismissed(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <img
          src="/icons/vh_favicon.png"
          alt="Logo Vase d'Honneur"
          className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-contain p-1 dark:border-slate-800"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Installer ChurchManager
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Accédez rapidement à l&apos;application depuis votre écran
                d&apos;accueil.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Fermer"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {platform === "android" && (
            <div className="mt-3">
              {deferredPrompt ? (
                <button
                  type="button"
                  onClick={handleAndroidInstall}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <Download className="h-4 w-4" />
                  Installer l&apos;application
                </button>
              ) : (
                <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <span>1. Appuyez sur le menu</span>
                    <MoreVertical className="inline h-3.5 w-3.5 shrink-0" />
                    <span>en haut à droite</span>
                  </p>
                  <p className="mt-1">
                    2. Choisissez{" "}
                    <strong>&laquo; Installer l&apos;application &raquo;</strong>{" "}
                    ou{" "}
                    <strong>
                      &laquo; Ajouter à l&apos;écran d&apos;accueil &raquo;
                    </strong>
                  </p>
                </div>
              )}
            </div>
          )}

          {platform === "ios" && (
            <div className="mt-3">
              {!showIosGuide ? (
                <button
                  type="button"
                  onClick={() => setShowIosGuide(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <Download className="h-4 w-4" />
                  Comment installer sur iPhone / iPad
                </button>
              ) : (
                <div className="space-y-1.5 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <span>1. Appuyez sur</span>
                    <Share className="inline h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <strong>Partager</strong>
                    <span>dans Safari</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span>2. Choisissez</span>
                    <PlusSquare className="inline h-3.5 w-3.5 shrink-0" />
                    <strong>&laquo; Sur l&apos;écran d&apos;accueil &raquo;</strong>
                  </p>
                  <p>
                    3. Appuyez sur <strong>&laquo; Ajouter &raquo;</strong> en
                    haut à droite
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

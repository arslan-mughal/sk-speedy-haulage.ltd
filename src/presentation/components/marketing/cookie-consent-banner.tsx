"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";

const CONSENT_COOKIE_NAME = "cookie_consent";
const CONSENT_MAX_AGE_DAYS = 365;
const REOPEN_EVENT = "cookie-preferences:open";

function readConsentCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE_NAME}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function writeConsentCookie(value: "accepted" | "necessary-only") {
  const maxAgeSeconds = CONSENT_MAX_AGE_DAYS * 24 * 60 * 60;
  document.cookie = `${CONSENT_COOKIE_NAME}=${value}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

/**
 * Footer link that reopens the banner so a visitor can change their mind
 * later, without needing to clear cookies manually. Lives in footer.tsx;
 * exported from here so the open/close state stays owned by one component.
 */
export function CookiePreferencesLink() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(REOPEN_EVENT))}
      className="hover:text-amber"
    >
      Cookie preferences
    </button>
  );
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleReopen() {
      setVisible(true);
    }

    // The initial check reads an external system (document.cookie), so —
    // per the "subscribe to an external system, setState in a callback"
    // pattern — it's dispatched as a callback rather than called directly
    // and synchronously in the effect body.
    const timer = setTimeout(() => {
      if (!readConsentCookie()) handleReopen();
    }, 0);

    window.addEventListener(REOPEN_EVENT, handleReopen);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(REOPEN_EVENT, handleReopen);
    };
  }, []);

  function handleChoice(choice: "accepted" | "necessary-only") {
    writeConsentCookie(choice);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie notice"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-ink text-cargo shadow-[0_-4px_20px_rgba(0,0,0,0.15)]"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6">
        <Cookie className="hidden h-5 w-5 shrink-0 text-amber sm:block" />
        <p className="flex-1 text-sm text-cargo/80">
          We use necessary cookies to make this site work. See our{" "}
          <Link href="/cookie-policy" className="text-amber underline underline-offset-4">
            Cookie Policy
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="text-amber underline underline-offset-4">
            Privacy Policy
          </Link>{" "}
          for details.
        </p>
        <div className="flex w-full shrink-0 gap-3 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleChoice("necessary-only")}
            className="flex-1 border-cargo/20 text-cargo hover:border-amber hover:bg-transparent hover:text-amber sm:flex-none"
          >
            Necessary only
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleChoice("accepted")}
            className="flex-1 sm:flex-none"
          >
            Accept all
          </Button>
        </div>
      </div>
    </div>
  );
}

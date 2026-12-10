'use client';

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="hover:text-[#2a6e4e] transition-colors"
      onClick={() => window.dispatchEvent(new Event('gms:open-consent'))}
    >
      Cookie Settings
    </button>
  );
}

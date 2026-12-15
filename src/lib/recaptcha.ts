"use client";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
    };
  }
}

export const executeRecaptcha = async (action: string) => {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey) {
    if (process.env.NODE_ENV === "development") return undefined;
    throw new Error("reCAPTCHA is not configured");
  }
  if (!window.grecaptcha) throw new Error("reCAPTCHA is not ready");
  await new Promise<void>((resolve) => window.grecaptcha!.ready(resolve));
  return window.grecaptcha.execute(siteKey, { action });
};

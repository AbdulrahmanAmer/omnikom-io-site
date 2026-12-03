/* Cloudflare Turnstile (spam check), shared by the Get Started form and the booking pop-up. The script loads only once
   someone starts filling in one of them. */
export const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__omkLeadTs";
export const SITE_KEY = "0x4AAAAAAGPCkVgN0Jhhe11K";
export const TEST_SITE_KEY = "1x00000000000000000000AA"; // Cloudflare's always-pass key, local testing only
// Measured on live (2026-12-03): 4.4 to 7.7 s from the first start to the token; 12 s left no margin on a slow session.
export const TOKEN_WAIT_MS = 30_000;

export interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id?: string): void;
  remove(id?: string): void;
  getResponse(id?: string): string | undefined;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
    __omkLeadTs?: () => void;
  }
}

/** The real key on omnikom.io, Cloudflare's test key on localhost. */
export function turnstileSiteKey() {
  return /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) ? TEST_SITE_KEY : SITE_KEY;
}

let turnstileLoader: Promise<void> | undefined;
export function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  turnstileLoader ??= new Promise<void>((resolve, reject) => {
    window.__omkLeadTs = () => resolve();
    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onerror = () => {
      turnstileLoader = undefined;
      script.remove();
      reject(new Error("turnstile"));
    };
    document.head.appendChild(script);
  });
  return turnstileLoader;
}

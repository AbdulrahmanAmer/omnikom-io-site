// First-touch campaign tags (utm_*), kept for this browser tab so the Get Started form can send them with a lead.
export const UTM_KEY = "omnikom-utm";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

export function rememberUtm(search: string) {
  try {
    if (sessionStorage.getItem(UTM_KEY)) return;
    const params = new URLSearchParams(search);
    const kept = new URLSearchParams();
    for (const key of UTM) {
      const value = params.get(key);
      if (value) kept.set(key, value.slice(0, 200));
    }
    if ([...kept.keys()].length) sessionStorage.setItem(UTM_KEY, kept.toString());
  } catch {
    /* storage blocked */
  }
}

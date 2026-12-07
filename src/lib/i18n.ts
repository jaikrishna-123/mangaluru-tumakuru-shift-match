// All UI copy lives here so Kannada (kn) can be added without touching pages.
export type Lang = "en" | "kn";
const en = {
  tagline: "Find Flexible Jobs. Earn While You Learn.",
  findJobs: "Find jobs",
  privacyStrip: "Your number stays private until you're hired",
  hiring: "Hiring?",
  postJob: "Post a job",
  womenFriendly: "Women-friendly",
  verified: "Verified by Find My Work",
  apply: "Apply now",
  login: "Login",
};
export type Dict = typeof en;
const dicts: Record<Lang, Partial<Dict>> = { en, kn: {} };
export function t(key: keyof Dict, lang: Lang = "en"): string {
  return dicts[lang][key] ?? en[key];
}

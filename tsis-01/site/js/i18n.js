// i18n.js — loads lang/<code>.json and swaps every [data-i18n] element's text.
// Keeps the visitor on the same page/section when switching language (only text changes,
// the URL hash and scroll position are untouched).

const SUPPORTED_LANGS = ["kk", "ru", "en"];
const DEFAULT_LANG = "ru";
const STORAGE_KEY = "tsis01-lang";

function getNested(obj, path) {
  return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

async function loadLang(code) {
  const res = await fetch(`lang/${code}.json`);
  if (!res.ok) {
    throw new Error(`Could not load language file: lang/${code}.json`);
  }
  return res.json();
}

function applyTranslations(dict) {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const value = getNested(dict, key);
    if (value !== undefined) {
      el.textContent = value;
    }
  });

  // Same idea as [data-i18n], but for an attribute (currently only alt text on
  // meaningful <img> elements) instead of the element's visible text content.
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    const value = getNested(dict, key);
    if (value !== undefined) {
      el.setAttribute("alt", value);
    }
  });

  if (dict.meta) {
    if (dict.meta.title) document.title = dict.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict.meta.description) metaDesc.setAttribute("content", dict.meta.description);
  }
}

function setActiveButton(code) {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const isActive = btn.getAttribute("data-lang") === code;
    btn.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

// Reads/writes localStorage defensively: some browsers (privacy mode, disabled
// storage) throw on access. A failure here must never break the language switch
// itself - it should just mean the choice isn't remembered across reloads.
function safeGetStoredLang() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    console.warn("localStorage unavailable, language choice won't persist:", err);
    return null;
  }
}

function safeSetStoredLang(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch (err) {
    console.warn("localStorage unavailable, language choice won't persist:", err);
  }
}

function showLoadError(dict) {
  const el = document.getElementById("i18n-error");
  if (!el) return;
  const msg = dict && dict.errors && dict.errors.load_failed;
  if (msg) {
    el.textContent = msg;
    el.hidden = false;
  }
}

function hideLoadError() {
  const el = document.getElementById("i18n-error");
  if (el) el.hidden = true;
}

async function setLanguage(code) {
  if (!SUPPORTED_LANGS.includes(code)) code = DEFAULT_LANG;
  try {
    const dict = await loadLang(code);
    applyTranslations(dict);
    document.documentElement.setAttribute("lang", code);
    setActiveButton(code);
    safeSetStoredLang(code);
    hideLoadError();
  } catch (err) {
    console.error(err);
    // Visible, translated validation message - not just a console log - so a
    // real visitor (not only a developer) learns the switch didn't work.
    try {
      const fallback = await loadLang(DEFAULT_LANG);
      showLoadError(fallback);
    } catch (fallbackErr) {
      console.error(fallbackErr);
    }
  }
}

function detectInitialLang() {
  const saved = safeGetStoredLang();
  if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  const browserLang = (navigator.language || "").slice(0, 2);
  if (SUPPORTED_LANGS.includes(browserLang)) return browserLang;
  return DEFAULT_LANG;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.getAttribute("data-lang")));
  });
  setLanguage(detectInitialLang());
});

import {
  DEFAULT_LANG,
  SUPPORTED_LANGS,
  translations,
  getNestedValue,
} from "../i18n/translations.js";

const STORAGE_KEY = "kjas-lang";

export function getLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_LANG;
}

export function t(key, lang = getLang()) {
  const dict = translations[lang] || translations[DEFAULT_LANG];
  const val = getNestedValue(dict, key);
  if (val !== undefined) return val;
  return getNestedValue(translations[DEFAULT_LANG], key) ?? key;
}

export function applyTranslations(lang = getLang()) {
  const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  document.documentElement.lang = activeLang;

  // Update page title if a title key is defined on <main> or <body>
  const titleHolder = document.querySelector("[data-i18n-page-title]");
  if (titleHolder) {
    const titleKey = titleHolder.getAttribute("data-i18n-page-title");
    if (titleKey) {
      const translatedTitle = t(titleKey, activeLang);
      if (translatedTitle && translatedTitle !== titleKey) {
        document.title = translatedTitle;
      }
    }
  }

  // Plain text elements
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    const translated = t(key, activeLang);
    if (translated !== undefined) {
      el.textContent = translated;
    }
  });

  // Rich HTML elements
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    if (!key) return;
    const translated = t(key, activeLang);
    if (translated !== undefined) {
      el.innerHTML = translated;
    }
  });

  // Aria-label attributes
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (!key) return;
    const translated = t(key, activeLang);
    if (translated !== undefined) {
      el.setAttribute("aria-label", translated);
    }
  });

  // Inline bilingual text elements (e.g. project details / dynamic items)
  document.querySelectorAll("[data-lang-en][data-lang-id]").forEach((el) => {
    const text =
      activeLang === "id"
        ? el.getAttribute("data-lang-id")
        : el.getAttribute("data-lang-en");
    if (text !== null) {
      el.textContent = text;
    }
  });

  // Update language switcher button styles
  document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
    const btnLang = btn.getAttribute("data-lang-switch");
    const isActive = btnLang === activeLang;
    btn.setAttribute("aria-pressed", String(isActive));
    if (isActive) {
      btn.classList.add("bg-primary", "text-white", "shadow-sm");
      btn.classList.remove("text-slate-600", "hover:text-primary");
    } else {
      btn.classList.remove("bg-primary", "text-white", "shadow-sm");
      btn.classList.add("text-slate-600", "hover:text-primary");
    }
  });

  window.dispatchEvent(
    new CustomEvent("kjas:lang-change", { detail: { lang: activeLang } }),
  );
}

export function setLang(lang) {
  const nextLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  try {
    localStorage.setItem(STORAGE_KEY, nextLang);
  } catch {
    // Ignore storage access errors
  }
  applyTranslations(nextLang);
}

export function initI18n() {
  // Attach listeners to all language switch buttons
  document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
    if (btn.dataset.i18nBound === "true") return;
    btn.dataset.i18nBound = "true";
    btn.addEventListener("click", () => {
      const targetLang = btn.getAttribute("data-lang-switch");
      if (targetLang) setLang(targetLang);
    });
  });

  applyTranslations(getLang());
}

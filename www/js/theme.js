// ===== الوضع الليلي / النهاري =====
(function () {
  const STORAGE_KEY = "theme";

  function applyThemeToDOM(theme) {
    const isDark = theme === "dark";
    const body = document.body;
    if (body) {
      body.classList.toggle("dark-mode", isDark);
    }
    document.querySelectorAll(".theme-toggle, #themeToggle").forEach((btn) => {
      btn.textContent = isDark ? "☀️" : "🌙";
      btn.setAttribute("aria-label", isDark ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي");
      btn.setAttribute("title", isDark ? "الوضع النهاري" : "الوضع الليلي");
    });
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) || "light";
    } catch (e) {
      return "light";
    }
  }

  function setTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
    applyThemeToDOM(theme);
  }

  function toggleTheme() {
    const isDark = document.body && document.body.classList.contains("dark-mode");
    setTheme(isDark ? "light" : "dark");
  }

  window.applyThemeToDOM = applyThemeToDOM;
  window.toggleTheme = toggleTheme;
  window.setTheme = setTheme;

  // تطبيق فوري قبل اكتمال التحميل لتفادي الوميض
  applyThemeToDOM(getSavedTheme());

  document.addEventListener("DOMContentLoaded", () => {
    applyThemeToDOM(getSavedTheme());
    document.querySelectorAll(".theme-toggle, #themeToggle").forEach((btn) => {
      btn.removeAttribute("onclick");
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        toggleTheme();
      });
    });
  });
})();

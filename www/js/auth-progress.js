// ============================================
// Google Sign-In & Per-Subject Progress System
// ============================================
// ضع هنا Google OAuth Client ID الخاص بك من Google Cloud Console
// مثال: "1234567890-abcdefg.apps.googleusercontent.com"
const GOOGLE_CLIENT_ID = "";

const AUTH_STORAGE_KEY = "nursing_quiz_user_v1";
const PROGRESS_PREFIX = "nursing_quiz_progress_v1_";

// Decode JWT from Google Identity Services without external dependencies
function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } else {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  }
  updateHeaderAccountUI();
  refreshAllProgressViews();
}

function getUserStorageKey() {
  const user = getCurrentUser();
  return PROGRESS_PREFIX + (user && user.email ? user.email.toLowerCase() : "guest");
}

function getAllProgress() {
  try {
    const raw = localStorage.getItem(getUserStorageKey());
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveLectureAttempt(subjectId, lectureId, score, total, mode) {
  if (!subjectId || !lectureId || !total) return;
  const all = getAllProgress();
  if (!all[subjectId]) all[subjectId] = {};

  const percent = Math.round((score / total) * 100);
  const prev = all[subjectId][lectureId];

  all[subjectId][lectureId] = {
    lastScore: score,
    lastTotal: total,
    lastPercent: percent,
    bestPercent: prev ? Math.max(prev.bestPercent || 0, percent) : percent,
    attempts: prev ? (prev.attempts || 1) + 1 : 1,
    passed: (prev && prev.passed) || percent >= 60,
    lastMode: mode || "all",
    updatedAt: new Date().toISOString()
  };

  localStorage.setItem(getUserStorageKey(), JSON.stringify(all));
  refreshAllProgressViews();
}

function getLectureProgress(subjectId, lectureId) {
  const all = getAllProgress();
  return all[subjectId] ? all[subjectId][lectureId] || null : null;
}

function getSubjectStats(subjectId) {
  const subject = typeof SUBJECTS !== "undefined" ? SUBJECTS[subjectId] : null;
  if (!subject) return { completed: 0, attempted: 0, total: 0, percent: 0 };

  const total = subject.lectures.length;
  const subjProg = getAllProgress()[subjectId] || {};
  let completed = 0;
  let attempted = 0;

  subject.lectures.forEach((lec) => {
    const p = subjProg[lec.id];
    if (p) {
      attempted++;
      if (p.passed) completed++;
    }
  });

  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, attempted, total, percent };
}

function getOverallStats() {
  if (typeof SUBJECTS === "undefined") return { completed: 0, attempted: 0, total: 0, percent: 0 };
  let completed = 0;
  let attempted = 0;
  let total = 0;

  Object.keys(SUBJECTS).forEach((subjId) => {
    const st = getSubjectStats(subjId);
    completed += st.completed;
    attempted += st.attempted;
    total += st.total;
  });

  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, attempted, total, percent };
}

// ===== Google Sign-In Handlers =====
window.handleGoogleCredentialResponse = function (response) {
  const payload = parseJwt(response.credential);
  if (!payload) return;

  // دمج تقدم الزائر لو كان حل حاجات قبل تسجيل الدخول
  const guestRaw = localStorage.getItem(PROGRESS_PREFIX + "guest");
  const userObj = {
    name: payload.name || "طالب تمريض",
    email: payload.email,
    picture: payload.picture || "",
    provider: "google"
  };

  setCurrentUser(userObj);

  if (guestRaw) {
    try {
      const guestData = JSON.parse(guestRaw);
      const userData = getAllProgress();
      Object.keys(guestData).forEach((subjId) => {
        if (!userData[subjId]) userData[subjId] = {};
        Object.keys(guestData[subjId]).forEach((lecId) => {
          if (!userData[subjId][lecId]) {
            userData[subjId][lecId] = guestData[subjId][lecId];
          }
        });
      });
      localStorage.setItem(getUserStorageKey(), JSON.stringify(userData));
      refreshAllProgressViews();
    } catch (e) {}
  }

  renderAccountModalContent();
};

function signInQuickStudent(nameInput, emailInput) {
  const name = (nameInput || "").trim() || "طالب تمريض";
  const email = (emailInput || "").trim() || "student@nursing.local";
  setCurrentUser({
    name,
    email,
    picture: "",
    provider: "local"
  });
  renderAccountModalContent();
}

function signOutUser() {
  if (window.google && google.accounts && google.accounts.id) {
    google.accounts.id.disableAutoSelect();
  }
  setCurrentUser(null);
  renderAccountModalContent();
}

// ===== Header & Modal UI =====
function ensureHeaderControls() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  let actions = header.querySelector(".header-actions");
  if (!actions) {
    actions = document.createElement("div");
    actions.className = "header-actions";

    const existingToggle = header.querySelector(".theme-toggle");
    if (existingToggle) {
      actions.appendChild(existingToggle);
    }
    header.appendChild(actions);
  }

  if (!document.getElementById("accountBtn")) {
    const btn = document.createElement("button");
    btn.id = "accountBtn";
    btn.type = "button";
    btn.className = "account-btn";
    btn.onclick = openAccountModal;
    actions.prepend(btn);
  }

  updateHeaderAccountUI();
}

function updateHeaderAccountUI() {
  const btn = document.getElementById("accountBtn");
  if (!btn) return;
  const user = getCurrentUser();
  const overall = getOverallStats();

  if (user) {
    const avatarHtml = user.picture
      ? `<img src="${user.picture}" alt="" class="account-avatar">`
      : `<span>👤</span>`;
    btn.innerHTML = `${avatarHtml}<span>${user.name.split(" ")[0]}</span><span>(${overall.percent}%)</span>`;
  } else {
    btn.innerHTML = `<span>🔐</span><span>تسجيل الدخول والتقدم (${overall.percent}%)</span>`;
  }
}

function openAccountModal() {
  let backdrop = document.getElementById("authModalBackdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "authModalBackdrop";
    backdrop.className = "auth-modal-backdrop";
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAccountModal();
    });
    document.body.appendChild(backdrop);
  }
  backdrop.classList.remove("hidden");
  renderAccountModalContent();
}

function closeAccountModal() {
  const backdrop = document.getElementById("authModalBackdrop");
  if (backdrop) backdrop.classList.add("hidden");
}

function renderAccountModalContent() {
  const backdrop = document.getElementById("authModalBackdrop");
  if (!backdrop) return;

  const user = getCurrentUser();
  const overall = getOverallStats();

  const avatarMarkup = user && user.picture
    ? `<img src="${user.picture}" alt="" class="auth-header-avatar">`
    : `<div class="auth-header-avatar">${user ? "🎓" : "🔐"}</div>`;

  let authSectionHtml = "";
  if (user) {
    authSectionHtml = `
      <div class="auth-header">
        ${avatarMarkup}
        <div class="auth-header-info">
          <h3>${user.name}</h3>
          <p>${user.email}</p>
          <span class="auth-badge">${user.provider === "google" ? "مسجل بحساب Google" : "حساب طالب محفوظ على الجهاز"}</span>
          <div>
            <button type="button" class="btn-logout" onclick="signOutUser()">تسجيل الخروج</button>
          </div>
        </div>
      </div>
    `;
  } else {
    authSectionHtml = `
      <div class="auth-header">
        ${avatarMarkup}
        <div class="auth-header-info">
          <h3>حساب الطالب ومتابعة التقدم</h3>
          <p>سجّل دخولك لحفظ درجاتك ونسبة إنجازك في كل مادة</p>
        </div>
      </div>
      <div class="google-login-box">
        <p>سجّل الدخول بحساب Google لمزامنة تقدمك وحفظ محاولاتك:</p>
        <div id="g_id_signin_container" class="google-btn-wrap"></div>
        ${!GOOGLE_CLIENT_ID ? `
          <div style="margin-top:0.8rem;display:flex;flex-direction:column;gap:0.5rem;max-width:340px;margin-inline:auto;">
            <input id="quickStudentName" type="text" placeholder="اكتب اسمك (مثال: مختار الشريف)" style="padding:0.55rem 0.85rem;border-radius:10px;border:1px solid var(--border);background:var(--card);color:var(--text);font-family:inherit;">
            <input id="quickStudentEmail" type="email" placeholder="البريد الإلكتروني (اختياري)" style="padding:0.55rem 0.85rem;border-radius:10px;border:1px solid var(--border);background:var(--card);color:var(--text);font-family:inherit;">
            <button type="button" class="btn-google" style="justify-content:center;" onclick="signInQuickStudent(document.getElementById('quickStudentName').value, document.getElementById('quickStudentEmail').value)">
              <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              <span>تسجيل الدخول وحفظ التقدم</span>
            </button>
          </div>
        ` : ""}
      </div>
    `;
  }

  let subjectsHtml = "";
  if (typeof SUBJECTS !== "undefined") {
    Object.keys(SUBJECTS).forEach((subjId) => {
      const subj = SUBJECTS[subjId];
      const st = getSubjectStats(subjId);
      const isComplete = st.total > 0 && st.completed === st.total;
      subjectsHtml += `
        <div class="subj-prog-item">
          <div class="subj-prog-top">
            <a href="subject.html?subject=${subjId}" class="subj-prog-name">${subj.titleAr}</a>
            <span class="subj-prog-stats">${st.completed} / ${st.total} محاضرة (${st.percent}%)</span>
          </div>
          <div class="subj-prog-bar">
            <div class="subj-prog-fill ${isComplete ? "complete" : ""}" style="width:${st.percent}%"></div>
          </div>
        </div>
      `;
    });
  }

  backdrop.innerHTML = `
    <div class="auth-modal" role="dialog" aria-modal="true">
      <button type="button" class="auth-close" onclick="closeAccountModal()" title="إغلاق">✕</button>
      ${authSectionHtml}
      <div class="overall-progress-card">
        <div class="overall-top">
          <span>إجمالي التقدم في الترم</span>
          <span>${overall.percent}%</span>
        </div>
        <div class="overall-bar">
          <div class="overall-bar-fill" style="width:${overall.percent}%"></div>
        </div>
        <div class="overall-sub">أنجزت ${overall.completed} من أصل ${overall.total} محاضرة (بنسبة نجاح 60% فأكثر)</div>
      </div>
      <div class="modal-section-title">مؤشر التقدم في كل مادة</div>
      <div class="subj-progress-list">
        ${subjectsHtml}
      </div>
    </div>
  `;

  if (typeof window.applyThemeToDOM === 'function') {
    try { window.applyThemeToDOM(localStorage.getItem('theme') || 'light'); } catch (e) {}
  }

  if (!user && GOOGLE_CLIENT_ID && window.google && google.accounts && google.accounts.id) {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredentialResponse
    });
    const container = document.getElementById("g_id_signin_container");
    if (container) {
      google.accounts.id.renderButton(container, {
        theme: "outline",
        size: "large",
        text: "signin_with",
        shape: "pill",
        locale: "ar"
      });
    }
  }
}

// ===== Update Progress Indicators across index.html & subject.html =====
function refreshAllProgressViews() {
  updateHeaderAccountUI();

  // 1. index.html subject cards
  document.querySelectorAll(".subject-card").forEach((card) => {
    const href = card.getAttribute("href") || "";
    const match = href.match(/subject=([^&]+)/);
    if (!match) return;
    const subjId = match[1];
    const st = getSubjectStats(subjId);

    let wrap = card.querySelector(".card-progress-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "card-progress-wrap";
      card.appendChild(wrap);
    }
    const isComplete = st.total > 0 && st.completed === st.total;
    wrap.innerHTML = `
      <div class="card-progress-meta">
        <span>التقدم: ${st.completed}/${st.total}</span>
        <span>${st.percent}%</span>
      </div>
      <div class="card-progress-bar">
        <div class="card-progress-fill ${isComplete ? "complete" : ""}" style="width:${st.percent}%"></div>
      </div>
    `;
  });

  // 2. subject.html banner & lecture items
  if (typeof window.renderSubjectLectures === "function") {
    window.renderSubjectLectures();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  ensureHeaderControls();
  refreshAllProgressViews();
});

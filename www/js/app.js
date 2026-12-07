// ===== أدوات =====
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ===== حالة الكويز =====
let QUIZ = null;
let quizQuestions = [];
let currentIndex = 0;
let score = 0;
let answered = false;
let wrongQuestions = [];
let currentSubjectId = null;
let currentLectureId = null;
let currentMode = "all";

function updatePrevAttemptBanner() {
  const banner = document.getElementById("prevAttemptBanner");
  if (!banner || typeof getLectureProgress !== "function") return;
  const prog = getLectureProgress(currentSubjectId, currentLectureId);
  if (!prog) {
    banner.classList.add("hidden");
    return;
  }
  banner.classList.remove("hidden");
  banner.innerHTML = `
    <div class="prev-attempt-info">
      <strong>محاولة سابقة محفوظة:</strong> أفضل نتيجة <strong>${prog.bestPercent}%</strong> · آخر نتيجة ${prog.lastScore}/${prog.lastTotal} (${prog.lastPercent}%) · عدد المحاولات: ${prog.attempts}
    </div>
    <span class="lec-retry-tag">يمكنك إعادة الحل في أي وقت ↻</span>
  `;
}

// ===== تشغيل صفحة الحل =====
(function initQuizPage() {
  const subjectId = getParam("subject");
  const lectureId = getParam("lecture");
  currentSubjectId = subjectId;
  currentLectureId = lectureId;

  const subject = SUBJECTS[subjectId];
  if (!subject) { location.href = "index.html"; return; }

  const lecture = subject.lectures.find(l => l.id === lectureId);
  if (!lecture) { location.href = `subject.html?subject=${subjectId}`; return; }

  document.title = lecture.title;
  document.getElementById("quizTitle").textContent = lecture.title;
  document.getElementById("quizSubtitle").textContent = subject.titleAr + " · by MN & M.SH";
  document.getElementById("backToSubject").href = `subject.html?subject=${subjectId}`;
  document.getElementById("backBtn").href = `subject.html?subject=${subjectId}`;
  const fcLink = document.getElementById("flashcardsLink");
  if (fcLink) fcLink.href = `flashcards.html?subject=${subjectId}&lecture=${lectureId}`;

  updatePrevAttemptBanner();

  loadLectureData(subjectId, lectureId, (data) => {
    if (!data) {
      document.body.innerHTML = `
        <div style="text-align:center;padding:4rem 1rem;font-family:'Segoe UI',Tahoma,sans-serif">
          <h2 style="color:#0a5c63">الأسئلة هتضاف قريباً</h2>
          <p style="color:#6b7c7e;margin:1rem 0">المحاضرة دي لسه مش مرفوعة.</p>
          <a href="subject.html?subject=${subjectId}" style="color:#0e7c86">→ العودة للمحاضرات</a>
        </div>`;
      return;
    }
    QUIZ = data;
    setupModeButtons();
  });
})();

function loadLectureData(subjectId, lectureId, cb) {
  const script = document.createElement("script");
  script.src = `js/data/${subjectId}/${lectureId}.js`;
  script.onload = () => cb(window.LECTURE_DATA || null);
  script.onerror = () => cb(null);
  document.body.appendChild(script);
}

function setupModeButtons() {
  const mcqCount = (QUIZ.mcq || []).length;
  const tfCount = (QUIZ.tf || []).length;
  const total = mcqCount + tfCount;

  const btns = document.querySelectorAll(".mode-btn");
  if (btns[0]) btns[0].textContent = `${mcqCount} MCQ`;
  if (btns[1]) btns[1].textContent = `${tfCount} True / False`;
  if (btns[2]) btns[2].textContent = `الكل (${total})`;

  btns.forEach(btn => {
    btn.addEventListener("click", () => startQuiz(btn.dataset.mode));
  });
}

function runQuestions(list, modeLabel) {
  if (!list || list.length === 0) {
    alert("لا توجد أسئلة في هذا النوع.");
    return;
  }

  currentMode = modeLabel || "all";
  quizQuestions = shuffle(list);
  currentIndex = 0;
  score = 0;
  answered = false;
  wrongQuestions = [];

  document.getElementById("modeSelect").classList.add("hidden");
  document.getElementById("resultArea").classList.add("hidden");
  document.getElementById("quizArea").classList.remove("hidden");
  renderQuestion();
}

function startQuiz(mode) {
  let list = [];
  if (mode === "mcq") list = (QUIZ.mcq || []).map(q => ({ type: "mcq", ...q }));
  else if (mode === "tf") list = (QUIZ.tf || []).map(q => ({ type: "tf", ...q }));
  else list = [
    ...(QUIZ.mcq || []).map(q => ({ type: "mcq", ...q })),
    ...(QUIZ.tf || []).map(q => ({ type: "tf", ...q }))
  ];

  runQuestions(list, mode);
}

function startWrongQuestionsQuiz() {
  const retryList = wrongQuestions.map(wq => {
    if (wq.type === "mcq") {
      return {
        type: "mcq",
        q: wq.q,
        options: wq.options,
        correct: wq.correct,
        explanation: wq.explanation
      };
    }
    return {
      type: "tf",
      q: wq.q,
      correct: wq.correct,
      explanation: wq.explanation
    };
  });

  runQuestions(retryList, "wrong-retry");
}

function renderQuestion() {
  answered = false;
  const q = quizQuestions[currentIndex];
  const total = quizQuestions.length;

  document.getElementById("progressText").textContent = `سؤال ${currentIndex + 1} من ${total}`;
  document.getElementById("progressFill").style.width = `${(currentIndex / total) * 100}%`;
  document.getElementById("scoreText").textContent = `الدرجة: ${score}`;

  const card = document.getElementById("questionCard");
  card.innerHTML = "";

  const qText = document.createElement("div");
  qText.className = "q-text";
  qText.textContent = q.q;
  card.appendChild(qText);

  const feedback = document.getElementById("feedback");
  feedback.classList.add("hidden");
  feedback.className = "feedback hidden";

  const nextBtn = document.getElementById("nextBtn");
  nextBtn.classList.add("hidden");
  nextBtn.textContent = currentIndex === total - 1 ? "عرض النتيجة" : "السؤال التالي";

  if (q.type === "mcq") {
    const opts = document.createElement("div");
    opts.className = "options";
    const letters = ["A", "B", "C", "D"];
    q.options.forEach((opt, idx) => {
      const b = document.createElement("button");
      b.className = "option";
      b.innerHTML = `<span class="opt-letter">${letters[idx]}.</span><span>${opt}</span>`;
      b.addEventListener("click", () => handleMCQAnswer(idx, q, opts, feedback, nextBtn));
      opts.appendChild(b);
    });
    card.appendChild(opts);
  } else {
    const opts = document.createElement("div");
    opts.className = "options";
    [{ label: "True", val: true }, { label: "False", val: false }].forEach(({ label, val }) => {
      const b = document.createElement("button");
      b.className = "option";
      b.innerHTML = `<span class="opt-letter">${val ? "✓" : "✗"}</span><span>${label}</span>`;
      b.dataset.val = val;
      b.addEventListener("click", () => handleTFAnswer(val, q, opts, feedback, nextBtn));
      opts.appendChild(b);
    });
    card.appendChild(opts);
  }

  nextBtn.onclick = () => {
    currentIndex++;
    if (currentIndex >= quizQuestions.length) showResult();
    else renderQuestion();
  };
}

function handleMCQAnswer(idx, q, opts, feedback, nextBtn) {
  if (answered) return;
  answered = true;
  const isCorrect = idx === q.correct;
  if (isCorrect) {
    score++;
  } else {
    wrongQuestions.push({
      questionNumber: currentIndex + 1,
      type: "mcq",
      q: q.q,
      options: q.options,
      correct: q.correct,
      userAnswer: idx,
      explanation: q.explanation
    });
  }
  document.getElementById("scoreText").textContent = `الدرجة: ${score}`;
  [...opts.children].forEach((b, i) => {
    b.classList.add("disabled");
    if (i === q.correct) b.classList.add("correct");
    if (i === idx && !isCorrect) b.classList.add("wrong");
  });
  showFeedback(isCorrect, q, feedback);
  nextBtn.classList.remove("hidden");
}

function handleTFAnswer(val, q, opts, feedback, nextBtn) {
  if (answered) return;
  answered = true;
  const isCorrect = val === q.correct;
  if (isCorrect) {
    score++;
  } else {
    wrongQuestions.push({
      questionNumber: currentIndex + 1,
      type: "tf",
      q: q.q,
      correct: q.correct,
      userAnswer: val,
      explanation: q.explanation
    });
  }
  document.getElementById("scoreText").textContent = `الدرجة: ${score}`;
  [...opts.children].forEach(b => {
    b.classList.add("disabled");
    const bVal = b.dataset.val === "true";
    if (bVal === q.correct) b.classList.add("correct");
    if (bVal === val && !isCorrect) b.classList.add("wrong");
  });
  showFeedback(isCorrect, q, feedback);
  nextBtn.classList.remove("hidden");
}

function showFeedback(isCorrect, q, feedback) {
  feedback.classList.remove("hidden");
  feedback.classList.add(isCorrect ? "ok" : "no");
  const correctText = q.type === "tf"
    ? (q.correct ? "True" : "False")
    : ["A", "B", "C", "D"][q.correct] + ". " + q.options[q.correct];
  feedback.innerHTML = `
    <div class="fb-title">${isCorrect ? "✅ إجابة صحيحة" : "❌ إجابة خاطئة"}</div>
    ${!isCorrect ? `<div class="fb-expl"><strong>الإجابة الصحيحة:</strong> ${correctText}</div>` : ""}
    <div class="fb-expl"><strong>Explanation:</strong> ${q.explanation || "—"}</div>
  `;
}

function showResult() {
  document.getElementById("quizArea").classList.add("hidden");
  const result = document.getElementById("resultArea");
  result.classList.remove("hidden");
  const total = quizQuestions.length;
  const percent = Math.round((score / total) * 100);

  // حفظ التقدم للمحاضرة والمادة (عند حل وضع كامل أو نوع أسئلة أساسي)
  if (typeof saveLectureAttempt === "function" && currentMode !== "wrong-retry") {
    saveLectureAttempt(currentSubjectId, currentLectureId, score, total, currentMode);
    updatePrevAttemptBanner();
  }

  document.getElementById("finalScore").textContent = `${score}/${total}`;
  document.getElementById("finalPercent").textContent = `النسبة: ${percent}%`;
  const status = document.getElementById("finalStatus");
  if (percent >= 60) {
    status.textContent = "🎉 ناجح — برافو!";
    status.className = "pass";
  } else {
    status.textContent = "😔 لم تصل لنسبة النجاح (60%) — حاول تاني";
    status.className = "fail";
  }

  const reviewSection = document.getElementById("reviewSection");
  const reviewTitle = document.getElementById("reviewTitle");
  const wrongList = document.getElementById("wrongQuestionsList");
  const toggleReviewBtn = document.getElementById("toggleReviewBtn");
  const retryWrongBtn = document.getElementById("retryWrongBtn");

  if (wrongQuestions.length > 0) {
    reviewSection.classList.remove("hidden");
    toggleReviewBtn.classList.remove("hidden");
    retryWrongBtn.classList.remove("hidden");
    retryWrongBtn.textContent = `حل الأسئلة الغلط فقط (${wrongQuestions.length})`;
    reviewTitle.textContent = `مراجعة الأسئلة اللي غلطت فيها (${wrongQuestions.length})`;
    wrongList.innerHTML = "";

    wrongQuestions.forEach((wq) => {
      const item = document.createElement("div");
      item.className = "wrong-question-item";

      let userAnsText = "";
      let correctAnsText = "";

      if (wq.type === "mcq") {
        const letters = ["A", "B", "C", "D"];
        userAnsText = `${letters[wq.userAnswer]}. ${wq.options[wq.userAnswer]}`;
        correctAnsText = `${letters[wq.correct]}. ${wq.options[wq.correct]}`;
      } else {
        userAnsText = wq.userAnswer ? "True" : "False";
        correctAnsText = wq.correct ? "True" : "False";
      }

      const typeBadge = wq.type === "mcq" ? "MCQ" : "True / False";

      item.innerHTML = `
        <div class="wq-header">
          <span class="wq-badge">${typeBadge}</span>
          <span class="wq-num">سؤال رقم ${wq.questionNumber}</span>
        </div>
        <div class="wq-title">${wq.q}</div>
        <div class="wq-answers">
          <span class="wq-user">إجابتك: <strong>${userAnsText}</strong></span>
          <span class="wq-correct">الإجابة الصحيحة: <strong>${correctAnsText}</strong></span>
        </div>
        <div class="wq-explanation"><strong>Explanation:</strong> ${wq.explanation || "—"}</div>
      `;
      wrongList.appendChild(item);
    });

    toggleReviewBtn.onclick = () => {
      reviewSection.classList.toggle("hidden");
    };

    retryWrongBtn.onclick = () => {
      startWrongQuestionsQuiz();
    };
  } else {
    reviewSection.classList.add("hidden");
    toggleReviewBtn.classList.add("hidden");
    retryWrongBtn.classList.add("hidden");
    wrongList.innerHTML = "";
  }

  document.getElementById("retryBtn").onclick = () => {
    result.classList.add("hidden");
    reviewSection.classList.add("hidden");
    document.getElementById("modeSelect").classList.remove("hidden");
  };
}

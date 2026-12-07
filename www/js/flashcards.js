// ===== Flash Cards: بتتبني تلقائياً من أسئلة المحاضرة (MCQ + True/False) =====
(function () {
  const params = new URLSearchParams(location.search);
  const subjectId = params.get("subject");
  const lectureId = params.get("lecture");
  const subject = SUBJECTS[subjectId];
  const lecture = subject && subject.lectures.find(l => l.id === lectureId);
  if (!lecture) { location.href = subject ? `subject.html?subject=${subjectId}` : "index.html"; return; }

  const $ = id => document.getElementById(id);
  const STORE_KEY = `fc:${subjectId}:${lectureId}`;
  const LETTERS = ["A", "B", "C", "D", "E"];

  document.title = "Flash Cards — " + lecture.title;
  $("fcTitle").textContent = "🃏 " + lecture.title;
  $("fcSubtitle").textContent = subject.titleAr + " · Flash Cards";
  $("backToQuiz").href = `quiz.html?subject=${subjectId}&lecture=${lectureId}`;

  let allCards = [], deck = [], idx = 0, flipped = false, filter = "all";
  let known = {};
  try { known = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) {}
  const saveKnown = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(known)); } catch (e) {} };

  const norm = s => (s || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").trim();

  function buildCards(data) {
    const cards = [];
    (data.mcq || []).forEach((q, i) => {
      const ans = q.options[q.correct];
      // لو الشرح مجرد تكرار للإجابة نخفيه
      const expl = q.explanation && norm(q.explanation) !== norm(ans) ? q.explanation : "";
      cards.push({ id: "m" + i, type: "mcq", front: q.q, answer: `${LETTERS[q.correct]}. ${ans}`, expl });
    });
    (data.tf || []).forEach((q, i) => {
      cards.push({
        id: "t" + i, type: "tf", front: q.q,
        answer: q.correct ? "✓ True (صح)" : "✗ False (غلط)",
        expl: q.explanation || ""
      });
    });
    return cards;
  }

  function shuffle(a) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function applyFilter() {
    deck = allCards.filter(c =>
      filter === "all" ? true :
      filter === "unknown" ? known[c.id] === 0 :
      c.type === filter);
    idx = 0;
    document.querySelectorAll(".fc-filter").forEach(b =>
      b.classList.toggle("active", b.dataset.filter === filter));
    if (!deck.length) {
      $("fcDeck").classList.add("hidden");
      showEmpty(filter === "unknown"
        ? "مفيش كروت محتاجة مراجعة 🎉"
        : "مفيش كروت في القسم ده.");
      return;
    }
    $("fcEmpty").classList.add("hidden");
    $("fcDeck").classList.remove("hidden");
    render();
  }

  function showEmpty(msg) {
    const e = $("fcEmpty");
    e.classList.remove("hidden");
    e.textContent = msg;
  }

  function stats() {
    const k = allCards.filter(c => known[c.id] === 1).length;
    $("fcKnownStat").textContent = `✓ عارف ${k} من ${allCards.length}`;
  }

  function setFlip(v) {
    flipped = v;
    $("fcCard").classList.toggle("flipped", flipped);
    $("fcRate").classList.toggle("hidden", !flipped);
  }

  function render() {
    const c = deck[idx];
    setFlip(false);
    $("fcCounter").textContent = `كارت ${idx + 1} من ${deck.length}`;
    $("fcBarFill").style.width = `${((idx + 1) / deck.length) * 100}%`;
    $("fcTag").textContent = c.type === "mcq" ? "سؤال" : "صح ولا غلط؟";
    $("fcFront").textContent = c.front;
    $("fcAnswer").textContent = c.answer;
    $("fcExpl").textContent = c.expl;
    $("fcExpl").style.display = c.expl ? "" : "none";
    $("fcCard").dataset.state = known[c.id] === 1 ? "known" : known[c.id] === 0 ? "unknown" : "";
    stats();
  }

  const go = d => { idx = (idx + d + deck.length) % deck.length; render(); };

  function rate(v) {
    known[deck[idx].id] = v;
    saveKnown();
    stats();
    if (filter === "unknown" && v === 1) {
      deck.splice(idx, 1);
      if (!deck.length) { $("fcDeck").classList.add("hidden"); showEmpty("خلصت كل الكروت اللي كانت محتاجة مراجعة 🎉"); return; }
      if (idx >= deck.length) idx = 0;
      render();
    } else if (idx < deck.length - 1) { idx++; render(); }
    else { render(); }
  }

  function bind() {
    $("fcScene").addEventListener("click", () => setFlip(!flipped));
    $("fcNext").onclick = () => go(1);
    $("fcPrev").onclick = () => go(-1);
    $("fcShuffle").onclick = () => { deck = shuffle(deck); idx = 0; render(); };
    $("fcKnown").onclick = () => rate(1);
    $("fcUnknown").onclick = () => rate(0);
    document.querySelectorAll(".fc-filter").forEach(b =>
      b.addEventListener("click", () => { filter = b.dataset.filter; applyFilter(); }));
    document.addEventListener("keydown", e => {
      if ($("fcDeck").classList.contains("hidden")) return;
      if (e.code === "Space") { e.preventDefault(); setFlip(!flipped); }
      else if (e.key === "ArrowLeft") go(1);   // الاتجاه RTL: يسار = التالي
      else if (e.key === "ArrowRight") go(-1);
    });
  }

  const s = document.createElement("script");
  s.src = `js/data/${subjectId}/${lectureId}.js`;
  s.onload = () => {
    allCards = buildCards(window.LECTURE_DATA || {});
    if (!allCards.length) { showEmpty("الكروت لسه مش جاهزة للمحاضرة دي."); return; }
    $("fcFilters").classList.remove("hidden");
    bind();
    applyFilter();
  };
  s.onerror = () => showEmpty("المحاضرة دي لسه مش مرفوعة — الكروت هتتضاف قريباً.");
  document.body.appendChild(s);
})();

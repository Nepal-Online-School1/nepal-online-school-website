(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const state = { language: "en", view: "grid", quizIndex: 0, quizScore: 0, selected: null, checked: false };
  const storage = {
    get(key, fallback) { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } }
  };
  state.language = storage.get("nos-language", "en");

  const courses = Array.isArray(window.NOS_COURSES) ? window.NOS_COURSES : [];
  const courseGrid = $("#courseGrid");
  const catalogSearch = $("#catalogSearch");
  const levelFilter = $("#levelFilter");
  const subjectFilter = $("#subjectFilter");

  function youtubeSearch(query) {
    return `https://www.youtube.com/@nepalonlineschoolnonprofit/search?query=${encodeURIComponent(query)}`;
  }

  function renderCourses() {
    if (!courseGrid) return;
    const query = catalogSearch.value.trim().toLowerCase();
    const level = levelFilter.value;
    const subject = subjectFilter.value;
    const filtered = courses.filter(course => {
      const haystack = [course.title, course.np, course.desc, course.level, course.subject, ...course.meta].join(" ").toLowerCase();
      return (!query || haystack.includes(query)) && (level === "all" || course.level === level) && (subject === "all" || course.subject === subject);
    });
    courseGrid.innerHTML = filtered.map(course => `
      <article class="course-card">
        <span class="course-badge">FREE PATH</span>
        <div class="course-icon" aria-hidden="true">${course.icon}</div>
        <div class="course-info">
          <h3>${state.language === "np" ? course.np : course.title}</h3>
          <p>${course.desc}</p>
          <div class="course-meta">${course.meta.map(item => `<span>${item}</span>`).join("")}</div>
        </div>
        <a class="course-link" href="${youtubeSearch(course.query)}" target="_blank" rel="noopener noreferrer">Search video lessons ↗</a>
      </article>`).join("");
    $("#resultCount").textContent = state.language === "np" ? `${filtered.length} वटा सिकाइ मार्ग देखाइँदै` : `${filtered.length} learning pathways shown`;
    $("#emptyState").hidden = filtered.length !== 0;
  }

  function resetFilters() {
    catalogSearch.value = ""; levelFilter.value = "all"; subjectFilter.value = "all"; renderCourses();
  }

  [catalogSearch, levelFilter, subjectFilter].forEach(control => control?.addEventListener(control.tagName === "INPUT" ? "input" : "change", renderCourses));
  $("#clearFilters")?.addEventListener("click", resetFilters);
  $("#emptyReset")?.addEventListener("click", resetFilters);
  $$(".view-toggle button").forEach(button => button.addEventListener("click", () => {
    $$(".view-toggle button").forEach(item => item.classList.toggle("active", item === button));
    state.view = button.dataset.view;
    courseGrid.classList.toggle("list-view", state.view === "list");
  }));

  function runSearch(query) {
    catalogSearch.value = query;
    levelFilter.value = "all";
    subjectFilter.value = "all";
    renderCourses();
    $("#learn")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(() => catalogSearch.focus({ preventScroll: true }), 450);
  }
  $("#heroSearch")?.addEventListener("submit", event => { event.preventDefault(); runSearch($("#heroQuery").value); });
  $$("[data-query]").forEach(button => button.addEventListener("click", () => runSearch(button.dataset.query)));
  $$("[data-filter-link]").forEach(link => link.addEventListener("click", () => { levelFilter.value = link.dataset.filterLink; renderCourses(); }));


  /* ---------- Video library (all playlists) ---------- */
  const playlists = Array.isArray(window.NOS_PLAYLISTS) ? window.NOS_PLAYLISTS : [];
  const CHANNELS = {
    n: { name: "Nepal Online School", tab: "https://www.youtube.com/@nepalonlineschoolnonprofit/playlists" },
    a: { name: "NOS Academy (Loksewa)", tab: "https://www.youtube.com/@LoksewaBestPreparation/playlists" },
    u: { name: "Nepal Online University", tab: "https://www.youtube.com/@nepalonlineuniversity1349/playlists" }
  };
  const libGrid = $("#libGrid");
  const lib = { shown: 24, step: 24 };
  const esc = text => String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fmt = number => number.toLocaleString("en-US");
  const unique = key => [...new Set(playlists.map(item => item[key]))];

  function fillSelect(select, allLabel, values, labelOf = value => value) {
    const current = select.value;
    select.innerHTML = `<option value="">${allLabel}</option>` + values.map(value => `<option value="${esc(value)}">${esc(labelOf(value))}</option>`).join("");
    if ([...select.options].some(option => option.value === current)) select.value = current;
  }
  function setupLibrary() {
    if (!libGrid) return;
    const np = state.language === "np";
    fillSelect($("#libGroup"), np ? "सबै कक्षा / समूह" : "All classes / groups", [...new Set(playlists.map(item => item.g))]);
    fillSelect($("#libSubject"), np ? "सबै विषय" : "All subjects", unique("s").sort());
    fillSelect($("#libChannel"), np ? "सबै च्यानल" : "All channels", Object.keys(CHANNELS), key => CHANNELS[key].name);
    const totalVideos = playlists.reduce((sum, item) => sum + item.v, 0);
    $("#libraryStats").innerHTML = [
      [fmt(playlists.length), np ? "playlist" : "playlists"],
      [fmt(totalVideos), np ? "भिडियो" : "videos"],
      [unique("g").length, np ? "कक्षा / समूह" : "class groups"],
      [Object.keys(CHANNELS).length, np ? "च्यानल" : "channels"]
    ].map(([value, label]) => `<div><b>${value}</b><span>${label}</span></div>`).join("");
    renderLibrary(true);
  }
  function renderLibrary(reset) {
    if (!libGrid) return;
    if (reset) lib.shown = lib.step;
    const np = state.language === "np";
    const query = $("#libQuery").value.trim().toLowerCase();
    const group = $("#libGroup").value, subject = $("#libSubject").value, channel = $("#libChannel").value;
    const found = playlists.filter(item =>
      (!group || item.g === group) && (!subject || item.s === subject) && (!channel || item.c === channel) &&
      (!query || `${item.t} ${item.s} ${item.g} ${CHANNELS[item.c].name}`.toLowerCase().includes(query)));
    libGrid.innerHTML = found.slice(0, lib.shown).map(item => {
      const direct = Boolean(item.l);
      const href = direct ? `https://www.youtube.com/playlist?list=${encodeURIComponent(item.l)}` : CHANNELS[item.c].tab;
      const label = direct ? (np ? "▶ Playlist हेर्नुहोस्" : "▶ Watch playlist") : (np ? "च्यानलमा खोज्नुहोस् ↗" : "Find on channel ↗");
      return `<article class="pl-card"><p class="pl-group">${esc(item.g)}</p><h3>${esc(item.t)}</h3>
        <p class="pl-meta"><span>${esc(item.s)}</span><span>${fmt(item.v)} ${np ? "भिडियो" : item.v === 1 ? "video" : "videos"}</span></p>
        <p class="pl-channel">${esc(CHANNELS[item.c].name)}</p>
        <a class="course-link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>
        ${direct ? "" : `<p class="pl-note">${np ? "यो playlist को सिधा लिङ्क छैन; च्यानलको Playlists ट्याबमा शीर्षक खोज्नुहोस्।" : "No direct link yet — open the channel's Playlists tab and look for this title."}</p>`}</article>`;
    }).join("");
    $("#libCount").textContent = np ? `${fmt(found.length)} मध्ये ${fmt(Math.min(lib.shown, found.length))} playlist देखाइँदै` : `Showing ${fmt(Math.min(lib.shown, found.length))} of ${fmt(found.length)} playlists`;
    $("#libEmpty").hidden = found.length !== 0;
    $("#libMore").hidden = lib.shown >= found.length;
  }
  ["#libQuery", "#libGroup", "#libSubject", "#libChannel"].forEach(selector => $(selector)?.addEventListener(selector === "#libQuery" ? "input" : "change", () => renderLibrary(true)));
  $("#libraryForm")?.addEventListener("submit", event => event.preventDefault());
  $("#libClear")?.addEventListener("click", () => { $("#libQuery").value = ""; ["#libGroup", "#libSubject", "#libChannel"].forEach(id => { $(id).value = ""; }); renderLibrary(true); });
  $("#libMore")?.addEventListener("click", () => { lib.shown += lib.step; renderLibrary(false); });

  function applyLanguage() {
    document.documentElement.lang = state.language === "np" ? "ne" : "en";
    $$(`[data-${state.language}]`).forEach(node => { node.textContent = node.dataset[state.language]; });
    $$(`[data-placeholder-${state.language}]`).forEach(node => { node.placeholder = node.dataset[`placeholder${state.language === "en" ? "En" : "Np"}`]; });
    $("#languageToggle").textContent = state.language === "en" ? "नेपाली" : "English";
    renderCourses();
    setupLibrary();
  }
  $("#languageToggle")?.addEventListener("click", () => {
    state.language = state.language === "en" ? "np" : "en";
    storage.set("nos-language", state.language);
    applyLanguage();
  });

  const preferredDark = matchMedia("(prefers-color-scheme: dark)").matches;
  if (storage.get("nos-theme", preferredDark ? "dark" : "light") === "dark") document.body.classList.add("dark");
  $("#themeToggle")?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    storage.set("nos-theme", document.body.classList.contains("dark") ? "dark" : "light");
  });

  const menuToggle = $("#menuToggle");
  const siteNav = $("#siteNav");
  menuToggle?.addEventListener("click", () => {
    const open = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  $$("#siteNav a").forEach(link => link.addEventListener("click", () => { siteNav.classList.remove("open"); menuToggle?.setAttribute("aria-expanded", "false"); }));

  const quiz = [
    {q:"True or false: You should use the same password for every learning account.",options:["True","False"],answer:1,why:"Different strong passwords reduce the damage if one account is compromised."},
    {q:"Which detail should you avoid posting publicly?",options:["A science question","Your home address","A book recommendation","A study goal"],answer:1,why:"Your exact address is sensitive personal information."},
    {q:"A message promises exam answers if you click an unknown link. What is the safest first step?",options:["Click quickly","Forward it","Do not click; verify the source","Share your password"],answer:2,why:"Unexpected links and unrealistic promises are common warning signs."},
    {q:"True or false: A correction button helps learners report an error in a lesson.",options:["True","False"],answer:0,why:"A visible correction route supports transparent content quality."},
    {q:"What belongs after a short unit quiz?",options:["Only a score","Feedback and a next step","A public profile","An advertisement"],answer:1,why:"Useful feedback tells the learner what to review or continue."}
  ];
  const quizContent = $("#quizContent"), quizFeedback = $("#quizFeedback"), quizNext = $("#quizNext"), quizRestart = $("#quizRestart");
  function renderQuiz() {
    const item = quiz[state.quizIndex];
    state.selected = null; state.checked = false;
    $("#quizProgress").textContent = `${state.quizIndex + 1} / ${quiz.length}`;
    $("#progressBar").style.width = `${((state.quizIndex + 1) / quiz.length) * 100}%`;
    quizContent.innerHTML = `<h3 class="quiz-question">${item.q}</h3><div class="quiz-options">${item.options.map((option,index) => `<div class="quiz-option"><input type="radio" name="quiz" id="answer-${index}" value="${index}"><label for="answer-${index}">${option}</label></div>`).join("")}</div>`;
    quizFeedback.textContent = ""; quizFeedback.className = "quiz-feedback";
    quizNext.disabled = true; quizNext.textContent = "Check answer"; quizRestart.hidden = true;
    $$("input[name=quiz]", quizContent).forEach(input => input.addEventListener("change", () => { state.selected = Number(input.value); quizNext.disabled = false; }));
  }
  function finishQuiz() {
    const percent = Math.round((state.quizScore / quiz.length) * 100);
    storage.set("nos-demo-quiz", String(percent));
    quizContent.innerHTML = `<div class="quiz-score"><p>Unit check complete</p><strong>${state.quizScore}/${quiz.length}</strong><p>${percent >= 80 ? "Ready to continue." : "Review the feedback and try again."}</p></div>`;
    quizFeedback.textContent = "Progress saved on this device."; quizFeedback.className = "quiz-feedback success";
    quizNext.hidden = true; quizRestart.hidden = false;
  }
  quizNext?.addEventListener("click", () => {
    const item = quiz[state.quizIndex];
    if (!state.checked) {
      state.checked = true;
      const correct = state.selected === item.answer;
      if (correct) state.quizScore += 1;
      $$(".quiz-option", quizContent).forEach((option,index) => {
        if (index === item.answer) option.classList.add("correct");
        else if (index === state.selected) option.classList.add("wrong");
      });
      $$("input", quizContent).forEach(input => { input.disabled = true; });
      quizFeedback.textContent = `${correct ? "Correct. " : "Not quite. "}${item.why}`;
      quizFeedback.className = `quiz-feedback ${correct ? "success" : "error"}`;
      quizNext.textContent = state.quizIndex === quiz.length - 1 ? "See result" : "Next question";
    } else if (state.quizIndex < quiz.length - 1) { state.quizIndex += 1; renderQuiz(); } else { finishQuiz(); }
  });
  quizRestart?.addEventListener("click", () => { state.quizIndex = 0; state.quizScore = 0; quizNext.hidden = false; renderQuiz(); });

  $("#year").textContent = new Date().getFullYear();
  applyLanguage();
  renderQuiz();
  if ("serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
})();

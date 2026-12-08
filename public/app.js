const API = "/api";
let token = localStorage.getItem("brightsteps_token");
let currentUser = JSON.parse(localStorage.getItem("brightsteps_user") || "null");
let lessons = [];
let authMode = "login";
const $ = (id) => document.getElementById(id);

function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
async function api(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(API + url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
function updateAccount() {
  $("welcomeText").textContent = currentUser ? `Hi, ${currentUser.name.split(" ")[0]}!` : "Welcome, learner!";
  $("authButton").textContent = currentUser ? "My account" : "Sign in";
  $("logoutButton").classList.toggle("hidden", !currentUser);
}
function lessonCard(l) {
  return `<article class="lesson-card"><div class="lesson-art">${l.emoji}</div><span class="tag">${l.grade} · ${l.subject}</span><h3>${escapeHTML(l.title)}</h3><p>${escapeHTML(l.description)}</p><div class="card-meta"><span>⏱ ${l.duration}</span><span>${l.level}</span></div><button class="card-button" data-lesson="${l.id}">Start learning →</button></article>`;
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }

async function loadLessons() {
  const grade = $("gradeFilter").value, subject = $("subjectFilter").value;
  try {
    const data = await api(`/lessons?grade=${encodeURIComponent(grade)}&subject=${encodeURIComponent(subject)}`);
    lessons = data.lessons;
    renderLessons();
  } catch (e) { $("lessonGrid").innerHTML = `<div class="empty-state">${escapeHTML(e.message)}</div>`; }
}
function renderLessons() {
  const term = $("searchInput").value.toLowerCase();
  const filtered = lessons.filter(l => `${l.title} ${l.description} ${l.subject}`.toLowerCase().includes(term));
  $("lessonGrid").innerHTML = filtered.length ? filtered.map(lessonCard).join("") : '<div class="empty-state">No lessons found. Try another search. 🌻</div>';
}
async function openLesson(id) {
  try {
    const { lesson } = await api(`/lessons/${id}`);
    $("lessonContent").innerHTML = `
      <div class="lesson-detail">
        <span class="tag">${escapeHTML(lesson.grade)} · ${escapeHTML(lesson.subject)}</span>
        <h2>${lesson.emoji} ${escapeHTML(lesson.title)}</h2><p>${escapeHTML(lesson.description)}</p>
        <iframe class="video-frame" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(lesson.videoId)}" title="${escapeHTML(lesson.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
        <p><small>Video availability and suitability can change. A parent or teacher should preview each video before children watch it.</small></p>
        <div class="quiz"><h3>🌟 Quick practice quiz</h3><div id="quizQuestions"></div><button class="btn" id="submitQuiz">Check my answers</button><div id="quizResult" class="quiz-result"></div></div>
      </div>`;
    const qWrap = $("quizQuestions");
    qWrap.innerHTML = lesson.questions.map((q, i) => `<div class="quiz-question">${i + 1}. ${escapeHTML(q.q)}${q.options.map((o, j) => `<button class="quiz-option" data-q="${i}" data-a="${j}">${escapeHTML(o)}</button>`).join("")}</div>`).join("");
    qWrap.querySelectorAll(".quiz-option").forEach(btn => btn.addEventListener("click", () => {
      qWrap.querySelectorAll(`[data-q="${btn.dataset.q}"]`).forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
    }));
    $("submitQuiz").addEventListener("click", async () => {
      let score = 0;
      lesson.questions.forEach((q, i) => { const selected = qWrap.querySelector(`.quiz-option.selected[data-q="${i}"]`); if (selected && Number(selected.dataset.a) === q.answer) score++; });
      $("quizResult").textContent = `You got ${score} out of ${lesson.questions.length}! ${score === lesson.questions.length ? "Amazing work! 🏆" : "Good try! Keep practising. 🌈"}`;
      if (currentUser) {
        try { await api("/progress", { method: "POST", body: JSON.stringify({ lessonId: lesson.id, score, total: lesson.questions.length }) }); await loadProgress(); }
        catch (e) { toast(e.message); }
      } else toast("Sign in to save your quiz score.");
    });
    $("lessonModal").classList.remove("hidden");
  } catch (e) { toast(e.message); }
}
async function loadProgress() {
  if (!currentUser) return;
  try {
    const data = await api("/progress");
    $("progressNumber").textContent = data.completedLessons;
    $("progressTitle").textContent = `You've completed ${data.completedLessons} lesson${data.completedLessons === 1 ? "" : "s"}!`;
    $("progressText").textContent = `${data.progress.length} quiz attempt(s) saved. Keep up the great work!`;
  } catch (e) { toast(e.message); }
}
function showAuth(mode) {
  authMode = mode;
  $("authTitle").textContent = mode === "login" ? "Welcome back!" : "Create your learning account";
  $("authSubtitle").textContent = mode === "login" ? "Sign in to continue your learning journey." : "A parent or guardian should help younger children create an account.";
  $("nameField").classList.toggle("hidden", mode === "login");
  $("extraFields").classList.toggle("hidden", mode === "login");
  $("authForm").elements.name.required = mode === "register";
  $("authSubmit").textContent = mode === "login" ? "Sign in" : "Create account";
  $("switchAuth").innerHTML = mode === "login" ? 'New here? <button type="button">Create an account</button>' : 'Already registered? <button type="button">Sign in</button>';
  $("switchAuth").querySelector("button").onclick = () => showAuth(mode === "login" ? "register" : "login");
  $("authError").textContent = "";
  $("authModal").classList.remove("hidden");
}
$("authButton").addEventListener("click", () => currentUser ? toast(`Signed in as ${currentUser.role}.`) : showAuth("login"));
$("logoutButton").addEventListener("click", () => {
  token = null; currentUser = null; localStorage.removeItem("brightsteps_token"); localStorage.removeItem("brightsteps_user");
  updateAccount(); $("progressNumber").textContent = "0"; $("progressTitle").textContent = "Every lesson is a new achievement!";
  $("progressText").textContent = "Sign in to see your completed lessons and quiz scores."; toast("You have signed out.");
});
$("authForm").addEventListener("submit", async e => {
  e.preventDefault(); const form = new FormData(e.currentTarget); const payload = Object.fromEntries(form.entries());
  try {
    const data = await api(authMode === "login" ? "/auth/login" : "/auth/register", { method: "POST", body: JSON.stringify(payload) });
    token = data.token; currentUser = data.user;
    localStorage.setItem("brightsteps_token", token); localStorage.setItem("brightsteps_user", JSON.stringify(currentUser));
    $("authModal").classList.add("hidden"); updateAccount(); await loadProgress(); toast("Welcome to BrightSteps! 🎉");
  } catch (err) { $("authError").textContent = err.message; }
});
$("gradeFilter").addEventListener("change", loadLessons);
$("subjectFilter").addEventListener("change", loadLessons);
$("searchInput").addEventListener("input", renderLessons);
$("lessonGrid").addEventListener("click", e => { const btn = e.target.closest("[data-lesson]"); if (btn) openLesson(btn.dataset.lesson); });
document.querySelectorAll("[data-close]").forEach(btn => btn.addEventListener("click", () => $(btn.dataset.close).classList.add("hidden")));
["authModal", "lessonModal"].forEach(id => $(id).addEventListener("click", e => { if (e.target.id === id) $(id).classList.add("hidden"); }));
$("chatForm").addEventListener("submit", async e => {
  e.preventDefault(); const input = $("chatInput"); const question = input.value.trim(); if (!question) return;
  addMessage(question, "user"); input.value = ""; const waiting = addMessage("Thinking of a fun explanation… ✨", "bot");
  try {
    if (!token) throw new Error("Please sign in first to use AI Buddy.");
    const data = await api("/tutor", { method: "POST", body: JSON.stringify({ question }) });
    waiting.textContent = data.answer;
  } catch (err) { waiting.textContent = err.message; }
});
function addMessage(text, who) {
  const el = document.createElement("div"); el.className = `chat-msg ${who}`; el.textContent = text;
  $("chatMessages").appendChild(el); $("chatMessages").scrollTop = $("chatMessages").scrollHeight; return el;
}
updateAccount(); loadLessons(); if (currentUser && token) loadProgress();

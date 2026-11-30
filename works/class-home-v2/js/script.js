const notices = [
  { date: "2026-09-28", title: "10월 현장학습 안내", body: "10월 8일(목) 과학관 현장학습입니다. 도시락과 돗자리를 준비해 주세요." },
  { date: "2026-09-25", title: "독서 골든벨 예선", body: "이번 주 금요일 1교시 학급 독서 골든벨을 진행합니다. 추천 도서 목록을 다시 확인해 주세요." },
  { date: "2026-09-22", title: "학부모 상담 주간", body: "9월 29일부터 10월 2일까지 상담 주간입니다. 상담 시간은 알림장 앱에서 신청할 수 있습니다." }
];

const lunch = ["현미밥", "된장찌개", "제육볶음", "시금치나물", "배추김치", "우유"];
const activity = "오늘 5교시는 체육입니다. 운동화와 물을 꼭 챙겨 오세요.";
const duty = "칠판: 민서 · 바닥: 지훈 · 창가: 하은 · 복도: 서준";

const periods = ["1교시", "2교시", "3교시", "4교시", "5교시", "6교시"];
const schedule = {
  월: ["국어", "수학", "사회", "영어", "과학", "창체"],
  화: ["수학", "국어", "체육", "음악", "사회", "영어"],
  수: ["과학", "수학", "국어", "미술", "기가", "창체"],
  목: ["영어", "사회", "수학", "국어", "체육", "도덕"],
  금: ["국어", "과학", "음악", "수학", "자율", "체육"]
};

const gallery = [
  { title: "가을 운동회", color: "#2f7d57" },
  { title: "독서의 날", color: "#3d6ea8" },
  { title: "과학 실험", color: "#c46a2d" },
  { title: "생일 축하", color: "#b4536a" }
];

const dateEl = document.getElementById("today-date");
const lunchEl = document.getElementById("lunch-menu");
const activityEl = document.getElementById("today-activity");
const dutyEl = document.getElementById("duty-list");
const noticeEl = document.getElementById("notice-list");
const tableEl = document.getElementById("schedule-table");
const galleryEl = document.getElementById("gallery-grid");
const formEl = document.getElementById("guest-form");
const guestEl = document.getElementById("guest-list");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

const STORAGE_KEY = "jpms-3-3-guestbook";

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short"
  });
}

function renderHome() {
  dateEl.textContent = formatDate();
  lunchEl.innerHTML = lunch.map((item) => `<li>${item}</li>`).join("");
  activityEl.textContent = activity;
  dutyEl.textContent = duty;
}

function renderNotices() {
  noticeEl.innerHTML = notices
    .map(
      (item) => `
      <li>
        <div class="date">${formatDate(item.date)}</div>
        <strong>${item.title}</strong>
        <p>${item.body}</p>
      </li>`
    )
    .join("");
}

function renderSchedule() {
  const days = Object.keys(schedule);
  const head = `<tr><th>교시</th>${days.map((day) => `<th>${day}</th>`).join("")}</tr>`;
  const body = periods
    .map(
      (period, index) =>
        `<tr><th>${period}</th>${days.map((day) => `<td>${schedule[day][index]}</td>`).join("")}</tr>`
    )
    .join("");
  tableEl.innerHTML = head + body;
}

function renderGallery() {
  galleryEl.innerHTML = gallery
    .map((item) => `<article class="gallery-card" style="background:${item.color}">${item.title}</article>`)
    .join("");
}

function getGuestbook() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveGuestbook(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderGuestbook() {
  const items = getGuestbook();
  if (!items.length) {
    guestEl.innerHTML = "<li>아직 메시지가 없습니다. 첫 글을 남겨 주세요.</li>";
    return;
  }

  guestEl.innerHTML = items
    .map(
      (item) => `
      <li>
        <div class="meta">
          <strong>${item.name}</strong>
          <span>${item.createdAt}</span>
        </div>
        <p>${item.message}</p>
      </li>`
    )
    .join("");
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(formEl);
  const name = escapeHtml(String(data.get("name") || "").trim());
  const message = escapeHtml(String(data.get("message") || "").trim());
  if (!name || !message) return;

  const items = getGuestbook();
  items.unshift({
    name,
    message,
    createdAt: new Date().toLocaleString("ko-KR")
  });
  saveGuestbook(items.slice(0, 20));
  formEl.reset();
  renderGuestbook();
});

navToggle.addEventListener("click", () => {
  nav.classList.toggle("open");
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

renderHome();
renderNotices();
renderSchedule();
renderGallery();
renderGuestbook();

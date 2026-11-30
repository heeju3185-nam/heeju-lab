const STORAGE_KEY = "attendanceStudents";

const studentNameInput = document.getElementById("studentName");
const addBtn = document.getElementById("addBtn");
const studentList = document.getElementById("studentList");
const emptyMessage = document.getElementById("emptyMessage");
const todayDate = document.getElementById("todayDate");

const presentCount = document.getElementById("presentCount");
const lateCount = document.getElementById("lateCount");
const absentCount = document.getElementById("absentCount");
const totalCount = document.getElementById("totalCount");

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("출석부 데이터를 불러오지 못했습니다.", error);
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

const students = loadStudents();

function formatToday() {
  const now = new Date();
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const weekday = weekdays[now.getDay()];
  return `${year}년 ${month}월 ${day}일 (${weekday})`;
}

function addStudent() {
  const name = studentNameInput.value.trim();

  if (!name) {
    alert("학생 이름을 입력해주세요.");
    studentNameInput.focus();
    return;
  }

  const isDuplicate = students.some((student) => student.name === name);
  if (isDuplicate) {
    alert("이미 등록된 학생입니다.");
    studentNameInput.focus();
    return;
  }

  students.push({
    id: Date.now(),
    name,
    status: "present",
  });

  studentNameInput.value = "";
  studentNameInput.focus();
  render();
}

function deleteStudent(id) {
  const index = students.findIndex((student) => student.id === id);
  if (index === -1) return;

  const confirmed = confirm(`"${students[index].name}" 학생을 삭제할까요?`);
  if (!confirmed) return;

  students.splice(index, 1);
  render();
}

function changeStatus(id, status) {
  const student = students.find((item) => item.id === id);
  if (!student) return;
  student.status = status;
  render();
}

function updateSummary() {
  const present = students.filter((s) => s.status === "present").length;
  const late = students.filter((s) => s.status === "late").length;
  const absent = students.filter((s) => s.status === "absent").length;

  presentCount.textContent = present;
  lateCount.textContent = late;
  absentCount.textContent = absent;
  totalCount.textContent = students.length;
}

function render() {
  studentList.innerHTML = "";
  emptyMessage.classList.toggle("show", students.length === 0);

  students.forEach((student, index) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="name-cell">${student.name}</td>
      <td>
        <select class="status-select ${student.status}" data-id="${student.id}">
          <option value="present" ${student.status === "present" ? "selected" : ""}>출석</option>
          <option value="late" ${student.status === "late" ? "selected" : ""}>지각</option>
          <option value="absent" ${student.status === "absent" ? "selected" : ""}>결석</option>
        </select>
      </td>
      <td>
        <button type="button" class="delete-btn" data-id="${student.id}">삭제</button>
      </td>
    `;

    studentList.appendChild(tr);
  });

  updateSummary();
  saveStudents();
}

studentList.addEventListener("change", (event) => {
  const select = event.target.closest(".status-select");
  if (!select) return;
  changeStatus(Number(select.dataset.id), select.value);
});

studentList.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-btn");
  if (!button) return;
  deleteStudent(Number(button.dataset.id));
});

addBtn.addEventListener("click", addStudent);

studentNameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addStudent();
  }
});

todayDate.textContent = formatToday();
render();

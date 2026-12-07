const STORAGE_KEY = "studentSpaceStudentsV2";
const THEME_KEY = "studentSpaceTheme";

const grades = [
  { name: "ممتاز", color: "#21a66b", min: 90 },
  { name: "جيد جدًا", color: "#4d91d0", min: 80 },
  { name: "جيد", color: "#8b78c5", min: 70 },
  { name: "مقبول", color: "#e0a23e", min: 60 },
  { name: "يحتاج إلى تحسين", color: "#d96b6b", min: 0 }
];

const fields = [
  "name",
  "studentId",
  "group",
  "joinDate",
  "attendance",
  "absence",
  "tasksScore",
  "tasksTotal",
  "quizzesScore",
  "quizzesTotal",
  "projectsScore",
  "projectsTotal",
  "finalProjectScore",
  "finalProjectTotal",
  "bonus",
  "minus",
  "extraBonus",
  "finalScore"
];

const numberFields = [
  "attendance",
  "absence",
  "tasksScore",
  "tasksTotal",
  "quizzesScore",
  "quizzesTotal",
  "projectsScore",
  "projectsTotal",
  "finalProjectScore",
  "finalProjectTotal",
  "bonus",
  "minus",
  "extraBonus",
  "finalScore"
];

let students = [];
let savedStudents = localStorage.getItem(STORAGE_KEY);
if (savedStudents) {
  students = JSON.parse(savedStudents);
}

const form = document.getElementById("studentForm");

function byId(id) {
  return document.getElementById(id);
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function getGrade(score) {
  score = Number(score);
  for (let i = 0; i < grades.length; i++) {
    if (score >= grades[i].min) {
      return grades[i].name;
    }
  }
}

function safeText(value) {
  if (value === null || value === undefined) {
    value = "";
  }
  let text = String(value);
  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#39;");
  return text;
}

function showToast(message) {
  byId("toast").textContent = message;
  byId("toast").classList.add("show");

  setTimeout(() => {
    byId("toast").classList.remove("show");
  }, 2300);
}

function findStudent(id) {
  return students.find((student) => student.id === id);
}

function evaluationIsValid(scoreId, totalId, title) {
  let score = byId(scoreId).value;
  let total = byId(totalId).value;

  if (score === "" && total === "") {
    return true;
  }

  let wrong = false;
  if (score === "" || total === "") wrong = true;
  if (Number(total) <= 0) wrong = true;
  if (Number(score) < 0) wrong = true;
  if (Number(score) > Number(total)) wrong = true;

  if (wrong) {
    showToast("راجعي درجات " + title + ": الدرجة لازم تكون منطقية");
    return false;
  }

  return true;
}

function readForm() {
  let data = {};

  fields.forEach((id) => {
    data[id] = byId(id).value;
  });

  numberFields.forEach((id) => {
    if (data[id] === "") {
      data[id] = 0;
    } else {
      data[id] = Number(data[id]);
    }
  });

  return data;
}

function renderAll() {
  renderStats();
  renderChart();
  renderTopStudents();
  renderFilters();
  renderTable();
}

function renderStats() {
  let total = students.length;
  let scores = students.map((student) => Number(student.finalScore));

  let sumScores = scores.reduce((sum, score) => sum + score, 0);
  let totalAbsence = students.reduce((sum, student) => sum + Number(student.absence || 0), 0);

  let average = 0;
  let highest = 0;

  if (total > 0) {
    average = sumScores / total;
    highest = Math.max(...scores);
  }

  byId("totalStudents").textContent = total;
  byId("averageScore").textContent = average.toFixed(1) + "%";
  byId("highestScore").textContent = highest;
  byId("totalAbsence").textContent = totalAbsence;
}

function countStudentsInGrade(gradeName) {
  return students.filter((student) => getGrade(student.finalScore) === gradeName).length;
}

function renderChart() {
  let total = students.length;
  let counts = grades.map((grade) => countStudentsInGrade(grade.name));

  let start = 0;
  let parts = [];

  grades.forEach((grade, index) => {
    let percent = 0;
    if (total > 0) {
      percent = counts[index] / total * 100;
    }
    let end = start + percent;

    if (counts[index] > 0) {
      parts.push(grade.color + " " + start + "% " + end + "%");
    }

    start = end;
  });

  if (total > 0) {
    byId("gradeDonut").style.background = "conic-gradient(" + parts.join(",") + ")";
  } else {
    byId("gradeDonut").style.background = "conic-gradient(var(--border) 0 100%)";
  }

  byId("donutTotal").textContent = total;

  byId("gradeLegend").innerHTML = grades.map((grade, index) => `
    <div class="legend-item">
      <i class="legend-dot" style="background:${grade.color}"></i>
      <span>${grade.name}</span>
      <b>${counts[index]}</b>
    </div>
  `).join("");

  byId("gradeSummary").innerHTML = grades.map((grade, index) => `
    <div class="grade-box">
      <strong style="color:${grade.color}">${counts[index]}</strong>
      <span>${grade.name}</span>
    </div>
  `).join("");
}

function renderTopStudents() {
  let sorted = [...students].sort((a, b) => b.finalScore - a.finalScore);
  let top = sorted.slice(0, 3);

  if (top.length === 0) {
    byId("topStudents").innerHTML = '<div class="empty-small">لا توجد نتائج حتى الآن</div>';
    return;
  }

  byId("topStudents").innerHTML = top.map((student, index) => `
    <div class="top-item">
      <span class="rank">${index + 1}</span>

      <div class="top-info">
        <strong>${safeText(student.name)}</strong>
        <small>${safeText(student.group)}</small>
      </div>

      <span class="top-score">${student.finalScore}%</span>
    </div>
  `).join("");
}

function renderFilters() {
  let selected = byId("groupFilter").value;

  let groups = students.map((student) => student.group).filter(Boolean);
  groups = [...new Set(groups)].sort();

  let options = groups.map((group) => {
    return `<option value="${safeText(group)}">${safeText(group)}</option>`;
  });

  byId("groupFilter").innerHTML = '<option value="">كل الجروبات</option>' + options.join("");

  if (groups.includes(selected)) {
    byId("groupFilter").value = selected;
  } else {
    byId("groupFilter").value = "";
  }
}

function studentMatchesSearch(student, search) {
  let name = String(student.name).toLowerCase();
  let studentId = String(student.studentId).toLowerCase();
  let group = String(student.group).toLowerCase();

  return name.includes(search) || studentId.includes(search) || group.includes(search);
}

function renderTable() {
  let search = byId("searchInput").value.trim().toLowerCase();
  let group = byId("groupFilter").value;
  let grade = byId("gradeFilter").value;
  let sort = byId("sortFilter").value;

  let list = students.filter((student) => {
    if (!studentMatchesSearch(student, search)) return false;
    if (group && student.group !== group) return false;
    if (grade && getGrade(student.finalScore) !== grade) return false;
    return true;
  });

  if (sort === "high") {
    list.sort((a, b) => b.finalScore - a.finalScore);
  } else if (sort === "low") {
    list.sort((a, b) => a.finalScore - b.finalScore);
  } else {
    list.sort((a, b) => b.createdAt - a.createdAt);
  }

  if (list.length === 0) {
    byId("studentsBody").innerHTML = '<tr><td colspan="10" class="empty-small">لا يوجد طلاب مطابقون للبحث</td></tr>';
  } else {
    byId("studentsBody").innerHTML = list.map((student, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${safeText(student.name)}</td>
        <td>${safeText(student.studentId)}</td>
        <td>${safeText(student.group)}</td>
        <td>${student.attendance}%</td>
        <td>${student.absence}</td>
        <td>${student.finalScore}</td>
        <td>${Number(student.finalScore).toFixed(1)}%</td>
        <td>
          <span class="grade-pill">${getGrade(student.finalScore)}</span>
        </td>
        <td>
          <button class="action-btn" data-action="view" data-id="${student.id}">عرض</button>
          <button class="action-btn" data-action="edit" data-id="${student.id}">تعديل</button>
          <button class="action-btn delete" data-action="delete" data-id="${student.id}">حذف</button>
        </td>
      </tr>
    `).join("");
  }

  byId("resultsCount").textContent = list.length + " طالب";
}

function resetForm() {
  form.reset();

  byId("editId").value = "";
  byId("attendance").value = 100;
  byId("absence").value = 0;
  byId("bonus").value = 0;
  byId("minus").value = 0;
  byId("extraBonus").value = 0;

  byId("formTitle").textContent = "إضافة طالب جديد";
  byId("saveBtn").textContent = "حفظ بيانات الطالب";
  byId("cancelEdit").classList.add("hidden");
}

function allEvaluationsAreValid() {
  if (!evaluationIsValid("tasksScore", "tasksTotal", "التاسكات")) return false;
  if (!evaluationIsValid("quizzesScore", "quizzesTotal", "الكويزات")) return false;
  if (!evaluationIsValid("projectsScore", "projectsTotal", "المشاريع")) return false;
  if (!evaluationIsValid("finalProjectScore", "finalProjectTotal", "المشروع النهائي")) return false;
  return true;
}

function studentIdIsUsed(studentId, editId) {
  return students.some((student) => {
    return student.studentId === studentId && student.id !== editId;
  });
}

function addStudent(data) {
  let student = {};

  fields.forEach((id) => {
    student[id] = data[id];
  });

  student.id = String(Date.now());
  student.createdAt = Date.now();

  students.push(student);
}

function updateStudent(id, data) {
  let student = findStudent(id);

  fields.forEach((fieldId) => {
    student[fieldId] = data[fieldId];
  });
}

function handleFormSubmit(event) {
  event.preventDefault();

  if (!allEvaluationsAreValid()) {
    return;
  }

  let data = readForm();

  if (data.attendance < 0 || data.attendance > 100 || data.finalScore < 0 || data.finalScore > 100 || data.absence < 0) {
    showToast("راجعي النسبة والغياب ودرجة نهاية الكورس");
    return;
  }

  let editId = byId("editId").value;

  if (studentIdIsUsed(data.studentId, editId)) {
    showToast("رقم الطالب مستخدم بالفعل");
    return;
  }

  if (editId) {
    updateStudent(editId, data);
    showToast("تم تعديل بيانات الطالب");
  } else {
    addStudent(data);
    showToast("تمت إضافة الطالب بنجاح");
  }

  saveData();
  resetForm();
  renderAll();
}

form.addEventListener("submit", handleFormSubmit);

function startEditing(student) {
  fields.forEach((id) => {
    let value = student[id];
    if (value === undefined || value === null) {
      value = "";
    }
    byId(id).value = value;
  });

  byId("editId").value = student.id;
  byId("formTitle").textContent = "تعديل بيانات الطالب";
  byId("saveBtn").textContent = "حفظ التعديلات";
  byId("cancelEdit").classList.remove("hidden");

  byId("student-form").scrollIntoView({ behavior: "smooth" });
}

function deleteStudent(student) {
  if (!confirm("هل تريد حذف الطالب " + student.name + "؟")) {
    return;
  }

  students = students.filter((item) => item.id !== student.id);

  saveData();
  renderAll();
  showToast("تم حذف الطالب");
}

function handleTableClick(event) {
  let button = event.target.closest("button[data-action]");
  if (!button) return;

  let student = findStudent(button.dataset.id);
  if (!student) return;

  let action = button.dataset.action;

  if (action === "view") {
    openDetails(student);
  }
  if (action === "edit") {
    startEditing(student);
  }
  if (action === "delete") {
    deleteStudent(student);
  }
}

byId("studentsBody").addEventListener("click", handleTableClick);
byId("cancelEdit").addEventListener("click", resetForm);

byId("searchInput").addEventListener("input", renderTable);
byId("groupFilter").addEventListener("change", renderTable);
byId("gradeFilter").addEventListener("change", renderTable);
byId("sortFilter").addEventListener("change", renderTable);

function deleteAllStudents() {
  if (students.length === 0) {
    showToast("القائمة فارغة بالفعل");
    return;
  }

  if (confirm("هل أنت متأكد من حذف جميع الطلاب؟ لا يمكن التراجع عن هذه الخطوة.")) {
    students = [];

    saveData();
    renderAll();
    showToast("تم حذف جميع الطلاب");
  }
}

byId("deleteAllBtn").addEventListener("click", deleteAllStudents);

function openDetails(student) {
  byId("detailsName").textContent = student.name;

  let items = [
    ["اسم الطالب", student.name],
    ["رقم الطالب", student.studentId],
    ["اسم الجروب", student.group],
    ["تاريخ الانضمام", student.joinDate],
    ["الالتزام بالحضور", student.attendance + "%"],
    ["عدد أيام الغياب", student.absence],
    ["تقييم التاسكات", student.tasksScore + " / " + student.tasksTotal],
    ["تقييم الكويزات", student.quizzesScore + " / " + student.quizzesTotal],
    ["تقييم المشاريع", student.projectsScore + " / " + student.projectsTotal],
    ["تقييم المشروع النهائي", student.finalProjectScore + " / " + student.finalProjectTotal],
    ["نقاط بونص", student.bonus],
    ["نقاط مينص", student.minus],
    ["مكافأة المشاريع الإضافية", student.extraBonus],
    ["درجة نهاية الكورس", student.finalScore + " / 100"],
    ["النسبة المئوية", Number(student.finalScore).toFixed(1) + "%"],
    ["التقدير العام", getGrade(student.finalScore)]
  ];

  byId("detailsContent").innerHTML = items.map((item) => `
    <div class="detail-item">
      <span>${item[0]}</span>
      <strong>${safeText(item[1])}</strong>
    </div>
  `).join("");

  byId("detailsModal").classList.remove("hidden");
}

function closeDetails() {
  byId("detailsModal").classList.add("hidden");
}

byId("closeModal").addEventListener("click", closeDetails);
byId("modalCloseBtn").addEventListener("click", closeDetails);

byId("detailsModal").addEventListener("click", (event) => {
  if (event.target === byId("detailsModal")) {
    closeDetails();
  }
});

byId("printBtn").addEventListener("click", () => {
  window.print();
});

function makeCsvLine(row) {
  let cells = row.map((value) => {
    if (value === undefined || value === null) {
      value = "";
    }
    value = String(value).replace(/"/g, '""');
    return '"' + value + '"';
  });

  return cells.join(",");
}

function makeStudentRow(student) {
  return [
    student.name,
    student.studentId,
    student.group,
    student.joinDate,
    student.attendance,
    student.absence,
    student.tasksScore + "/" + student.tasksTotal,
    student.quizzesScore + "/" + student.quizzesTotal,
    student.projectsScore + "/" + student.projectsTotal,
    student.finalProjectScore + "/" + student.finalProjectTotal,
    student.bonus,
    student.minus,
    student.extraBonus,
    student.finalScore,
    Number(student.finalScore).toFixed(1) + "%",
    getGrade(student.finalScore)
  ];
}

function exportStudents() {
  if (students.length === 0) {
    showToast("لا توجد بيانات لتصديرها");
    return;
  }

  let headers = [
    "اسم الطالب",
    "رقم الطالب",
    "اسم الجروب",
    "تاريخ الانضمام",
    "الالتزام بالحضور",
    "عدد أيام الغياب",
    "تقييم التاسكات",
    "تقييم الكويزات",
    "تقييم المشاريع",
    "تقييم المشروع النهائي",
    "نقاط بونص",
    "نقاط مينص",
    "مكافأة المشاريع الإضافية",
    "درجة نهاية الكورس",
    "النسبة المئوية",
    "التقدير العام"
  ];

  let rows = students.map(makeStudentRow);
  let lines = [headers, ...rows].map(makeCsvLine);
  let csv = "\uFEFF" + lines.join("\n");

  let file = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  let url = URL.createObjectURL(file);

  let link = document.createElement("a");
  link.href = url;
  link.download = "students-evaluation.csv";
  link.click();

  URL.revokeObjectURL(url);

  showToast("تم تصدير الملف");
}

byId("exportBtn").addEventListener("click", exportStudents);

function setThemeTexts(isDark) {
  if (isDark) {
    byId("themeIcon").textContent = "☀";
    byId("themeText").textContent = "الوضع الفاتح";
  } else {
    byId("themeIcon").textContent = "☾";
    byId("themeText").textContent = "الوضع الداكن";
  }
}

function toggleTheme() {
  document.body.classList.toggle("dark");

  let isDark = document.body.classList.contains("dark");

  if (isDark) {
    localStorage.setItem(THEME_KEY, "dark");
  } else {
    localStorage.setItem(THEME_KEY, "light");
  }

  setThemeTexts(isDark);
}

byId("themeBtn").addEventListener("click", toggleTheme);

if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
  setThemeTexts(true);
}

byId("menuBtn").addEventListener("click", () => {
  byId("sidebar").classList.toggle("open");
});

let navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => {
      item.classList.remove("active");
    });

    link.classList.add("active");
    byId("sidebar").classList.remove("open");
  });
});

byId("todayLabel").textContent = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "full"
}).format(new Date());

renderAll();
const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");

const MIN_MONTH = 0; // Jan
const MAX_MONTH = 5; // Jun
let date = new Date(2026, 0);

function getHolidays() {
  return JSON.parse(localStorage.getItem("holidays")) || {};
}

function saveHolidays(data) {
  localStorage.setItem("holidays", JSON.stringify(data));
}

function renderCalendar() {
  calendarDays.innerHTML = "";
  const year = date.getFullYear();
  const month = date.getMonth();

  monthYear.textContent = date.toLocaleString("default", {
    month: "long",
    year: "numeric"
  });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const holidays = getHolidays();

  for (let i = 0; i < firstDay; i++) {
    calendarDays.innerHTML += "<div></div>";
  }

  for (let day = 1; day <= lastDate; day++) {
    const d = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    let cls = "";

    if (holidays[d]) cls = holidays[d].type;
    if (new Date(year, month, day).getDay() === 0) cls += " sunday";

    calendarDays.innerHTML += `
      <div class="${cls}" onclick="showInfo('${d}')">${day}</div>
    `;
  }
}


const flipInner = document.getElementById("flipInner");

function animateMonthChange(callback) {
  flipInner.classList.add("flipping");        // start flip

  setTimeout(() => {
    callback();                               // update month content
    flipInner.classList.remove("flipping");   // finish flip
  }, 300); // flip halfway duration
}


function showInfo(dateStr) {
  const holidays = getHolidays();
  const modal = document.getElementById("infoModal");
  document.getElementById("infoDate").textContent = dateStr;

  if (holidays[dateStr] && holidays[dateStr].reason) {
    document.getElementById("infoText").textContent = holidays[dateStr].reason;
  } else {
    document.getElementById("infoText").textContent = "No holiday on this date.";
  }

  modal.style.display = "flex";
}


function closeInfo() {
  document.getElementById("infoModal").style.display = "none";
}

/* ADMIN */
function openAdmin() {
  document.getElementById("adminModal").style.display = "flex";
}
function closeAdmin() {
  document.getElementById("adminModal").style.display = "none";
}

function saveHoliday() {
  const dateValue = document.getElementById("adminDate").value;
  const type = document.getElementById("adminType").value;
  const reason = document.getElementById("adminReason").value;

  if (!dateValue) {
    alert("Please select a date");
    return;
  }

  if (!type) {
    alert("Please select holiday type");
    return;
  }

  if (type !== "no-holiday" && !reason) {
    alert("Please enter holiday reason");
    return;
  }
  const holidays = getHolidays();

  // REMOVE holiday
  if (type === "no-holiday") {
    delete holidays[dateValue];
    saveHolidays(holidays);
  } else {
    holidays[dateValue] = { type, reason };
    saveHolidays(holidays);
  }

  // ✅ RESET ADMIN FORM
  document.getElementById("adminDate").value = "";
  document.getElementById("adminType").value = "bank";
  document.getElementById("adminReason").value = "";

  closeAdmin();
  renderCalendar();
}

function prevMonth() {
  animateMonthChange(() => {
    if (date.getMonth() > MIN_MONTH) {
      date.setMonth(date.getMonth() - 1);
    }
    renderCalendar();
  });
}

function nextMonth() {
  animateMonthChange(() => {
    if (date.getMonth() < MAX_MONTH) {
      date.setMonth(date.getMonth() + 1);
    }
    renderCalendar();
  });
}


function removeHoliday(dateString) {
  const holidays = getHolidays();

  if (!holidays[dateString]) {
    alert("No holiday exists on this date");
    return;
  }

  delete holidays[dateString];
  saveHolidays(holidays);

  closeInfo();          // close modal if open
  renderCalendar();     // re-render calendar

  alert(`Holiday on ${dateString} removed`);
}


renderCalendar();

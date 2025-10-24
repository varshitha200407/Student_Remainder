const taskInput = document.getElementById("task");
const dateInput = document.getElementById("date");
const timeInput = document.getElementById("time");
const addBtn = document.getElementById("addBtn");
const reminderList = document.getElementById("reminderList");
const clearAll = document.getElementById("clearAll");
const clock = document.getElementById("clock");
const alertSound = document.getElementById("alertSound");
const themeToggle = document.getElementById("themeToggle");

let reminders = JSON.parse(localStorage.getItem("reminders")) || [];
displayReminders();

// 🌙 Theme toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀" : "🌙";
});

// ⏰ Live Clock
function updateClock() {
  const now = new Date();
  clock.innerText = now.toLocaleString();
  checkReminders(now);
}
setInterval(updateClock, 1000);
updateClock();

// ➕ Add new reminder
addBtn.addEventListener("click", () => {
  const task = taskInput.value.trim();
  const date = dateInput.value;
  const time = timeInput.value;

  if (!task || !date || !time) {
    alert("Please enter task, date, and time!");
    return;
  }

  reminders.push({ task, date, time });
  localStorage.setItem("reminders", JSON.stringify(reminders));
  taskInput.value = "";
  dateInput.value = "";
  timeInput.value = "";
  displayReminders();
});

// 📋 Display reminders
function displayReminders() {
  reminderList.innerHTML = "";
  reminders.forEach((reminder, index) => {
    const li = document.createElement("li");
    const reminderDate = new Date(`${reminder.date}T${reminder.time}`);

    if (isToday(reminderDate)) li.classList.add("today");

    li.innerHTML = `
      <span>${reminder.task}<br><small>${reminder.date} ${reminder.time}</small></span>
      <button onclick="deleteReminder(${index})">❌</button>
    `;
    reminderList.appendChild(li);
  });
}

// ✅ Check reminders & auto-delete after alert
function checkReminders(currentTime) {
  reminders.forEach((reminder, index) => {
    const reminderDateTime = new Date(`${reminder.date}T${reminder.time}`);
    if (Math.abs(currentTime - reminderDateTime) < 1000) {
      alertSound.play();
      showNotification(reminder.task);
      reminders.splice(index, 1);
      localStorage.setItem("reminders", JSON.stringify(reminders));
      displayReminders();
    }
  });
}

function isToday(date) {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function deleteReminder(index) {
  reminders.splice(index, 1);
  localStorage.setItem("reminders", JSON.stringify(reminders));
  displayReminders();
}

// 🧹 Clear all reminders
clearAll.addEventListener("click", () => {
  if (confirm("Are you sure you want to clear all reminders?")) {
    reminders = [];
    localStorage.removeItem("reminders");
    displayReminders();
  }
});

// 🔔 Desktop notification
function showNotification(task) {
  if (Notification.permission === "granted") {
    new Notification("🔔 Reminder Alert", { body: task });
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then((perm) => {
      if (perm === "granted") showNotification(task);
    });
  }
}

// Countdown Timer
const weddingDate = new Date("2026-03-24T16:00:00+06:00").getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const distance = weddingDate - now;

  if (distance < 0) {
    document.getElementById("days").textContent = "0";
    document.getElementById("hours").textContent = "0";
    document.getElementById("minutes").textContent = "0";
    document.getElementById("seconds").textContent = "0";
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  document.getElementById("days").textContent = days;
  document.getElementById("hours").textContent = hours
    .toString()
    .padStart(2, "0");
  document.getElementById("minutes").textContent = minutes
    .toString()
    .padStart(2, "0");
  document.getElementById("seconds").textContent = seconds
    .toString()
    .padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Add to Calendar (ICS file)
document
  .getElementById("add-to-calendar")
  .addEventListener("click", function () {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Wedding Invitation//EN
BEGIN:VEVENT
DTSTART:20260324T160000
DTEND:20260325T020000
SUMMARY:Свадьба Адиль & Лейла
DESCRIPTION:Приглашаем вас на нашу свадьбу! Начало в 16:00.
LOCATION:Ресторан Бибигуль, Мугалжар 15/1, Астана, Казахстан
BEGIN:VALARM
TRIGGER:-P1D
ACTION:DISPLAY
DESCRIPTION:Завтра свадьба Адиль & Лейла!
END:VALARM
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "wedding-adil-leila.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

// Confirmation Form
const form = document.getElementById("confirmation-form");
const radioGroup = document.getElementById("attendance-group");
// const guestsCountGroup = document.getElementById("guests-count-group");
const toast = document.getElementById("toast");

// Radio button styling
radioGroup.querySelectorAll(".form-radio").forEach((radio) => {
  radio.addEventListener("click", function () {
    radioGroup
      .querySelectorAll(".form-radio")
      .forEach((r) => r.classList.remove("selected"));
    this.classList.add("selected");
    this.querySelector("input").checked = true;

    // Show/hide guests count based on attendance
    // const value = this.dataset.value;
    // if (value === "no") {
    //   guestsCountGroup.style.display = "none";
    // } else {
    //   guestsCountGroup.style.display = "block";
    // }
  });
});

// API Base URL - uses relative path for production
const API_BASE = window.location.origin;

// Form submission
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const name = document.getElementById("guest-name").value;
  const attendance = document.querySelector('input[name="attendance"]:checked');
  const comment = document.getElementById("comment").value;

  if (!name || !attendance) {
    alert("Пожалуйста, заполните обязательные поля");
    return;
  }

  const confirmData = {
    name: name,
    attendance: attendance.value,
    guestsCount: 1,
    comment: comment,
  };

  try {
    // Send to backend
    const response = await fetch(`${API_BASE}/api/confirm.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(confirmData),
    });

    const result = await response.json();

    if (result.success) {
      // Show toast
      toast.classList.add("show");
      setTimeout(() => {
        toast.classList.remove("show");
      }, 3000);

      // Reset form
      form.reset();
      radioGroup
        .querySelectorAll(".form-radio")
        .forEach((r) => r.classList.remove("selected"));
      // guestsCountGroup.style.display = "block";
    } else {
      throw new Error(result.error || "Ошибка сервера");
    }
  } catch (error) {
    console.error("Error:", error);
    // Fallback to localStorage if server is unavailable
    const existingData = JSON.parse(
      localStorage.getItem("wedding-confirmation") || "[]"
    );
    existingData.push({ ...confirmData, timestamp: new Date().toISOString() });
    localStorage.setItem("wedding-confirmation", JSON.stringify(existingData));

    toast.textContent = "Сохранено локально (сервер недоступен)";
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
      toast.textContent = "Спасибо! Ваш ответ сохранён";
    }, 3000);

    form.reset();
    radioGroup
      .querySelectorAll(".form-radio")
      .forEach((r) => r.classList.remove("selected"));
    // guestsCountGroup.style.display = "block";
  }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      const topBarHeight = 60;
      const targetPosition =
        target.getBoundingClientRect().top + window.pageYOffset - topBarHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });
    }
  });
});

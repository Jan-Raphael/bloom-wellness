// One schedule data source powers class cards, filters, and booking options.
window.BloomSchedule = Object.freeze([
  { id: "yoga-mon", name: "Beginner Yoga", category: "Yoga", day: "Monday", time: "7:00 AM", instructor: "Mira Sol", price: 12 },
  { id: "meditation-mon", name: "Meditation Session", category: "Meditation", day: "Monday", time: "12:00 PM", instructor: "Elena Hart", price: 10 },
  { id: "yoga-tue", name: "Gentle Flow", category: "Yoga", day: "Tuesday", time: "6:00 PM", instructor: "Mira Sol", price: 12 },
  { id: "stretch-wed", name: "Stretch & Flow", category: "Stretching", day: "Wednesday", time: "7:30 AM", instructor: "Theo Lane", price: 15 },
  { id: "yoga-wed", name: "Beginner Yoga", category: "Yoga", day: "Wednesday", time: "5:30 PM", instructor: "Mira Sol", price: 12 },
  { id: "meditation-thu", name: "Guided Meditation", category: "Meditation", day: "Thursday", time: "7:00 PM", instructor: "Elena Hart", price: 10 },
  { id: "stretch-fri", name: "Stretch & Flow", category: "Stretching", day: "Friday", time: "6:00 PM", instructor: "Theo Lane", price: 15 },
  { id: "yoga-sat", name: "Beginner Yoga", category: "Yoga", day: "Saturday", time: "9:00 AM", instructor: "Mira Sol", price: 12 },
  { id: "meditation-sun", name: "Meditation Session", category: "Meditation", day: "Sunday", time: "10:00 AM", instructor: "Elena Hart", price: 10 }
].map((classInfo) => Object.freeze(classInfo)));

document.addEventListener("DOMContentLoaded", () => {
  const scheduleGrid = document.querySelector("#schedule-grid");
  const scheduleStatus = document.querySelector("#schedule-status");
  const filterButtons = document.querySelectorAll("[data-filter]");

  if (!scheduleGrid || !scheduleStatus) return;

  const formatPrice = (price) => `$${price}`;
  const renderClassCards = (classes) => {
    scheduleGrid.replaceChildren();
    classes.forEach((classInfo) => {
      const card = document.createElement("article");
      card.className = "class-card";
      card.innerHTML = `
        <div class="class-card-top"><span class="class-category">${classInfo.category}</span><span class="class-day">${classInfo.day}</span></div>
        <h3>${classInfo.name}</h3>
        <p class="class-time">${classInfo.time}</p>
        <p class="class-instructor">With ${classInfo.instructor}</p>
        <p class="class-price"><strong>${formatPrice(classInfo.price)}</strong><span>illustrative class price</span></p>
        <a class="button button-plum class-book-button" href="#booking" data-book-class="${classInfo.id}">Book this class</a>
      `;
      scheduleGrid.append(card);
    });
  };

  const applyFilter = (filter) => {
    const filteredClasses = filter === "all"
      ? window.BloomSchedule
      : window.BloomSchedule.filter((classInfo) => classInfo.category === filter);
    renderClassCards(filteredClasses);
    scheduleStatus.textContent = filter === "all"
      ? `Showing all ${filteredClasses.length} sample classes.`
      : `Showing ${filteredClasses.length} ${filter.toLowerCase()} sample ${filteredClasses.length === 1 ? "class" : "classes"}.`;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((filterButton) => {
        const isSelected = filterButton === button;
        filterButton.setAttribute("aria-pressed", String(isSelected));
        filterButton.classList.toggle("is-active", isSelected);
      });
      applyFilter(button.getAttribute("data-filter"));
    });
  });

  const classSelect = document.querySelector("#class-id");
  if (classSelect instanceof HTMLSelectElement) {
    window.BloomSchedule.forEach((classInfo) => {
      const option = document.createElement("option");
      option.value = classInfo.id;
      option.textContent = `${classInfo.name} — ${classInfo.day}, ${classInfo.time} — $${classInfo.price}`;
      classSelect.append(option);
    });
  }

  applyFilter("all");
});

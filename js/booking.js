// Browser-only demo booking flow. No information is sent and no payment is taken.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#booking-form");
  const bookingFields = document.querySelector("#booking-fields");
  const summary = document.querySelector("#booking-summary");
  const confirmation = document.querySelector("#booking-confirmation");
  const status = document.querySelector("#booking-status");
  const scheduleGrid = document.querySelector("#schedule-grid");
  const classSelect = document.querySelector("#class-id");
  const dateInput = document.querySelector("#preferred-date");
  const membershipSelect = document.querySelector("#membership-choice");

  if (!(form instanceof HTMLFormElement) || !bookingFields || !summary || !confirmation || !scheduleGrid ||
      !(classSelect instanceof HTMLSelectElement) || !(dateInput instanceof HTMLInputElement) ||
      !(membershipSelect instanceof HTMLSelectElement)) return;

  const fields = {
    name: form.elements.namedItem("name"),
    email: form.elements.namedItem("email"),
    classId: classSelect,
    preferredDate: dateInput,
    preferredTime: form.elements.namedItem("preferredTime")
  };
  const errorIds = {
    name: "booking-name-error",
    email: "booking-email-error",
    classId: "class-id-error",
    preferredDate: "preferred-date-error",
    preferredTime: "preferred-time-error"
  };
  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  dateInput.min = localToday;

  const clearError = (key) => {
    const field = fields[key];
    const error = document.getElementById(errorIds[key]);
    if (field instanceof HTMLElement) field.removeAttribute("aria-invalid");
    if (error) error.textContent = "";
  };

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (field instanceof HTMLElement) {
      field.addEventListener("input", () => clearError(key));
      field.addEventListener("change", () => clearError(key));
    }
  });

  scheduleGrid.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("[data-book-class]") : null;
    if (!link || !scheduleGrid.contains(link)) return;

    const classId = link.getAttribute("data-book-class");
    if (classId && window.BloomSchedule.some((classInfo) => classInfo.id === classId)) {
      classSelect.value = classId;
      clearError("classId");
    }
  });

  const showSummary = () => {
    const selectedClass = window.BloomSchedule.find((classInfo) => classInfo.id === classSelect.value);
    const selectedMembership = membershipSelect.selectedOptions[0];
    if (!selectedClass) return;

    const date = new Date(`${dateInput.value}T00:00:00`);
    document.querySelector("#summary-class").textContent = selectedClass.name;
    document.querySelector("#summary-date").textContent = date.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    document.querySelector("#summary-time").textContent = fields.preferredTime.value;
    document.querySelector("#summary-price").textContent = `$${selectedClass.price} (illustrative)`;

    const membershipRow = document.querySelector("#summary-membership-row");
    const membershipText = document.querySelector("#summary-membership");
    if (membershipSelect.value && membershipRow && membershipText) {
      membershipText.textContent = `${selectedMembership.textContent} (illustrative)`;
      membershipRow.hidden = false;
    } else if (membershipRow) {
      membershipRow.hidden = true;
    }

    bookingFields.hidden = true;
    summary.hidden = false;
    confirmation.hidden = true;
    document.querySelector("#summary-heading").focus();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    Object.keys(fields).forEach(clearError);
    if (status) status.textContent = "";

    const errors = {};
    if (!(fields.name instanceof HTMLInputElement) || !fields.name.value.trim()) {
      errors.name = "Please enter your name.";
    }
    if (!(fields.email instanceof HTMLInputElement) || !fields.email.value.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!(fields.classId instanceof HTMLSelectElement) || !fields.classId.value) {
      errors.classId = "Please choose a class.";
    }
    if (!(fields.preferredDate instanceof HTMLInputElement) || !fields.preferredDate.value) {
      errors.preferredDate = "Please choose a preferred date.";
    } else if (fields.preferredDate.value < localToday) {
      errors.preferredDate = "Please choose today or a future date.";
    }
    if (!(fields.preferredTime instanceof HTMLSelectElement) || !fields.preferredTime.value) {
      errors.preferredTime = "Please choose a preferred time.";
    }

    const firstInvalidField = Object.keys(errors)[0];
    Object.keys(errors).forEach((key) => {
      const field = fields[key];
      const error = document.getElementById(errorIds[key]);
      if (field instanceof HTMLElement) field.setAttribute("aria-invalid", "true");
      if (error) error.textContent = errors[key];
    });

    if (firstInvalidField) {
      if (fields[firstInvalidField] instanceof HTMLElement) fields[firstInvalidField].focus();
      if (status) status.textContent = "Please review the highlighted fields.";
      return;
    }

    showSummary();
  });

  document.querySelector("#edit-booking").addEventListener("click", () => {
    summary.hidden = true;
    bookingFields.hidden = false;
    confirmation.hidden = true;
    fields.name.focus();
  });

  document.querySelector("#confirm-booking").addEventListener("click", () => {
    summary.hidden = true;
    confirmation.hidden = false;
    confirmation.textContent = "Thanks for trying Bloom's booking demo. Nothing was booked or charged, and no payment was taken.";
    confirmation.focus();
  });

  document.querySelectorAll(".membership-select").forEach((button) => {
    button.addEventListener("click", () => {
      const membership = button.getAttribute("data-membership");
      if (!membershipSelect.querySelector(`option[value="${membership}"]`)) return;
      membershipSelect.value = membership;
      document.querySelectorAll(".membership-card").forEach((card) => {
        const isSelected = card.getAttribute("data-membership-card") === membership;
        card.classList.toggle("is-selected", isSelected);
        const planButton = card.querySelector(".membership-select");
        if (planButton) planButton.setAttribute("aria-pressed", String(isSelected));
      });
      membershipSelect.focus();
    });
  });

  membershipSelect.addEventListener("change", () => {
    document.querySelectorAll(".membership-card").forEach((card) => {
      const isSelected = Boolean(membershipSelect.value) &&
        card.getAttribute("data-membership-card") === membershipSelect.value;
      card.classList.toggle("is-selected", isSelected);
      const planButton = card.querySelector(".membership-select");
      if (planButton) planButton.setAttribute("aria-pressed", String(isSelected));
    });
  });
});

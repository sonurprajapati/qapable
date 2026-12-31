
// Footer year
const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Mobile navigation
const navLinks = document.querySelector(".navlinks");

document.querySelectorAll(".navlinks a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks?.classList.remove("open");
  });
});

// Enquiry form
const modal = document.getElementById("contact-form");
const enquiryForm = document.getElementById("enquiryForm");
const enquiryType = document.getElementById("enquiryType");
const formTitle = document.getElementById("form-title");
const formStatus = document.getElementById("formStatus");
const submitButton = document.getElementById("submitEnquiry");

const enquiryTitles = {
  project: "Discuss your project.",
  careers: "Explore careers at QAPable.",
  contact: "Let's start a conversation.",
  support: "How can we support you?"
};

// Open the form
document.querySelectorAll('[data-enquiry]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();

    const type = link.dataset.enquiry;

    if (!enquiryTitles[type]) return;

    enquiryType.value = type;
    formTitle.textContent = enquiryTitles[type];

    formStatus.textContent = "";
    formStatus.className = "";

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("form-open");

    document.getElementById("formName").focus();
  });
});

// Close the form
function closeEnquiryForm() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("form-open");
}

document.querySelectorAll("[data-close-form]").forEach(button => {
  button.addEventListener("click", closeEnquiryForm);
});

// Escape key closes the modal
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeEnquiryForm();
  }
});

// Submit form
enquiryForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!enquiryForm.reportValidity()) return;

  const formData = new FormData(enquiryForm);
  const payload = Object.fromEntries(formData.entries());

  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  formStatus.textContent = "";
  formStatus.className = "";

  try {
    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to send your message.");
    }

    formStatus.textContent = "Thank you! Your message has been sent.";
    formStatus.className = "success";

    enquiryForm.reset();
    enquiryType.value = payload.type;

    submitButton.textContent = "Sent successfully ✓";

    setTimeout(() => {
      closeEnquiryForm();
      submitButton.textContent = "Send message →";
      formStatus.textContent = "";
      formStatus.className = "";
    }, 2500);

  } catch (error) {
    formStatus.textContent =
      error.message || "Something went wrong. Please try again.";

    formStatus.className = "error";
    submitButton.textContent = "Try again →";

  } finally {
    submitButton.disabled = false;
  }
});

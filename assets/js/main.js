document.getElementById("year").textContent = new Date().getFullYear();
  document.querySelectorAll(".navlinks a").forEach(link => {
    link.addEventListener("click", () => document.querySelector(".navlinks").classList.remove("open"));
  });

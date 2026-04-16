// Check theme on page load to prevent flash
document.addEventListener("DOMContentLoaded", () => {
  const theme = localStorage.getItem("theme");
  if (theme === "dark") {
    document.body.classList.add("dark");
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const history = JSON.parse(localStorage.getItem("passHistoryVault") || "[]");

  document.getElementById("totalPasswords").innerText = history.length;

  if (history.length > 0) {
    document.getElementById("lastGenerated").innerText = history[0].time;
  }
});
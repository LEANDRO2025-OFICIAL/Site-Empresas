(function () {
  var t = null;
  try { t = localStorage.getItem("ls-theme"); } catch (e) {}
  if (t !== "light" && t !== "dark") {
    t = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    if (!window.matchMedia) t = "dark";
  }
  document.documentElement.setAttribute("data-theme", t);
})();

(function () {
  try {
    if (localStorage.getItem('ls-theme') === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (e) {}
})();

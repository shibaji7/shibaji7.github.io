// Email addresses are stored reversed and base64-encoded in data-em, so they are not in the HTML
// that address harvesters read. This script turns them back into normal mailto links in the browser.
(function () {
  function run() {
    document.querySelectorAll('[data-em]').forEach(function (el) {
      var a = atob(el.getAttribute('data-em')).split('').reverse().join('');
      if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + a);
      (el.querySelector('[data-em-text]') || el).textContent = a;
      el.removeAttribute('data-em');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

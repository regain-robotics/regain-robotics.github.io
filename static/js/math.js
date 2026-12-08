/* Self-hosted KaTeX inline/display math helper */
(function () {
  const KATEX_OPTS = {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
    throwOnError: false,
    strict: false
  };

  window.REGAIN_RENDER_MATH = function renderRegainMath(root) {
    const target = root || document.body;
    if (!target || typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(target, KATEX_OPTS);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.REGAIN_RENDER_MATH(document.body));
  } else {
    window.REGAIN_RENDER_MATH(document.body);
  }
})();

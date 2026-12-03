// Route Space through the existing player buttons, preserving each controller's
// autoplay, manual-pause, loading, reduced-motion, and protected-session rules.
(() => {
  const selector = '.Case-study .Case-demo-toggle';
  function describe() {
    document.querySelectorAll(selector).forEach(button => {
      if (!button.hasAttribute('aria-keyshortcuts')) button.setAttribute('aria-keyshortcuts', 'Space');
    });
  }
  describe();
  // Protected controls are created only after unlocking and removed on expiry.
  new MutationObserver(describe).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || document.hidden ||
        ![' ', 'Spacebar'].includes(event.key) || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    // Keep native keyboard behavior for typing, buttons/links, and modal work.
    const target = event.composedPath()[0];
    if (target instanceof Element && target.closest(
      'input,textarea,select,button,a[href],summary,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="textbox"],[role="slider"],[role="combobox"],[role="menu"],[role="menuitem"],[role="tab"],[role="checkbox"],[role="switch"],video[controls],audio[controls]'
    )) return;
    if (document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]')) return;
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
    const width = viewport?.width || document.documentElement.clientWidth;
    const height = viewport?.height || innerHeight;
    const candidates = [...document.querySelectorAll(selector)].flatMap(button => {
      if (button.disabled || button.hidden || button.closest('[hidden]') || !button.getClientRects().length) return [];
      const screen = button.closest('.Case-demo-screen, .Protected-demo-screen');
      if (!screen || getComputedStyle(screen).visibility !== 'visible') return [];
      const r = screen.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return [];
      const visibleWidth = Math.max(0, Math.min(r.right, left + width) - Math.max(r.left, left));
      const visibleHeight = Math.max(0, Math.min(r.bottom, top + height) - Math.max(r.top, top));
      if (visibleWidth * visibleHeight / (r.width * r.height) < .15) return [];
      const distance = Math.hypot(r.left + r.width / 2 - left - width / 2, r.top + r.height / 2 - top - height / 2);
      return [{ button, distance, hovered: screen.matches(':hover') }];
    }).sort((a, b) => Number(b.hovered) - Number(a.hovered) || a.distance - b.distance);
    if (!candidates.length) return; // Ordinary Space scrolling when no demo is available.
    event.preventDefault();
    if (!event.repeat) candidates[0].button.click();
  });
})();

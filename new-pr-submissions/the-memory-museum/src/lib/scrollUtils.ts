/**
 * Scroll Utility for The Memory Museum
 * Ensures that whenever the learner navigates to a different scene, exhibit,
 * or concept explanation, the main page scroll position is cleanly reset to top.
 */

export function resetPageScroll(): void {
  if (typeof window === 'undefined') return;

  const performReset = () => {
    // 1. Reset standard browser window and document scroll
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) {
      document.documentElement.scrollTop = 0;
    }
    if (document.body) {
      document.body.scrollTop = 0;
    }

    // 2. Reset root and main viewport containers
    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.scrollTop = 0;
    }

    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }

    // 3. Reset known scene scrollable containers and reveal scrollers
    const targetedScrollContainers = document.querySelectorAll<HTMLElement>(
      '.story-stage-viewport, .concept-reveal-scroller, .photocopy-reveal-scroller, .hidden-reveal-scroller, .chamber-scroll-frame, .board-scroll-container, .explanation-modal-body, .final-scroller, .labels-panel-content, .shared-panel-content, .photocopy-panel-content, .hidden-panel-content'
    );
    targetedScrollContainers.forEach((el) => {
      el.scrollTop = 0;
    });

    // 4. Reset any container in the DOM that currently has non-zero scrollTop
    document.querySelectorAll<HTMLElement>('*').forEach((el) => {
      if (el.scrollTop > 0) {
        el.scrollTop = 0;
      }
    });
  };

  // Immediate reset
  performReset();

  // Next animation frame reset to catch DOM changes after React renders
  requestAnimationFrame(performReset);

  // Short timeout fallback for animated entrance transitions
  setTimeout(performReset, 50);
}

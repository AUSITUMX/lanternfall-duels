// Input: mouse clicks via data-action delegation, plus full keyboard play.
//   1–7 play the card in that hand slot · Space/Enter end turn
//   Esc pause/help toggle · M mute · arrow keys move menu focus

export function bindInput(appEl, overlayEl, actions) {
  const onClick = (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    actions.handleAction(target.dataset.action);
  };
  appEl.addEventListener('click', onClick);
  overlayEl.addEventListener('click', (event) => {
    if (event.target === overlayEl) actions.closeOverlay();
    else onClick(event);
  });

  document.addEventListener('keydown', (event) => {
    const state = actions.getState();
    const key = event.key;

    if (key === 'Escape') {
      event.preventDefault();
      actions.togglePause();
      return;
    }
    if (key.toLowerCase() === 'm') {
      actions.toggleMute();
      return;
    }

    if (state.screen === 'duel' && !state.overlay) {
      if (/^[1-7]$/.test(key)) {
        event.preventDefault();
        actions.playHandIndex(Number(key) - 1);
        return;
      }
      if (key === ' ' || key === 'Enter') {
        event.preventDefault();
        actions.endTurn();
        return;
      }
    }

    // Menu navigation: arrows move focus between visible buttons.
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(key)) {
      const buttons = [...document.querySelectorAll('#app button:not(:disabled), #overlay button:not(:disabled)')]
        .filter((b) => b.offsetParent !== null);
      if (buttons.length === 0) return;
      event.preventDefault();
      const current = buttons.indexOf(document.activeElement);
      const forward = key === 'ArrowRight' || key === 'ArrowDown';
      const next = current < 0
        ? (forward ? 0 : buttons.length - 1)
        : (current + (forward ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next].focus();
    }
  });
}

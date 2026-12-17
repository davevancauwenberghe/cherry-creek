/** Type filter on /mods. Without JavaScript the full list simply stays visible. */
const root = document.querySelector<HTMLElement>('[data-mods]');
if (root) {
  const controls = root.querySelector<HTMLElement>('[data-mods-controls]');
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-mods-kind]')];
  const items = [...root.querySelectorAll<HTMLElement>('[data-mods-item]')];
  const count = root.querySelector('[data-mods-count]');

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const kind = chip.dataset.modsKind ?? '';
      let shown = 0;
      for (const item of items) {
        item.hidden = kind !== '' && item.dataset.kind !== kind;
        if (!item.hidden) shown++;
      }
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip));
      if (count) {
        count.textContent =
          kind === ''
            ? `${shown} extras to choose from.`
            : `${shown} of ${items.length} shown: ${chip.textContent?.trim().toLowerCase()}.`;
      }
    });
  }
  if (controls) controls.hidden = false;
}

/** Discourage casual saving of the game surface. This is not absolute protection. */
export function guard(root) {
  if (!root) return () => {};
  const menu = (event) => event.preventDefault();
  const drag = (event) => {
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea')) return;
    event.preventDefault();
  };
  const copy = (event) => {
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea')) return;
    event.preventDefault();
  };
  root.addEventListener('contextmenu', menu);
  root.addEventListener('dragstart', drag);
  root.addEventListener('copy', copy);
  root.addEventListener('cut', copy);
  return () => {
    root.removeEventListener('contextmenu', menu);
    root.removeEventListener('dragstart', drag);
    root.removeEventListener('copy', copy);
    root.removeEventListener('cut', copy);
  };
}

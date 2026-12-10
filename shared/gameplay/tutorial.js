export function createTutorials() {
  const pending = new Set();
  return {
    show(id, text, progress) {
      if (progress.tutorials[id]) return '';
      if (progress.assist === 'off') return '';
      pending.add(id);
      return text;
    },
    complete(id, progress) {
      if (!pending.has(id) && progress.tutorials[id]) return false;
      progress.tutorials[id] = true;
      pending.delete(id);
      return true;
    },
    hint(id, attempts, lines) {
      if (attempts < 3) return '';
      return lines[Math.min(lines.length - 1, attempts - 3)] || '';
    },
    reset(progress) {
      progress.tutorials = {};
      pending.clear();
    }
  };
}

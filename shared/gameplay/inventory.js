export function defineItem(spec) {
  return {
    id: spec.id,
    name: spec.name,
    text: spec.text,
    qty: 0,
    stack: spec.stack || 1,
    use: spec.use || 'keep',
    value: spec.value || 0
  };
}

export function grant(progress, item) {
  const bag = progress.items;
  const found = bag.find((entry) => entry.id === item.id);
  if (found) {
    found.qty = Math.min(item.stack, found.qty + 1);
    return found.qty;
  }
  bag.push({ id: item.id, name: item.name, text: item.text, qty: 1, stack: item.stack, use: item.use, value: item.value });
  return 1;
}

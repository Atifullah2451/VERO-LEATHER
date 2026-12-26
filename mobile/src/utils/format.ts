export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe % 1 === 0 ? safe.toFixed(0) : safe.toFixed(2)}`;
}

export function formatDate(value: unknown): string {
  if (!value) return 'Just now';
  try {
    if (
      typeof value === 'object' &&
      value !== null &&
      'toDate' in value &&
      typeof (value as { toDate: () => Date }).toDate === 'function'
    ) {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    const d = value instanceof Date ? value : new Date(String(value));
    if (Number.isNaN(d.getTime())) return 'Recent';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Recent';
  }
}

export function getColorHex(colorName: string): string {
  const map: Record<string, string> = {
    'Dark Espresso': '#2C211B',
    Espresso: '#2C211B',
    'Obsidian Black': '#1C1917',
    Black: '#1C1917',
    Cognac: '#8B4A24',
    'Saddle Brown': '#6E4228',
    Chestnut: '#7A4329',
    Walnut: '#503728',
    Oxblood: '#4D2223',
    Tan: '#A97A50',
    'Warm Sand': '#C7B299',
    Burgundy: '#5B252A',
    Olive: '#4A4936',
    'Midnight Navy': '#232B38',
    Taupe: '#8C7A6B',
  };
  return map[colorName] || '#60432F';
}

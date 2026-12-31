// The mark: a critical system in the middle, and around it the 12 months in which its work comes back.
// One month is lit, the one that is due.
export function mark({ size = 64, tile = '#1d242a', core = '#eef1f3', tick = '#aeb9c0', due = '#6fb9dc', attrs = '' } = {}) {
  const line = (i) => {
    const r = (i * 30 - 90) * Math.PI / 180; const at = (d) => `${(32 + d * Math.cos(r)).toFixed(2)} ${(32 + d * Math.sin(r)).toFixed(2)}`;
    return `M${at(17.5)}L${at(24.5)}`;
  };
  const rest = Array.from({ length: 12 }, (_, i) => i).filter((i) => i !== 1).map(line).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"${attrs}>${tile ? `<rect width="64" height="64" rx="13" fill="${tile}"/>` : ''}<rect x="23.5" y="23.5" width="17" height="17" rx="3" fill="${core}"/><g fill="none" stroke-width="3.6" stroke-linecap="round"><path stroke="${tick}" d="${rest}"/><path stroke="${due}" d="${line(1)}"/></g></svg>`;
}

function segments(path: string) {
  return path.replace(/\/(?:index|404)\.html$/, '/').split('/').filter(Boolean);
}

// Always link to directories, keeping both the production and PR prefixes.
export function toRelativePath(from: string, to: string) {
  if (!to.startsWith('/') || to.startsWith('//')) return to;
  const suffix = to.match(/[?#].*$/)?.[0] ?? '';
  const source = segments(from);
  const target = segments(to.slice(0, to.length - suffix.length));
  let common = 0;
  while (common < source.length && source[common] === target[common]) common++;
  const relative = '../'.repeat(source.length - common) + target.slice(common).join('/');
  return (relative ? relative.replace(/\/?$/, '/') : './') + suffix;
}

export function toRelativeAssetPath(from: string, asset: string) {
  return '../'.repeat(segments(from).length) + asset.replace(/^\/+/, '');
}

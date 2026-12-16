export function resolveAssetUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL || './';
  const cleanPath = trimmed.replace(/^\.?\//, '');
  if (base === './') {
    return `./${cleanPath}`;
  }
  return `${base.replace(/\/$/, '')}/${cleanPath}`;
}

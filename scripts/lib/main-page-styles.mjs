// Static HTML must carry the same eagerly required CSS as its lazy React page.
// Do not walk dynamicImports: languages and unrelated pages stay lazy.
const entries = {
  '/services/': 'src/pages/Services.tsx',
  '/catalog/': 'src/pages/Catalog.tsx',
  '/cases/': 'src/pages/Cases.tsx',
  '/about/': 'src/pages/About.tsx',
  '/contacts/': 'src/pages/Contacts.tsx',
  '/services/mobile-repair/': 'src/pages/services/MobileRepair.tsx',
  '/suppliers/': 'src/pages/Suppliers.tsx',
};

export function mainPageStyles(manifest, page, html) {
  const entry = entries[page];
  if (!entry || !manifest[entry]) return [];
  const base = html.match(/<script\b[^>]*\bsrc=["']([^"']*?)assets\//i)?.[1] || '/';
  const existing = new Set([...html.matchAll(/<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*\bhref=["']([^"']+)["']/gi)].map(match => match[1]));
  const visited = new Set(), styles = new Set();
  function visit(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const chunk = manifest[key];
    if (!chunk) throw new Error(`Missing CSS dependency in Vite manifest: ${key}`);
    for (const dependency of chunk.imports || []) visit(dependency);
    for (const file of chunk.css || []) {
      const href = base + file;
      if (!existing.has(href)) styles.add(href);
    }
  }
  visit(entry);
  return [...styles];
}

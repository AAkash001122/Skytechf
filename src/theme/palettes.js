// The colour themes an admin can choose. The matching CSS is in theme/palettes.css; ids must match the backend.
export const PALETTES = [
  { id: 'default', name: 'Default', note: 'The original SkyTech look. Visitors also get the light/dark button.', colors: ['#101B36', '#F8FAFC', '#20C7E8'] },
  { id: 'ocean', name: 'Blue + White + Orange', note: 'Deep blue header and headings, white background, orange buttons.', colors: ['#1E3A8A', '#FFFFFF', '#F97316'] },
  { id: 'gold', name: 'Black + White + Gold', note: 'Premium look: rich black background, white text, gold buttons.', colors: ['#111111', '#FFFFFF', '#D4AF37'] },
  { id: 'teal', name: 'Navy + Light Gray + Teal', note: 'Modern IT look: navy header and text, teal buttons and links.', colors: ['#0F172A', '#F1F5F9', '#14B8A6'] },
];

export const isPalette = (id) => PALETTES.some((p) => p.id === id);

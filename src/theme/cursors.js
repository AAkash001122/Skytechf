export const CURSORS = [
  { id: 'name', name: 'Signature Name', note: 'A HUD plate with the AK emblem and your name, a status line and a target lock on buttons.' },
  { id: 'default', name: 'Default', note: 'The normal mouse pointer of the computer.' },
  { id: 'ring', name: 'Neon Ring', note: 'A glowing dot with a ring that follows smoothly and grows on buttons.' },
  { id: 'glow', name: 'Spotlight Glow', note: 'A soft light in your theme colour moves with the pointer.' },
  { id: 'comet', name: 'Comet Trail', note: 'A bright tail that flows behind the pointer.' },
  { id: 'target', name: 'Tech Target', note: 'Rotating corner brackets that lock on to buttons and links.' },
];

export const isCursor = (id) => CURSORS.some((c) => c.id === id);

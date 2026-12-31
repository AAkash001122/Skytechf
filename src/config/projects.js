// Portfolio data. Images live in /public/projects.
// Leave `image`, `tech` or `liveUrl` empty and that part is simply not shown.

// These are the founder's own experience (solo, team or job work), not SkyTech company projects.
// Set `workedAs` on each one to 'solo', 'team' or 'job'; left empty it shows as "Founder's experience".
export const workedAs = { solo: 'Built solo', team: 'Built in a team', job: 'Worked on during a job' };

export const projects = [
  {
    slug: 'cinecms',
    workedAs: '',
    name: 'CineCMS',
    category: 'Music distribution platform',
    liveUrl: 'https://cinecms.in',
    image: '/projects/cinecms.webp',
    summary: 'A platform to manage music releases, royalties and payouts in one place.',
    features: [
      'Audio, video and ringtone releases with bulk upload',
      'Role-based access for users, admins and staff',
      'Wallet, payouts and revenue reports',
      'Real-time chat, support tickets and an AI assistant',
    ],
    tech: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Socket.IO'],
  },
  {
    slug: 'movement-creations',
    workedAs: '',
    name: 'Movement Creations',
    category: 'Media distribution website',
    liveUrl: 'https://movementcreations.in',
    image: '/projects/movement-creations.webp',
    summary: 'A website for music, video and film distribution.',
    features: [
      'Distribution services for artists and labels',
      'White-label platform pages',
      'Smart links, pricing plans and a music shop',
    ],
    tech: ['React', 'Tailwind CSS', 'Node.js', 'Supabase'],
  },
  {
    slug: 'tuneraaga',
    workedAs: '',
    name: 'TuneRaaga',
    category: 'Music streaming platform',
    liveUrl: 'https://www.tuneraaga.com',
    image: '/projects/tuneraaga.webp',
    summary: 'A music streaming website to browse and play songs.',
    features: [
      'New releases, top charts, playlists and podcasts',
      'Search for songs, artists and movies',
      'Sign-in with history and liked songs',
    ],
    tech: ['React', 'Tailwind CSS', 'Node.js', 'Supabase'],
  },
  {
    slug: 'activyoddha',
    workedAs: '',
    name: 'ActivYoddha',
    category: 'Online store',
    liveUrl: 'https://activyoddha.com',
    image: '/projects/activyoddha.webp',
    summary: 'An online store for an Indian sports nutrition brand.',
    features: ['Product catalogue with prices and pack sizes', 'Shopping cart and customer login'],
    tech: ['Node.js', 'MongoDB'],
  },
  {
    slug: 'ansuya-surgicals',
    workedAs: '',
    name: 'Ansuya Surgicals',
    category: 'Company website',
    liveUrl: 'https://ansuyasurgicals.com',
    image: '/projects/ansuya-surgicals.webp',
    summary: 'A website for a maker of surgical dressings and bandages.',
    features: ['Product catalogue by category and brand', 'WhatsApp and call buttons for bulk enquiries'],
    tech: [],
  },
  {
    slug: 'prevego',
    workedAs: '',
    name: 'Prevego',
    category: 'Healthcare website',
    liveUrl: 'https://prevego.in',
    image: '/projects/prevego.webp',
    summary: 'A website for a pharma company with a medicine catalogue.',
    features: ['Product catalogue with prices', 'Product authenticity check with a QR code'],
    tech: ['Node.js', 'MongoDB'],
  },
  {
    slug: 'mannequin-care',
    workedAs: '',
    name: 'Mannequin Care',
    category: 'Online store',
    liveUrl: 'https://mannequincare.in',
    image: '/projects/mannequin-care.webp',
    summary: 'An online store for beauty and hygiene products.',
    features: ['Beauty and hygiene product categories', 'Shopping cart, wishlist and blog'],
    tech: ['Next.js', 'MongoDB'],
  },
];

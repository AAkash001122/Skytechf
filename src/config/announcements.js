// Looks for the website popup. `bits` are the little symbols that float down behind it.
export const announcementStyles = [
  { id: 'general', name: 'Announcement', icon: '📢', from: '#20C7E8', to: '#2563EB', bits: ['✦', '•'] },
  { id: 'diwali', name: 'Diwali', icon: '🪔', from: '#F59E0B', to: '#DB2777', bits: ['✨', '🪔', '✦'] },
  { id: 'holi', name: 'Holi', icon: '🎨', from: '#EC4899', to: '#22C55E', bits: ['🎨', '●', '✦'] },
  { id: 'newyear', name: 'New Year', icon: '🎉', from: '#8B5CF6', to: '#06B6D4', bits: ['🎉', '✨', '🎊'] },
  { id: 'eid', name: 'Eid', icon: '🌙', from: '#10B981', to: '#0EA5E9', bits: ['🌙', '✦', '⭐'] },
  { id: 'christmas', name: 'Christmas', icon: '🎄', from: '#16A34A', to: '#DC2626', bits: ['❄', '✦', '🎁'] },
  { id: 'national', name: 'National day', icon: '🇮🇳', from: '#F97316', to: '#16A34A', bits: ['✦', '●'] },
];
export const styleOf = (id) => announcementStyles.find((s) => s.id === id) ?? announcementStyles[0];

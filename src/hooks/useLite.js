import { useEffect, useState } from 'react';

// Phones and tablets have far less graphics memory than computers: the heavy moving backgrounds are left out there.
export const LITE_QUERY = '(max-width: 767px), (pointer: coarse)';

export default function useLite() {
  const [lite, setLite] = useState(() => window.matchMedia(LITE_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(LITE_QUERY);
    const onChange = () => setLite(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return lite;
}

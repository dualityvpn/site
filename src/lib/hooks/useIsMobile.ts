import { useEffect, useState } from 'react';

export default function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateMatch = () => setIsMobile(window.innerWidth < breakpoint);
    updateMatch();

    window.addEventListener('resize', updateMatch);
    return () => window.removeEventListener('resize', updateMatch);
  }, [breakpoint]);

  return isMobile;
}

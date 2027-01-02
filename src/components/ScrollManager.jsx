import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map();

/**
 * Makes links behave like separate pages: a new page starts at the top or at its
 * #section, and Back returns to where you were. The terminal sits over the page, so it is left alone.
 */
export default function ScrollManager() {
    const { key, pathname, hash } = useLocation();
    const type = useNavigationType();

    useLayoutEffect(() => {
        window.history.scrollRestoration = 'manual';
        const target = hash && document.getElementById(hash.slice(1));
        if (type === 'POP' && positions.has(key)) window.scrollTo(0, positions.get(key));
        else if (target) target.scrollIntoView();
        else if (pathname !== '/terminal' && type !== 'REPLACE') window.scrollTo(0, 0);

        const save = () => positions.set(key, window.scrollY);
        window.addEventListener('scroll', save, { passive: true });
        return () => window.removeEventListener('scroll', save);
    }, [key, pathname, hash, type]);

    return null;
}

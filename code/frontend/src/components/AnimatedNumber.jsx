import { useEffect, useRef, useState } from "react";

const NF = new Intl.NumberFormat("fr-FR");

/**
 * Compteur animé : 0 → valeur (easeOutCubic), respecte prefers-reduced-motion.
 * Le point de départ est mémorisé, donc un rafraîchissement repart de l'ancienne valeur.
 */
export default function AnimatedNumber({ value, duration = 900 }) {
    const target = Number(value) || 0;
    const [current, setCurrent] = useState(0);
    const fromRef = useRef(0);

    useEffect(() => {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        if (reduce) {
            const id = requestAnimationFrame(() => {
                setCurrent(target);
                fromRef.current = target;
            });
            return () => cancelAnimationFrame(id);
        }
        const start = performance.now();
        const from = fromRef.current;
        let raf;
        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setCurrent(from + (target - from) * eased);
            if (p < 1) raf = requestAnimationFrame(tick);
            else fromRef.current = target;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration]);

    return NF.format(Math.round(current));
}

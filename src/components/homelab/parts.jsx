import React from 'react';
import { cn } from '../../lib/cn';

export const Dot = ({ up }) => (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {up && <span className="absolute inset-0 rounded-full bg-emerald-500/60 motion-safe:animate-ping" />}
        <span className={cn('relative h-2 w-2 rounded-full', up ? 'bg-emerald-500' : 'bg-red-500')} />
    </span>
);

/** A small trend line. Percentages use a fixed 0–100 scale; everything else scales from 0 to its own peak. */
export const Sparkline = ({ values, max, className = 'mt-3 h-8 w-full' }) => {
    const known = values.filter((v) => v !== null);
    if (known.length < 2) return <p className={cn('flex items-end text-xs text-muted-foreground/70', className)}>Collecting history</p>;
    const top = max ?? (Math.max(...known) || 1);
    const points = values
        .map((v, i) => (v === null ? null : `${(i / (values.length - 1)) * 100},${39 - (v / top) * 38}`))
        .filter(Boolean)
        .join(' ');
    return (
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={cn('text-muted-foreground', className)} aria-hidden="true">
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
    );
};

export const Stat = ({ label, value, note, history, max }) => (
    <div>
        <p className="text-base text-foreground">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        {note && <p className="mt-1 text-xs text-muted-foreground/70">{note}</p>}
        {history && <Sparkline values={history} max={max} />}
    </div>
);

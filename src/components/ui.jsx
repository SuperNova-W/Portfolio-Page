import React from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import { cn } from '../lib/cn';

/** Glassy card that sits over the background. */
export const Card = ({ className, children, ...props }) => (
    <div
        className={cn(
            'pointer-events-auto group rounded-xl border border-white/10 bg-background text-card-foreground',
            'transition-colors duration-300 hover:border-white/25',
            className
        )}
        {...props}
    >
        {children}
    </div>
);

/** Technologies as one quiet line of text. `limit` shows the first few and a "+N" count. */
export const TechList = ({ items, className, limit }) => {
    const shown = limit ? items.slice(0, limit) : items;
    const hidden = items.length - shown.length;
    return (
        <p className={cn('text-xs leading-relaxed text-muted-foreground/80', className)}>
            {shown.join('  ·  ')}
            {hidden > 0 && `  ·  +${hidden}`}
        </p>
    );
};

/** "View details →" footer for cards that open a detail panel. */
export const ViewMore = ({ label = 'View details' }) => (
    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
        {label}
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
            →
        </span>
    </span>
);

/** Pill-shaped outbound link with the template's arrow nudge. */
export const PillLink = ({ href, children, variant = 'solid' }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
            'group/link inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
            variant === 'solid'
                ? 'bg-primary text-primary-foreground hover:bg-primary/80'
                : 'border border-white/15 text-foreground hover:bg-white/10'
        )}
    >
        {children}
        <FiArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
    </a>
);

/** Date range, brighter while it runs to "Present". */
export const DateTag = ({ children }) => (
    <span className={cn('shrink-0 text-xs', /Present/.test(children) ? 'text-foreground' : 'text-muted-foreground')}>
        {children}
    </span>
);

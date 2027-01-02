import React from 'react';

export const Ball = ({ up }) => <span className={up ? 'ball' : 'ball down'} aria-hidden="true" />;

/** A small trend line. Percentages use a fixed 0–100 scale; everything else scales from 0 to its own peak. */
export const Sparkline = ({ values, max, width = 120 }) => {
    const known = values.filter((v) => v !== null);
    if (known.length < 2) return <small>Collecting history</small>;
    const top = max ?? (Math.max(...known) || 1);
    const points = values
        .map((v, i) => (v === null ? null : `${(i / (values.length - 1)) * 100},${39 - (v / top) * 38}`))
        .filter(Boolean)
        .join(' ');
    return (
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" width={width} height="22" aria-hidden="true">
            <polyline points={points} fill="none" style={{ stroke: 'var(--c1)' }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
    );
};

/** Readings as a plain table. `rows` is [{ label, value, note, history, max }]; falsy rows are skipped. */
export const StatTable = ({ title, rows }) => {
    const shown = rows.filter(Boolean);
    const trends = shown.some((row) => row.history);
    return (
        <table className="sheet stats">
            {title && <caption>{title}</caption>}
            <tbody>
                {shown.map(({ label, value, note, history, max }) => (
                    <tr key={label}>
                        <th scope="row">{label}</th>
                        <td className="num">{value}</td>
                        <td>{note || ' '}</td>
                        {trends && <td className="wide" width="130">{history && <Sparkline values={history} max={max} />}</td>}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

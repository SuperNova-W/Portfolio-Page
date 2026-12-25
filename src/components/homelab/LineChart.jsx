import React, { useEffect, useId, useRef, useState } from 'react';
import { has, latest, show } from '../../lib/homelab';

// Checked for color blindness and contrast against the page background.
const COLORS = ['#3987e5', '#199e70', '#c98500'];
const HEIGHT = 168;
const PAD = { top: 10, bottom: 24, left: 60 };
const INTERVALS = 4;

const digits = (value) => Number(value.toPrecision(3)).toExponential().split('e')[0];

/** Every chart gets the same number of gridlines, on steps whose labels are exact once formatted. */
const axisTicks = (max, format) => {
    const rough = max / INTERVALS;
    const size = 10 ** Math.floor(Math.log10(rough));
    const steps = [1, 10, 100].flatMap((scale) => [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8].map((n) => n * size * scale)).filter((step) => step >= rough * (1 - 1e-9));
    const ticksOf = (step) => Array.from({ length: INTERVALS + 1 }, (_, i) => i * step);
    const isExact = (tick) => !tick || digits(Number(format(tick).replace(/[^\d.]/g, ''))) === digits(tick);
    return ticksOf(steps.find((step) => ticksOf(step).every(isExact)) ?? steps[0]);
};

const useWidth = () => {
    const ref = useRef(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);
    return [ref, width];
};

/** Splits a series at gaps so missing readings are never drawn as a line. */
const segments = (values) => {
    const runs = [];
    values.forEach((value, i) => {
        if (!has(value)) return;
        if (i && has(values[i - 1])) runs.at(-1).push(i);
        else runs.push([i]);
    });
    return runs;
};

const Table = ({ title, series, times, format, formatTime }) => (
    <div className="mt-2 overflow-auto" style={{ height: HEIGHT }} tabIndex={0} role="region" aria-label={`${title}, table`}>
        <table className="w-full text-left text-xs tabular-nums">
            <thead className="sticky top-0 bg-background text-muted-foreground">
                <tr>
                    <th className="py-1 pr-3 font-medium">Time</th>
                    {series.map((s) => (
                        <th key={s.label} className="py-1 pr-3 font-medium">{s.label}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {times
                    .map((time, i) => [time, i])
                    .filter(([, i]) => series.some((s) => has(s.values[i])))
                    .reverse()
                    .map(([time, i]) => (
                        <tr key={time} className="border-t border-white/5">
                            <td className="py-1 pr-3 text-muted-foreground">{formatTime(time)}</td>
                            {series.map((s) => (
                                <td key={s.label} className="py-1 pr-3">{show(s.values[i], format)}</td>
                            ))}
                        </tr>
                    ))}
            </tbody>
        </table>
    </div>
);

/**
 * Lines over time, all in one unit. `series` is [{ label, values }], up to three.
 * `floor` is the smallest top the axis may have, so near-zero noise stays flat.
 * The note sits below the plot, so charts side by side always line up.
 */
const LineChart = ({ title, note, series, start, step, format, floor = 1, asTable, empty = 'No readings in this period' }) => {
    const [ref, width] = useWidth();
    const [active, setActive] = useState(null);
    const noteId = useId();
    const shown = series.filter((s) => s.values?.some(has));
    const count = shown[0]?.values.length ?? 0;
    const times = Array.from({ length: count }, (_, i) => (start + i * step) * 1000);
    const days = count * step > 2 * 86400;
    const formatTime = (time) =>
        new Date(time).toLocaleString(undefined, { ...(days && { month: 'short', day: 'numeric' }), hour: 'numeric', minute: '2-digit' });
    const formatTick = (time) =>
        new Date(time).toLocaleString(undefined, days ? { month: 'short', day: 'numeric' } : { hour: 'numeric', minute: '2-digit' });

    const ticks = axisTicks(Math.max(floor, ...shown.flatMap((s) => s.values.filter(has))), format);
    const top = ticks.at(-1);
    const right = width;
    const bottom = HEIGHT - PAD.bottom;
    const x = (i) => PAD.left + (i / (count - 1)) * (right - PAD.left);
    const y = (value) => bottom - (value / top) * (bottom - PAD.top);
    const line = (values, run) => run.map((i, n) => `${n ? 'L' : 'M'}${x(i).toFixed(1)},${y(values[i]).toFixed(1)}`).join('');

    const point = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const position = (event.clientX - box.left - PAD.left) / (right - PAD.left);
        setActive(Math.max(0, Math.min(count - 1, Math.round(position * (count - 1)))));
    };
    const onKeyDown = (event) => {
        const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (event.key === 'Escape') setActive(null);
        if (!move) return;
        event.preventDefault();
        setActive((i) => Math.max(0, Math.min(count - 1, (i ?? count - 1) + move)));
    };
    const labels = width < 420 ? 3 : 4;

    return (
        <figure ref={ref} className="min-w-0">
            <figcaption>
                <h3 className="font-sans text-sm text-foreground/90">{title}</h3>
                <p className="mt-2 flex min-h-4 flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {shown.map((s, n) => (
                        <span key={s.label} className="flex items-center gap-1.5">
                            <span className="h-0.5 w-3 rounded-full" style={{ background: COLORS[n] }} aria-hidden="true" />
                            {s.label} <span className="text-foreground">{show(latest(s.values), format)}</span>
                        </span>
                    ))}
                </p>
            </figcaption>
            {shown.length === 0 && (
                <p className="mt-2 flex items-center justify-center border-y border-white/5 px-6 text-center text-xs text-muted-foreground/70" style={{ height: HEIGHT }}>
                    {empty}
                </p>
            )}
            {shown.length > 0 && asTable && <Table {...{ title, series: shown, times, format, formatTime }} />}
            {shown.length > 0 && !asTable && (
                <div className="relative mt-2" style={{ height: HEIGHT }}>
                    {width > 0 && (
                        <svg
                            width={width}
                            height={HEIGHT}
                            className="block touch-pan-y overflow-visible rounded focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/40"
                            role="img"
                            aria-label={`${title}: ${shown.map((s) => `${s.label} ${show(latest(s.values), format)}`).join(', ')}. Use the arrow keys to read values.`}
                            aria-describedby={note ? noteId : undefined}
                            tabIndex={0}
                            onPointerMove={point}
                            onPointerDown={point}
                            onPointerLeave={() => setActive(null)}
                            onBlur={() => setActive(null)}
                            onKeyDown={onKeyDown}
                        >
                            {ticks.map((tick) => (
                                <g key={tick}>
                                    <line x1={PAD.left} x2={right} y1={y(tick)} y2={y(tick)} stroke="currentColor" className={tick ? 'text-white/5' : 'text-white/15'} />
                                    <text x={0} y={y(tick)} dy="0.32em" className="fill-muted-foreground text-[11px] tabular-nums">
                                        {format(tick)}
                                    </text>
                                </g>
                            ))}
                            {Array.from({ length: labels }, (_, n) => {
                                const i = Math.round((n / (labels - 1)) * (count - 1));
                                return (
                                    <text key={n} x={x(i)} y={HEIGHT - 6} textAnchor={['start', ...Array(labels - 2).fill('middle'), 'end'][n]} className="fill-muted-foreground text-[11px]">
                                        {formatTick(times[i])}
                                    </text>
                                );
                            })}
                            {has(active) && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={bottom} stroke="currentColor" className="text-white/30" />}
                            {shown.map((s, n) =>
                                segments(s.values).map((run) => (
                                    <g key={`${s.label}-${run[0]}`}>
                                        {shown.length === 1 && run.length > 1 && (
                                            <path d={`${line(s.values, run)}L${x(run.at(-1))},${bottom}L${x(run[0])},${bottom}Z`} fill={COLORS[n]} opacity="0.1" />
                                        )}
                                        {run.length > 1 ? (
                                            <path d={line(s.values, run)} fill="none" stroke={COLORS[n]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        ) : (
                                            <circle cx={x(run[0])} cy={y(s.values[run[0]])} r="2.5" fill={COLORS[n]} />
                                        )}
                                    </g>
                                ))
                            )}
                            {has(active) &&
                                shown.map((s, n) =>
                                    has(s.values[active]) ? (
                                        <circle key={s.label} cx={x(active)} cy={y(s.values[active])} r="4" fill={COLORS[n]} strokeWidth="2" className="stroke-background" />
                                    ) : null
                                )}
                        </svg>
                    )}
                    {has(active) && (
                        <div
                            className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border border-white/10 bg-[#0b1220] px-3 py-2 text-xs shadow-lg"
                            style={x(active) > width / 2 ? { right: width - x(active) + 12 } : { left: x(active) + 12 }}
                        >
                            <p className="mb-1 text-muted-foreground">{formatTime(times[active])}</p>
                            {shown.map((s, n) => (
                                <p key={s.label} className="flex items-center gap-2">
                                    <span className="h-0.5 w-3 rounded-full" style={{ background: COLORS[n] }} aria-hidden="true" />
                                    <span className="text-foreground">{show(s.values[active], format)}</span>
                                    <span className="text-muted-foreground">{s.label}</span>
                                </p>
                            ))}
                        </div>
                    )}
                </div>
            )}
            {note && <p id={noteId} className="mt-2 text-xs text-muted-foreground/70">{note}</p>}
        </figure>
    );
};

export default LineChart;

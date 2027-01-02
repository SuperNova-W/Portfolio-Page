import React, { useEffect, useId, useRef, useState } from 'react';
import { has, latest, show } from '../../lib/homelab';

// Checked for color blindness and contrast against the plot background of each theme.
const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)'];
const HEIGHT = 168;
const PAD = { top: 10, bottom: 24, left: 62, right: 10 };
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
    <div style={{ height: HEIGHT, overflow: 'auto' }} tabIndex={0} role="region" aria-label={`${title}, table`}>
        <table className="sheet num">
            <thead>
                <tr>
                    <th>Time</th>
                    {series.map((s) => <th key={s.label}>{s.label}</th>)}
                </tr>
            </thead>
            <tbody>
                {times
                    .map((time, i) => [time, i])
                    .filter(([, i]) => series.some((s) => has(s.values[i])))
                    .reverse()
                    .map(([time, i]) => (
                        <tr key={time}>
                            <td>{formatTime(time)}</td>
                            {series.map((s) => <td key={s.label}>{show(s.values[i], format)}</td>)}
                        </tr>
                    ))}
            </tbody>
        </table>
    </div>
);

const Key = ({ n }) => <span style={{ display: 'inline-block', width: 12, height: 3, marginRight: 5, verticalAlign: 'middle', background: COLORS[n] }} aria-hidden="true" />;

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
    const right = width - PAD.right;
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
        <figure className="chart">
            <figcaption>
                <b>{title}</b><br />
                {shown.length === 0 && '\u00a0'}
                {shown.map((s, n) => (
                    <React.Fragment key={s.label}>
                        <Key n={n} />{s.label} <b className="num">{show(latest(s.values), format)}</b>{' \u00a0 '}
                    </React.Fragment>
                ))}
            </figcaption>
            <div ref={ref} className="plot" style={{ height: HEIGHT }}>
                {shown.length === 0 && <p align="center" style={{ padding: '48px 16px' }}>{empty}</p>}
                {shown.length > 0 && asTable && <Table {...{ title, series: shown, times, format, formatTime }} />}
                {shown.length > 0 && !asTable && width > 0 && (
                        <svg
                            width={width}
                            height={HEIGHT}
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
                                    <line x1={PAD.left} x2={right} y1={y(tick)} y2={y(tick)} style={{ stroke: tick ? 'var(--rule)' : 'var(--axis)' }} />
                                    <text x={PAD.left - 6} y={y(tick)} dy="0.32em" textAnchor="end" className="num">
                                        {format(tick)}
                                    </text>
                                </g>
                            ))}
                            {Array.from({ length: labels }, (_, n) => {
                                const i = Math.round((n / (labels - 1)) * (count - 1));
                                return (
                                    <text key={n} x={x(i)} y={HEIGHT - 6} textAnchor={['start', ...Array(labels - 2).fill('middle'), 'end'][n]}>
                                        {formatTick(times[i])}
                                    </text>
                                );
                            })}
                            {has(active) && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={bottom} style={{ stroke: 'var(--axis)' }} />}
                            {shown.map((s, n) =>
                                segments(s.values).map((run) => (
                                    <g key={`${s.label}-${run[0]}`}>
                                        {shown.length === 1 && run.length > 1 && (
                                            <path d={`${line(s.values, run)}L${x(run.at(-1))},${bottom}L${x(run[0])},${bottom}Z`} style={{ fill: COLORS[n] }} opacity="0.12" />
                                        )}
                                        {run.length > 1 ? (
                                            <path d={line(s.values, run)} fill="none" style={{ stroke: COLORS[n] }} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        ) : (
                                            <circle cx={x(run[0])} cy={y(s.values[run[0]])} r="2.5" style={{ fill: COLORS[n] }} />
                                        )}
                                    </g>
                                ))
                            )}
                            {has(active) &&
                                shown.map((s, n) =>
                                    has(s.values[active]) ? (
                                        <circle key={s.label} cx={x(active)} cy={y(s.values[active])} r="4" style={{ fill: COLORS[n], stroke: 'var(--plot)' }} strokeWidth="2" />
                                    ) : null
                                )}
                        </svg>
                )}
                {has(active) && !asTable && shown.length > 0 && (
                    <div className="tip" style={x(active) > width / 2 ? { right: width - x(active) + 10 } : { left: x(active) + 10 }}>
                        {formatTime(times[active])}
                        {shown.map((s, n) => (
                            <div key={s.label}><Key n={n} /><b className="num">{show(s.values[active], format)}</b> {s.label}</div>
                        ))}
                    </div>
                )}
            </div>
            {note && <small id={noteId}>{note}</small>}
        </figure>
    );
};

export default LineChart;

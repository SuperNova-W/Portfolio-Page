import React, { useEffect, useState } from 'react';
import Section from './Section';
import { Reveal } from './Reveal';
import { cn } from '../lib/cn';

const STATUS_URL = import.meta.env.VITE_STATUS_URL || 'https://yash-server.tailb73983.ts.net/status';
const CACHE_KEY = 'homelab-status';
const REFRESH_MS = 60_000;

/** Guards the page against a stale cache or an error page served as JSON. */
const isStatus = (data) =>
    Boolean(data?.host) &&
    ['cpu', 'memory', 'disk'].every((key) => Array.isArray(data.host[key]?.history)) &&
    Array.isArray(data.services) &&
    data.services.every((service) => Array.isArray(service.days));

const readCache = () => {
    try {
        const data = JSON.parse(localStorage.getItem(CACHE_KEY));
        return isStatus(data) ? data : null;
    } catch {
        return null;
    }
};

/** Polls the homelab while the tab is visible; keeps the last good reading. */
const useHomelabStatus = () => {
    const [state, setState] = useState(() => ({ data: readCache(), online: null }));

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            if (document.hidden) return;
            try {
                const response = await fetch(STATUS_URL, { signal: AbortSignal.timeout(8000) });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                if (!isStatus(data)) throw new Error('Unexpected status response');
                if (cancelled) return;
                setState({ data, online: true });
                try {
                    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
                } catch {
                    /* private window: just skip the cache */
                }
            } catch {
                if (!cancelled) setState((previous) => ({ data: previous.data, online: false }));
            }
        };
        load();
        const timer = setInterval(load, REFRESH_MS);
        document.addEventListener('visibilitychange', load);
        return () => {
            cancelled = true;
            clearInterval(timer);
            document.removeEventListener('visibilitychange', load);
        };
    }, []);

    return state;
};

const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    return days ? `${days}d ${hours}h` : `${hours}h ${Math.floor((seconds % 3600) / 60)}m`;
};

/** 1.4 GB, 262 MB, 1.9 KB. Decimal units, like the disks are sold. */
const formatBytes = (bytes) => {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const power = bytes < 1 ? 0 : Math.min(Math.floor(Math.log10(bytes) / 3), units.length - 1);
    const value = bytes / 1000 ** power;
    return `${value.toFixed(value < 10 && power > 2 ? 1 : 0)} ${units[power]}`;
};
const formatCount = (value) =>
    value.toLocaleString('en-US', { notation: value >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 });

const Dot = ({ up }) => (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {up && <span className="absolute inset-0 rounded-full bg-emerald-500/60 motion-safe:animate-ping" />}
        <span className={cn('relative h-2 w-2 rounded-full', up ? 'bg-emerald-500' : 'bg-red-500')} />
    </span>
);

/** Last 24 hours. Percentages use a fixed 0–100 scale; everything else scales from 0 to its own peak. */
const Sparkline = ({ values, max }) => {
    if (values.length < 2) return <p className="mt-3 flex h-8 items-end text-xs text-muted-foreground/70">Collecting history</p>;
    const top = max ?? (Math.max(...values) || 1);
    const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${39 - (v / top) * 38}`).join(' ');
    return (
        <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            className="mt-3 h-8 w-full text-muted-foreground"
            aria-hidden="true"
        >
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
    );
};

const Stat = ({ label, value, note, history, max }) => (
    <div>
        <p className="text-base text-foreground">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        {note && <p className="mt-1 text-xs text-muted-foreground/70">{note}</p>}
        {history && <Sparkline values={history} max={max} />}
    </div>
);

const Group = ({ title, children }) => (
    <div className="border-t border-white/10 py-6 first:border-t-0 first:pt-0">
        <h3 className="mb-5 font-sans text-sm text-foreground/90">{title}</h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-4">{children}</div>
    </div>
);

const has = (value) => value !== null && value !== undefined;

/** Everything about the machine itself. Newer numbers are skipped when an older cached reading lacks them. */
const Machine = ({ host, platform = {} }) => (
    <>
        <Group title="System">
            <Stat label="CPU" value={`${host.cpu.percent}%`} note={has(host.cores) && has(host.load1) && `${host.cores} cores · load ${host.load1}`} history={host.cpu.history} max={100} />
            <Stat
                label="Memory"
                value={`${host.memory.percent}%`}
                note={has(host.memoryUsedBytes) && has(host.memoryTotalBytes) && `${formatBytes(host.memoryUsedBytes)} of ${formatBytes(host.memoryTotalBytes)}`}
                history={host.memory.history}
                max={100}
            />
            {has(host.temperature?.celsius) && (
                <Stat label="CPU temperature" value={`${host.temperature.celsius}°C`} note="0–100°C scale" history={host.temperature.history} max={100} />
            )}
            <Stat label="Uptime" value={formatUptime(host.uptimeSeconds)} note="since last reboot" />
        </Group>
        <Group title="Storage and network">
            {host.volumes?.length ? (
                host.volumes.map((v) => (
                    <Stat key={v.label} label={v.label} value={`${v.percent}%`} note={`${formatBytes(v.usedBytes)} of ${formatBytes(v.totalBytes)}`} />
                ))
            ) : (
                <Stat label="Disk" value={`${host.disk.percent}%`} history={host.disk.history} max={100} />
            )}
            {has(host.network?.receiveBps) && (
                <Stat label="Network in" value={`${formatBytes(host.network.receiveBps)}/s`} note={has(host.received24hBytes) && `${formatBytes(host.received24hBytes)} in 24h`} />
            )}
            {has(host.network?.sendBps) && (
                <Stat label="Network out" value={`${formatBytes(host.network.sendBps)}/s`} note={has(host.sent24hBytes) && `${formatBytes(host.sent24hBytes)} in 24h`} />
            )}
        </Group>
        {has(platform.containersTotal) && (
            <Group title="Containers and monitoring">
                <Stat label="Containers healthy" value={`${platform.containersUp} of ${platform.containersTotal}`} />
                {has(platform.targetsTotal) && <Stat label="Monitoring targets up" value={`${platform.targetsUp} of ${platform.targetsTotal}`} />}
                {has(platform.metricSeries) && <Stat label="Metrics tracked" value={formatCount(platform.metricSeries)} />}
                {has(platform.logLines24h) && <Stat label="Log lines, 24h" value={formatCount(platform.logLines24h)} />}
            </Group>
        )}
    </>
);

const dayColor = (percent) => {
    if (percent === null) return 'bg-white/10';
    if (percent >= 99) return 'bg-emerald-500/70';
    return percent >= 95 ? 'bg-amber-500/80' : 'bg-red-500/80';
};

const dayLabel = (daysAgo) => {
    if (daysAgo === 0) return 'Today';
    return daysAgo === 1 ? 'Yesterday' : `${daysAgo} days ago`;
};

const Service = ({ service, online }) => {
    const { name, up, latencyMs, uptimePercent, days, check } = service;
    // Current state is only known while the server answers; history is shown either way.
    const details = [
        online && (up ? 'Operational' : 'Down'),
        online && up && latencyMs != null && `${latencyMs} ms local health check`,
        uptimePercent == null ? 'No uptime data yet' : `${uptimePercent}% uptime`,
    ].filter(Boolean);
    const recorded = days.filter((percent) => percent !== null);
    const summary = recorded.length
        ? `${recorded.length} days recorded, ${recorded.filter((percent) => percent < 99).length} below 99%`
        : 'no data yet';

    const numbers = [
        has(service.containersTotal) && ['Containers', `${service.containersUp} of ${service.containersTotal}`],
        has(service.cpuPercent) && ['Share of CPU', `${service.cpuPercent}%`],
        has(service.memoryBytes) && ['Memory', formatBytes(service.memoryBytes)],
        service.restarts24h > 0 && ['Restarts, 24h', formatCount(service.restarts24h)],
        ...(service.stats ?? []).map((s) => [s.label, s.unit === 'bytes' ? formatBytes(s.value) : formatCount(s.value)]),
    ].filter(Boolean);

    return (
        <li className="py-6">
            <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
                <h3 className="flex items-center gap-3 font-display text-sm font-bold tracking-tight md:text-base">
                    {online && <Dot up={up} />}
                    <span>
                        {name}
                        {check && <span className="ml-2 font-sans text-xs font-medium text-muted-foreground">{check}</span>}
                    </span>
                </h3>
                <p className="text-xs text-muted-foreground">{details.join(' · ')}</p>
            </div>
            <div className="mt-4 flex h-6 gap-px" role="img" aria-label={`Daily uptime for ${name}, last ${days.length} days: ${summary}`}>
                {days.map((percent, index) => (
                    <span
                        key={index}
                        className={cn('flex-1 rounded-[1px]', dayColor(percent))}
                        title={`${dayLabel(days.length - 1 - index)}: ${percent === null ? 'no data' : `${percent}%`}`}
                    />
                ))}
            </div>
            <p className="mt-2 flex justify-between text-xs text-muted-foreground/70">
                <span>Last {days.length} days</span>
                <span>Today</span>
            </p>
            {numbers.length > 0 && (
                <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                    {numbers.map(([label, value]) => (
                        <div key={label} className="flex flex-col-reverse">
                            <dt className="text-xs text-muted-foreground">{label}</dt>
                            <dd className="text-sm text-foreground">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </li>
    );
};

const formatSeen = (seconds) =>
    new Date(seconds * 1000).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const HomelabSection = () => {
    const { data, online } = useHomelabStatus();

    let headline = 'Connecting to my homelab…';
    if (online) headline = 'Live from the server under my desk';
    else if (online === false) {
        headline = data ? `Homelab offline · last seen ${formatSeen(data.updatedAt)}` : 'Homelab offline right now';
    }

    return (
        <Section id="homelab" title="Homelab" keyboard="aside">
            <Reveal className="mx-auto w-full max-w-4xl px-6 md:px-8">
                <p className="flex items-center gap-3 text-sm text-foreground/80" aria-live="polite">
                    {online !== null && <Dot up={online} />}
                    {headline}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground/80">
                    Ubuntu · Docker Compose · Prometheus · Grafana · Loki · Tailscale Funnel
                </p>
                {data && (
                    <div className={cn('mt-8 transition-opacity duration-500', !online && 'opacity-60')}>
                        <Machine host={data.host} platform={data.platform} />
                        <ul className="divide-y divide-white/10 border-t border-white/10">
                            {data.services.map((service) => (
                                <Service key={service.name} service={service} online={online} />
                            ))}
                        </ul>
                    </div>
                )}
            </Reveal>
        </Section>
    );
};

export default HomelabSection;

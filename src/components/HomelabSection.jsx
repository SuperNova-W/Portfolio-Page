import React, { useEffect, useState } from 'react';
import Section from './Section';
import { Reveal } from './Reveal';
import { cn } from '../lib/cn';

const STATUS_URL = import.meta.env.VITE_STATUS_URL || 'https://yash-server.tailb73983.ts.net/status';
const CACHE_KEY = 'homelab-status';
const REFRESH_MS = 60_000;

// What each check covers, where the service name alone would overstate it.
const CHECK_SCOPE = { Arrakis: 'web UI only' };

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

const Dot = ({ up }) => (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {up && <span className="absolute inset-0 rounded-full bg-emerald-500/60 motion-safe:animate-ping" />}
        <span className={cn('relative h-2 w-2 rounded-full', up ? 'bg-emerald-500' : 'bg-red-500')} />
    </span>
);

/** 0–100% line over the last 24 hours. */
const Sparkline = ({ values }) => {
    if (values.length < 2) return <p className="mt-3 flex h-8 items-end text-xs text-muted-foreground/70">Collecting history</p>;
    const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${39 - (v / 100) * 38}`).join(' ');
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

const Stat = ({ label, value, history }) => (
    <div>
        <p className="text-base text-foreground">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        {history && <Sparkline values={history} />}
    </div>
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
    const { name, up, latencyMs, uptimePercent, days } = service;
    const scope = CHECK_SCOPE[name];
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

    return (
        <li className="py-6">
            <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
                <h3 className="flex items-center gap-3 font-display text-sm font-bold tracking-tight md:text-base">
                    {online && <Dot up={up} />}
                    <span>
                        {name}
                        {scope && <span className="ml-2 font-sans text-xs font-medium text-muted-foreground">{scope}</span>}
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
                    Ubuntu · Docker Compose · Prometheus · Blackbox Exporter · Tailscale Funnel
                </p>
                {data && (
                    <div className={cn('mt-8 transition-opacity duration-500', !online && 'opacity-60')}>
                        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                            <Stat label="Server uptime" value={formatUptime(data.host.uptimeSeconds)} />
                            <Stat label="CPU · 24h" value={`${data.host.cpu.percent}%`} history={data.host.cpu.history} />
                            <Stat label="Memory · 24h" value={`${data.host.memory.percent}%`} history={data.host.memory.history} />
                            <Stat label="Disk · 24h" value={`${data.host.disk.percent}%`} history={data.host.disk.history} />
                        </div>
                        <ul className="mt-8 divide-y divide-white/10 border-t border-white/10">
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

import React, { useEffect, useState } from 'react';
import Section from './Section';
import { Reveal } from './Reveal';
import { Card } from './ui';
import { cn } from '../lib/cn';

const STATUS_URL = import.meta.env.VITE_STATUS_URL || 'https://yash-server.tailb73983.ts.net/status';
const CACHE_KEY = 'homelab-status';
const REFRESH_MS = 60_000;

const readCache = () => {
    try {
        return JSON.parse(localStorage.getItem(CACHE_KEY));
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
    if (values.length < 2) return <div className="mt-4 h-10" />;
    const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${39 - (v / 100) * 38}`).join(' ');
    return (
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="mt-4 h-10 w-full" aria-hidden="true">
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
    );
};

const Stat = ({ label, value, history }) => (
    <Card className="p-5 ring-1 ring-white/5">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-2xl font-bold">{value}</p>
        {history && <Sparkline values={history} />}
    </Card>
);

const dayColor = (percent) => {
    if (percent === null) return 'bg-white/10';
    if (percent >= 99) return 'bg-emerald-500';
    return percent >= 95 ? 'bg-amber-500' : 'bg-red-500';
};

const Service = ({ service, online }) => (
    <Card className="p-5 ring-1 ring-white/5">
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-3 font-display text-lg font-bold">
                {online && <Dot up={service.up} />}
                {service.name}
            </h3>
            <p className="text-xs text-muted-foreground">
                {online && (service.up ? `Operational · ${service.latencyMs} ms local check` : 'Down')}
                {service.uptimePercent !== null && ` · ${service.uptimePercent}% uptime`}
            </p>
        </div>
        <div className="mt-4 flex h-8 gap-px" role="img" aria-label={`Daily uptime for ${service.name}, last 90 days`}>
            {service.days.map((percent, index) => (
                <span
                    key={index}
                    className={cn('flex-1 rounded-sm', dayColor(percent))}
                    title={`${service.days.length - 1 - index} days ago: ${percent === null ? 'no data' : `${percent}%`}`}
                />
            ))}
        </div>
        <p className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>90 days ago</span>
            <span>Today</span>
        </p>
    </Card>
);

const HomelabSection = () => {
    const { data, online } = useHomelabStatus();

    let headline = 'Connecting to my homelab…';
    if (online) headline = 'Live from the server under my desk';
    else if (online === false) {
        headline = data
            ? `Homelab offline · last seen ${new Date(data.updatedAt * 1000).toLocaleString()}`
            : 'Homelab offline right now';
    }

    return (
        <Section id="homelab" title="Homelab" keyboard="projects">
            <Reveal className="mx-auto w-full max-w-5xl px-4">
                <p className="flex items-center justify-center gap-3 text-center text-sm text-muted-foreground" aria-live="polite">
                    {online !== null && <Dot up={online} />}
                    {headline}
                </p>
                <p className="mt-2 text-center text-xs text-muted-foreground">
                    Ubuntu · Docker Compose · Prometheus · Blackbox Exporter · Tailscale Funnel
                </p>
                {data && (
                    <div className={cn('mt-8 space-y-4', !online && 'opacity-60')}>
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            <Stat label="Server uptime" value={formatUptime(data.host.uptimeSeconds)} />
                            <Stat label="CPU · 24h" value={`${data.host.cpu.percent}%`} history={data.host.cpu.history} />
                            <Stat label="Memory · 24h" value={`${data.host.memory.percent}%`} history={data.host.memory.history} />
                            <Stat label="Disk · 24h" value={`${data.host.disk.percent}%`} history={data.host.disk.history} />
                        </div>
                        {data.services.map((service) => (
                            <Service key={service.name} service={service} online={online} />
                        ))}
                    </div>
                )}
            </Reveal>
        </Section>
    );
};

export default HomelabSection;

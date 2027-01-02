import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ball, StatTable } from './parts';
import { STATUS_URL, formatBytes, formatCount, formatUptime, has } from '../../lib/homelab';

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

/** Everything about the machine itself. Newer numbers are skipped when an older cached reading lacks them. */
const Machine = ({ host, platform = {} }) => (
    <>
        <StatTable title="System" rows={[
            { label: 'CPU', value: `${host.cpu.percent}%`, note: has(host.cores) && has(host.load1) && `${host.cores} cores, load ${host.load1}`, history: host.cpu.history, max: 100 },
            {
                label: 'Memory',
                value: `${host.memory.percent}%`,
                note: has(host.memoryUsedBytes) && has(host.memoryTotalBytes) && `${formatBytes(host.memoryUsedBytes)} of ${formatBytes(host.memoryTotalBytes)}`,
                history: host.memory.history,
                max: 100,
            },
            has(host.temperature?.celsius) && { label: 'CPU temperature', value: `${host.temperature.celsius}°C`, note: '0–100°C scale', history: host.temperature.history, max: 100 },
            { label: 'Uptime', value: formatUptime(host.uptimeSeconds), note: 'since last reboot' },
        ]} />
        <StatTable title="Storage and network" rows={[
            ...(host.volumes?.length
                ? host.volumes.map((v) => ({ label: v.label, value: `${v.percent}%`, note: `${formatBytes(v.usedBytes)} of ${formatBytes(v.totalBytes)}` }))
                : [{ label: 'Disk', value: `${host.disk.percent}%`, history: host.disk.history, max: 100 }]),
            has(host.network?.receiveBps) && { label: 'Network in', value: `${formatBytes(host.network.receiveBps)}/s`, note: has(host.received24hBytes) && `${formatBytes(host.received24hBytes)} in 24h` },
            has(host.network?.sendBps) && { label: 'Network out', value: `${formatBytes(host.network.sendBps)}/s`, note: has(host.sent24hBytes) && `${formatBytes(host.sent24hBytes)} in 24h` },
        ]} />
        {has(platform.containersTotal) && (
            <>
                        <StatTable title="Containers and monitoring" rows={[
                    { label: 'Containers healthy', value: `${platform.containersUp} of ${platform.containersTotal}` },
                    has(platform.targetsTotal) && { label: 'Monitoring targets up', value: `${platform.targetsUp} of ${platform.targetsTotal}` },
                    has(platform.metricSeries) && { label: 'Metrics tracked', value: formatCount(platform.metricSeries) },
                    has(platform.logLines24h) && { label: 'Log lines', value: formatCount(platform.logLines24h), note: 'in 24h' },
                ]} />
            </>
        )}
    </>
);

const dayColor = (percent) => {
    if (percent === null) return 'var(--none)';
    if (percent >= 99) return '#008000';
    return percent >= 95 ? '#ffcc00' : '#cc0000';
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
        <>
            <h3>
                {online && <Ball up={up} />}
                <Link to={`/homelab/projects/${encodeURIComponent(name)}`}>{name}</Link>
                {check && <small> ({check})</small>}
            </h3>
            <p>{details.join(', ')}</p>
            <table width="100%" cellPadding="0" cellSpacing="1" className="days" role="img" aria-label={`Daily uptime for ${name}, last ${days.length} days: ${summary}`}>
                <tbody>
                    <tr>
                        {days.map((percent, index) => (
                            <td
                                key={index}
                                height="18"
                                style={{ background: dayColor(percent) }}
                                title={`${dayLabel(days.length - 1 - index)}: ${percent === null ? 'no data' : `${percent}%`}`}
                            />
                        ))}
                    </tr>
                </tbody>
            </table>
            <small>Uptime per day, last {days.length} days. Today is on the right.</small>
            {numbers.length > 0 && (
                <ul>
                    {numbers.map(([label, value]) => <li key={label}>{label}: <b>{value}</b></li>)}
                </ul>
            )}
        </>
    );
};

const formatSeen = (seconds) =>
    new Date(seconds * 1000).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** The Homelab section of the home page: live numbers for the server and each project on it. */
const HomelabStatus = () => {
    const { data, online } = useHomelabStatus();

    let headline = 'Connecting to my homelab…';
    if (online) headline = 'Live from the server under my desk';
    else if (online === false) {
        headline = data ? `Homelab offline, last seen ${formatSeen(data.updatedAt)}` : 'Homelab offline right now';
    }

    return (
        <>
            <p aria-live="polite">
                {online !== null && <Ball up={online} />}
                <b>{headline}</b>
            </p>
            <p>Ubuntu, Docker Compose, Prometheus, Grafana, Loki, Tailscale Funnel</p>
            {data && (
                <>
                    <ul>
                        <li><Link to="/homelab">Inside the computer</Link></li>
                        <li><Link to="/homelab/containers">Every container</Link></li>
                    </ul>
                    <Machine host={data.host} platform={data.platform} />
                    {data.services.map((service) => <Service key={service.name} service={service} online={online} />)}
                </>
            )}
        </>
    );
};

export default HomelabStatus;

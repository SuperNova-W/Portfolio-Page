import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import LineChart from '../components/homelab/LineChart';
import { Dot, Sparkline, Stat } from '../components/homelab/parts';
import { cn } from '../lib/cn';
import {
    DETAILS_URL,
    formatBytes,
    formatCount,
    formatDegrees,
    formatPercent,
    formatRate,
    formatUptime,
    formatWhole,
    has,
    latest,
    show,
    total,
} from '../lib/homelab';

const RANGES = [
    { id: '1h', label: '1 hour', average: '2-minute' },
    { id: '24h', label: '24 hours', average: '30-minute' },
    { id: '7d', label: '7 days', average: '3-hour' },
];
const REFRESH_MS = 60_000;

const isDetails = (data) => Boolean(data?.computer?.series) && Array.isArray(data.computer.cores) && Array.isArray(data.containers);

/** Polls while the tab is visible. The previous readings stay up while a new range loads. */
const useDetails = (range) => {
    const [state, setState] = useState({ data: null, online: null });
    useEffect(() => {
        const controller = new AbortController();
        const load = async () => {
            if (document.hidden) return;
            try {
                const response = await fetch(`${DETAILS_URL}?range=${range}`, {
                    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                if (!isDetails(data)) throw new Error('Unexpected response');
                if (!controller.signal.aborted) setState({ data, online: true });
            } catch {
                if (!controller.signal.aborted) setState((previous) => ({ ...previous, online: false }));
            }
        };
        load();
        const timer = setInterval(load, REFRESH_MS);
        document.addEventListener('visibilitychange', load);
        return () => {
            controller.abort();
            clearInterval(timer);
            document.removeEventListener('visibilitychange', load);
        };
    }, [range]);
    return state;
};

const Charts = ({ title, children }) => (
    <section className="border-t border-white/10 py-8">
        {title && <h2 className="mb-6 font-display text-sm font-bold tracking-tight md:text-base">{title}</h2>}
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">{children}</div>
    </section>
);

const Stats = ({ children }) => <div className="grid grid-cols-2 gap-x-6 gap-y-7 pb-8 md:grid-cols-4 md:gap-x-10">{children}</div>;

const PRESSURE_NOTE = 'Share of time something had to wait for it. Lower is better.';

const ComputerScreen = ({ computer, chart }) => {
    const s = computer.series;
    const cpu = ['cpuUser', 'cpuSystem'].map((key) => latest(s[key]));
    const memory = latest(s.memoryUsed);
    return (
        <>
            <Stats>
                <Stat label="CPU" value={show(cpu.every(has) ? cpu[0] + cpu[1] : null, formatPercent)} note={`${computer.cores.length} cores`} />
                <Stat label="Memory" value={show(memory, formatBytes)} note={has(computer.memoryTotal) && `of ${formatBytes(computer.memoryTotal)}`} />
                <Stat label="CPU temperature" value={show(latest(s.cpuTemperature), formatDegrees)} note="hottest sensor" />
                <Stat
                    label="Uptime"
                    value={show(computer.uptimeSeconds, formatUptime)}
                    note={has(computer.batteryPercent) && `${computer.onMainsPower ? 'on mains power' : 'on battery'} · ${computer.batteryPercent}% charged`}
                />
            </Stats>
            <Charts title="Processor">
                <LineChart {...chart} title="CPU by type of work" format={formatPercent} floor={10} series={[
                    { label: 'Programs', values: s.cpuUser },
                    { label: 'System', values: s.cpuSystem },
                    { label: 'Disk wait', values: s.cpuWaiting },
                ]} />
                <LineChart {...chart} title="Load average" note={`Tasks running or waiting. ${computer.cores.length} means every core is busy.`} format={formatCount} series={[
                    { label: '1 min', values: s.load1 },
                    { label: '5 min', values: s.load5 },
                    { label: '15 min', values: s.load15 },
                ]} />
                {computer.cores.map((values, i) => (
                    <LineChart key={i} {...chart} title={`Core ${i + 1}`} format={formatPercent} floor={100} series={[{ label: 'Busy', values }]} />
                ))}
                <LineChart {...chart} title="Temperature" note="Highest reading in each period." format={formatDegrees} floor={90} series={[
                    { label: 'CPU', values: s.cpuTemperature },
                    { label: 'System SSD', values: s.ssdTemperature },
                ]} />
                <LineChart {...chart} title="Context switches per second" note="How often a core moved from one task to another." format={formatWhole} series={[{ label: 'Switches', values: s.contextSwitches }]} />
            </Charts>
            <Charts title="Memory">
                <LineChart {...chart} title="Memory in use" format={formatBytes} floor={computer.memoryTotal ?? 1} series={[
                    { label: 'Used', values: s.memoryUsed },
                    { label: 'File cache', values: s.memoryCache },
                ]} />
                <LineChart {...chart} title="Swap" note={has(computer.swapTotal) && `Memory moved to disk, out of ${formatBytes(computer.swapTotal)}.`} format={formatBytes} floor={1e8} series={[{ label: 'Used', values: s.swapUsed }]} />
            </Charts>
            <Charts title="Disks">
                {computer.volumes.map((v) => (
                    <div key={v.label}>
                        <p className="flex justify-between text-sm">
                            <span className="text-foreground/90">{v.label}</span>
                            <span className="text-xs text-muted-foreground">{`${formatBytes(v.usedBytes)} of ${formatBytes(v.totalBytes)} · ${v.percent}%`}</span>
                        </p>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#3987e5]/20" aria-hidden="true">
                            <div className="h-full rounded-full bg-[#3987e5]" style={{ width: `${v.percent}%` }} />
                        </div>
                    </div>
                ))}
                <LineChart {...chart} title="Disk traffic" format={formatRate} floor={1000} series={[
                    { label: 'Read', values: s.diskRead },
                    { label: 'Written', values: s.diskWrite },
                ]} />
                <LineChart {...chart} title="Time busy" format={formatPercent} floor={10} series={[
                    { label: 'System disk', values: s.systemDiskBusy },
                    { label: 'Data disk', values: s.dataDiskBusy },
                ]} />
            </Charts>
            <Charts title="Network">
                <LineChart {...chart} title="Network traffic" format={formatRate} floor={1000} series={[
                    { label: 'In', values: s.networkIn },
                    { label: 'Out', values: s.networkOut },
                ]} />
                <LineChart {...chart} title="Open connections" format={formatWhole} floor={10} series={[{ label: 'TCP', values: s.connections }]} />
            </Charts>
            <Charts title="Whole system">
                <LineChart {...chart} title="Waiting for resources" note={PRESSURE_NOTE} format={formatPercent} floor={5} series={[
                    { label: 'CPU', values: s.cpuPressure },
                    { label: 'Memory', values: s.memoryPressure },
                    { label: 'Disk', values: s.diskPressure },
                ]} />
                <LineChart {...chart} title="Open files" format={formatWhole} floor={100} series={[{ label: 'Files', values: s.openFiles }]} />
            </Charts>
        </>
    );
};

const uptimeOf = (container, updatedAt) => (container.up && has(container.startedAt) ? Math.max(0, updatedAt - container.startedAt) : null);

const COLUMNS = [
    { id: 'name', label: 'Container', read: (c) => c.name },
    { id: 'cpu', label: 'CPU', read: (c) => latest(c.series.cpu), format: formatPercent, trend: 'cpu' },
    { id: 'memory', label: 'Memory', read: (c) => latest(c.series.memory), format: formatBytes, trend: 'memory' },
    { id: 'in', label: 'Net in', read: (c) => latest(c.series.networkIn), format: formatRate, wide: true },
    { id: 'out', label: 'Net out', read: (c) => latest(c.series.networkOut), format: formatRate, wide: true },
    { id: 'disk', label: 'Disk writes', read: (c) => latest(c.series.diskWrite), format: formatRate, wide: true },
    { id: 'processes', label: 'Tasks', read: (c) => latest(c.series.processes), format: formatWhole, wide: true },
    { id: 'uptime', label: 'Up for', read: uptimeOf, format: formatUptime, wide: true },
];

const pathOf = (container) => `/homelab/containers/${encodeURIComponent(container.project)}/${encodeURIComponent(container.name)}`;
const sumOf = (containers, key) => containers.reduce((total, c) => total + (latest(c.series[key]) ?? 0), 0);

const Totals = ({ containers }) => (
    <Stats>
        <Stat label="Containers healthy" value={`${containers.filter((c) => c.up).length} of ${containers.length}`} />
        <Stat label="CPU" value={formatPercent(sumOf(containers, 'cpu'))} note="100% is one full core" />
        <Stat label="Memory" value={formatBytes(sumOf(containers, 'memory'))} />
        <Stat label="Tasks" value={formatWhole(sumOf(containers, 'processes'))} note="processes and threads" />
    </Stats>
);

const ContainersScreen = ({ data, search }) => {
    const [sort, setSort] = useState({ id: 'cpu', down: true });
    const list = data.containers;
    const { read } = COLUMNS.find((column) => column.id === sort.id);
    const rows = [...list].sort((a, b) => {
        const [first, second] = [read(a, data.updatedAt), read(b, data.updatedAt)];
        if (!has(first) || !has(second)) return has(second) - has(first); // missing values go last
        const order = typeof first === 'string' ? first.localeCompare(second) : first - second;
        return sort.down ? -order : order;
    });

    return (
        <>
            <Totals containers={list} />
            <table className="w-full border-t border-white/10 text-sm">
                <thead>
                    <tr className="text-xs text-muted-foreground">
                        {COLUMNS.map((column) => (
                            <th
                                key={column.id}
                                scope="col"
                                aria-sort={sort.id === column.id ? (sort.down ? 'descending' : 'ascending') : undefined}
                                className={cn('py-3 font-medium', column.format ? 'pl-4 text-right' : 'text-left', column.wide && 'hidden md:table-cell')}
                            >
                                <button
                                    type="button"
                                    className={cn('hover:text-foreground', sort.id === column.id && 'text-foreground')}
                                    onClick={() => setSort({ id: column.id, down: sort.id === column.id ? !sort.down : Boolean(column.format) })}
                                >
                                    {column.label}
                                    {sort.id === column.id && <span aria-hidden="true">{sort.down ? ' ↓' : ' ↑'}</span>}
                                </button>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((c) => (
                        <tr key={`${c.project}/${c.name}`} className="border-t border-white/10 transition-colors hover:bg-white/[0.03]">
                            <td className="py-3">
                                <Link to={{ pathname: pathOf(c), search }} className="flex items-center gap-3 hover:underline hover:underline-offset-4">
                                    <span className={cn('h-2 w-2 shrink-0 rounded-full', c.up ? 'bg-emerald-500' : 'bg-red-500')} aria-hidden="true" />
                                    <span className="min-w-0">
                                        <span className="block break-words text-foreground">{c.name}</span>
                                        <span className="block text-xs text-muted-foreground">
                                            {c.project}
                                            {!c.up && ' · Down'}
                                        </span>
                                    </span>
                                </Link>
                            </td>
                            {COLUMNS.slice(1).map((column) => (
                                <td key={column.id} className={cn('whitespace-nowrap py-3 pl-4 text-right tabular-nums text-foreground/90', column.wide && 'hidden md:table-cell')}>
                                    <span className="flex items-center justify-end gap-3">
                                        {column.trend && c.series[column.trend]?.filter(has).length > 1 && (
                                            <Sparkline values={c.series[column.trend]} className="hidden h-5 w-14 md:block" />
                                        )}
                                        <span className={cn(column.trend && 'md:w-14')}>{show(column.read(c, data.updatedAt), column.format)}</span>
                                    </span>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
};

const SHARED_NETWORK = 'Shares the server’s network, so its traffic can’t be counted separately.';

/** One project: its containers added together, then CPU and memory for each of them. */
const ProjectScreen = ({ data, chart, search }) => {
    const { project } = useParams();
    const containers = data.containers.filter((c) => c.project === project);
    if (!containers.length) return <p className="text-sm text-muted-foreground">There is no project called {project} right now.</p>;

    const sum = (key) => total(containers.map((c) => c.series[key]));
    const uncounted = containers.filter((c) => !c.series.networkIn && !c.series.networkOut).length;
    return (
        <>
            <Totals containers={containers} />
            <Charts title={`All of ${project}`}>
                <LineChart {...chart} title="CPU" note="100% is one full core." format={formatPercent} floor={1} series={[{ label: 'Used', values: sum('cpu') }]} />
                <LineChart {...chart} title="Memory" format={formatBytes} floor={1e6} series={[{ label: 'Used', values: sum('memory') }]} />
                <LineChart
                    {...chart}
                    title="Network traffic"
                    note={uncounted > 0 && uncounted < containers.length && `Leaves out ${uncounted} of ${containers.length} containers, which share the server’s network.`}
                    empty="These containers share the server’s network, so their traffic can’t be counted separately."
                    format={formatRate}
                    floor={1000}
                    series={[
                        { label: 'In', values: sum('networkIn') },
                        { label: 'Out', values: sum('networkOut') },
                    ]}
                />
                <LineChart {...chart} title="Disk traffic" format={formatRate} floor={1000} series={[
                    { label: 'Read', values: sum('diskRead') },
                    { label: 'Written', values: sum('diskWrite') },
                ]} />
                <LineChart {...chart} title="Tasks" note="Processes and threads." format={formatWhole} floor={4} series={[{ label: 'Running', values: sum('processes') }]} />
                <LineChart {...chart} title="Log lines" note="Written in each period." format={formatWhole} floor={4} series={[{ label: 'Lines', values: sum('logLines') }]} />
            </Charts>
            {containers.map((c) => (
                <Charts
                    key={c.name}
                    title={
                        <Link to={{ pathname: pathOf(c), search }} className="group flex items-center gap-3">
                            <Dot up={c.up} />
                            <span className="underline-offset-4 group-hover:underline">{c.name}</span>
                            <span className="font-sans text-xs font-medium text-muted-foreground group-hover:text-foreground">{c.up ? '' : 'Down · '}All charts →</span>
                        </Link>
                    }
                >
                    <LineChart {...chart} title="CPU" format={formatPercent} floor={1} series={[{ label: 'Used', values: c.series.cpu }]} />
                    <LineChart {...chart} title="Memory" format={formatBytes} floor={1e6} series={[{ label: 'Used', values: c.series.memory }]} />
                </Charts>
            ))}
        </>
    );
};

const ContainerScreen = ({ data, chart, search }) => {
    const { project, name } = useParams();
    const container = data.containers.find((c) => c.project === project && c.name === name);
    if (!container) return <p className="text-sm text-muted-foreground">There is no container called {name} right now.</p>;

    const s = container.series;
    const siblings = data.containers.filter((c) => c.project === project);
    const restarts = container.restarts24h ?? 0;
    const shareOf = (key) => {
        const whole = total(siblings.map((c) => c.series[key]));
        return s[key]?.map((value, i) => (has(value) && whole[i] ? (100 * value) / whole[i] : null));
    };
    return (
        <>
            <p className="text-xs text-muted-foreground">{project}</p>
            <h2 className="mb-8 mt-2 flex items-center gap-3 font-display text-lg font-bold tracking-tight md:text-2xl">
                <Dot up={container.up} />
                {name}
                <span className="font-sans text-xs font-medium text-muted-foreground">{container.up ? 'Healthy' : 'Down'}</span>
            </h2>
            <Stats>
                <Stat label="CPU" value={show(latest(s.cpu), formatPercent)} note="100% is one full core" />
                <Stat label="Memory" value={show(latest(s.memory), formatBytes)} note={has(container.memoryLimit) ? `limit ${formatBytes(container.memoryLimit)}` : 'no limit set'} />
                <Stat label="Up for" value={show(uptimeOf(container, data.updatedAt), formatUptime)} note={`${formatWhole(restarts)} ${Math.round(restarts) === 1 ? 'restart' : 'restarts'} in 24h`} />
                <Stat label="Out-of-memory kills" value={formatWhole(container.outOfMemory24h ?? 0)} note="last 24 hours" />
            </Stats>
            <Charts>
                <LineChart {...chart} title="CPU" format={formatPercent} floor={1} series={[{ label: 'Used', values: s.cpu }]} />
                <LineChart {...chart} title="Memory" note="File cache is given back when something else needs it." format={formatBytes} floor={1e6} series={[
                    { label: 'Program', values: s.memoryProcess },
                    { label: 'File cache', values: s.memoryCache },
                ]} />
                <LineChart {...chart} title="Network traffic" empty={SHARED_NETWORK} format={formatRate} floor={1000} series={[
                    { label: 'In', values: s.networkIn },
                    { label: 'Out', values: s.networkOut },
                ]} />
                <LineChart {...chart} title="Disk traffic" format={formatRate} floor={1000} series={[
                    { label: 'Read', values: s.diskRead },
                    { label: 'Written', values: s.diskWrite },
                ]} />
                <LineChart {...chart} title="Waiting for resources" note={PRESSURE_NOTE} format={formatPercent} floor={1} series={[
                    { label: 'CPU', values: s.cpuPressure },
                    { label: 'Memory', values: s.memoryPressure },
                    { label: 'Disk', values: s.diskPressure },
                ]} />
                <LineChart {...chart} title="Tasks" note="Processes and threads inside the container." format={formatWhole} floor={4} series={[{ label: 'Running', values: s.processes }]} />
                <LineChart {...chart} title="Log lines" note="Written in each period." format={formatWhole} floor={4} series={[{ label: 'Lines', values: s.logLines }]} />
                <LineChart {...chart} title={`Share of ${project}`} note="How much of the project’s total this container uses." format={formatPercent} floor={100} series={[
                    { label: 'CPU', values: shareOf('cpu') },
                    { label: 'Memory', values: shareOf('memory') },
                ]} />
            </Charts>
            <nav className="border-t border-white/10 py-8" aria-label={`Containers in ${project}`}>
                <p className="mb-4 text-xs text-muted-foreground">Also in {project}</p>
                <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                    {siblings.filter((c) => c !== container).map((c) => (
                        <li key={c.name}>
                            <Link to={{ pathname: pathOf(c), search }} className="text-foreground/80 underline-offset-4 hover:text-foreground hover:underline">
                                {c.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </>
    );
};

const Tab = ({ to, search, active, children }) => (
    <Link
        to={{ pathname: to, search }}
        aria-current={active ? 'page' : undefined}
        className={cn('whitespace-nowrap border-b pb-3 transition-colors hover:text-foreground', active ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground')}
    >
        {children}
    </Link>
);

/** Full homelab view: the computer, one project, one container, or a list of every container. */
const Homelab = ({ screen }) => {
    const [params, setParams] = useSearchParams();
    const [asTable, setAsTable] = useState(false);
    const range = RANGES.find((r) => r.id === params.get('range')) ?? RANGES[0];
    const { data, online } = useDetails(range.id);
    const { project, name } = useParams();
    const projects = [...new Set(data?.containers.map((c) => c.project))];
    const search = range === RANGES[0] ? '' : `?range=${range.id}`;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [screen, project, name]);
    useEffect(() => {
        const previous = document.title;
        document.title = `${name ?? project ?? (screen === 'computer' ? 'Computer' : 'Containers')} · Homelab · Yash Ponnaganti`;
        return () => {
            document.title = previous;
        };
    }, [screen, project, name]);

    let headline = 'Connecting to my homelab…';
    if (online) headline = 'Live from the server under my desk';
    else if (online === false) headline = data ? 'Homelab offline · showing the last readings' : 'Homelab offline right now';

    const loading = data && data.range !== range.id;
    const chart = data && { start: data.start, step: data.step, asTable };
    const shownRange = RANGES.find((r) => r.id === data?.range);

    return (
        <main className="mx-auto w-full max-w-5xl px-6 pb-20 pt-8 md:px-8">
            <Link to="/" state={{ section: 'homelab' }} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                ← Back to portfolio
            </Link>
            <h1 className="mt-8 text-2xl font-bold tracking-tight md:text-4xl">Homelab</h1>
            <p className="mt-6 flex items-center gap-3 text-sm text-foreground/80" aria-live="polite">
                {online !== null && <Dot up={online} />}
                {headline}
            </p>
            <nav className="mt-8 flex gap-6 overflow-x-auto text-sm shadow-[inset_0_-1px_0_rgba(255,255,255,0.1)] [scrollbar-width:none]" aria-label="Homelab">
                <Tab to="/homelab" search={search} active={screen === 'computer'}>Computer</Tab>
                {projects.map((p) => (
                    <Tab key={p} to={`/homelab/projects/${encodeURIComponent(p)}`} search={search} active={p === project}>{p}</Tab>
                ))}
                <Tab to="/homelab/containers" search={search} active={screen === 'containers'}>All containers</Tab>
            </nav>
            <div className="mb-8 mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted-foreground">
                <div className="flex gap-4" role="group" aria-label="Time range">
                    {RANGES.map((r) => (
                        <button
                            key={r.id}
                            type="button"
                            aria-pressed={r === range}
                            onClick={() => setParams((previous) => { previous.set('range', r.id); return previous; }, { replace: true })}
                            className={cn('transition-colors hover:text-foreground', r === range && 'text-foreground underline underline-offset-4')}
                        >
                            {r.label}
                        </button>
                    ))}
                </div>
                {(screen !== 'containers') && (
                    <button type="button" aria-pressed={asTable} onClick={() => setAsTable((value) => !value)} className="transition-colors hover:text-foreground">
                        {asTable ? 'Show charts' : 'Show tables'}
                    </button>
                )}
                {shownRange && <span className="text-muted-foreground/70 md:ml-auto">Each point is a {shownRange.average} average</span>}
            </div>
            {data && (
                <div className={cn('transition-opacity duration-300', (loading || !online) && 'opacity-50')} aria-busy={Boolean(loading)}>
                    {screen === 'computer' && <ComputerScreen computer={data.computer} chart={chart} />}
                    {screen === 'containers' && <ContainersScreen data={data} search={search} />}
                    {screen === 'project' && <ProjectScreen data={data} chart={chart} search={search} />}
                    {screen === 'container' && <ContainerScreen data={data} chart={chart} search={search} />}
                </div>
            )}
        </main>
    );
};

export default Homelab;

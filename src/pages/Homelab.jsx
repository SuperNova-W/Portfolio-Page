import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import LineChart from '../components/homelab/LineChart';
import { Ball, Sparkline, StatTable } from '../components/homelab/parts';
import Layout, { Box } from '../components/Layout';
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
    <Box title={title}>
        <div className="charts">{children}</div>
    </Box>
);

const PRESSURE_NOTE = 'Share of time something had to wait for it. Lower is better.';

const ComputerScreen = ({ computer, chart }) => {
    const s = computer.series;
    const cpu = ['cpuUser', 'cpuSystem'].map((key) => latest(s[key]));
    const memory = latest(s.memoryUsed);
    return (
        <>
            <Box title="Right now"><StatTable rows={[
                { label: 'CPU', value: show(cpu.every(has) ? cpu[0] + cpu[1] : null, formatPercent), note: `${computer.cores.length} cores` },
                { label: 'Memory', value: show(memory, formatBytes), note: has(computer.memoryTotal) && `of ${formatBytes(computer.memoryTotal)}` },
                { label: 'CPU temperature', value: show(latest(s.cpuTemperature), formatDegrees), note: 'hottest sensor' },
                {
                    label: 'Uptime',
                    value: show(computer.uptimeSeconds, formatUptime),
                    note: has(computer.batteryPercent) && `${computer.onMainsPower ? 'on mains power' : 'on battery'}, ${computer.batteryPercent}% charged`,
                },
                ...computer.volumes.map((v) => ({ label: v.label, value: `${v.percent}%`, note: `${formatBytes(v.usedBytes)} of ${formatBytes(v.totalBytes)}` })),
            ]} /></Box>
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
    <Box title="Right now"><StatTable rows={[
        { label: 'Containers healthy', value: `${containers.filter((c) => c.up).length} of ${containers.length}` },
        { label: 'CPU', value: formatPercent(sumOf(containers, 'cpu')), note: '100% is one full core' },
        { label: 'Memory', value: formatBytes(sumOf(containers, 'memory')) },
        { label: 'Tasks', value: formatWhole(sumOf(containers, 'processes')), note: 'processes and threads' },
    ]} /></Box>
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
            <Box title="All containers">
            <p>Click a heading to sort.</p>
            <table className="sheet">
                <thead>
                    <tr>
                        {COLUMNS.map((column) => (
                            <th
                                key={column.id}
                                scope="col"
                               
                                aria-sort={sort.id === column.id ? (sort.down ? 'descending' : 'ascending') : undefined}
                                className={column.wide && 'wide'}
                            >
                                <button type="button" onClick={() => setSort({ id: column.id, down: sort.id === column.id ? !sort.down : Boolean(column.format) })}>
                                    {column.label}
                                    {sort.id === column.id && <span aria-hidden="true">{sort.down ? ' ↓' : ' ↑'}</span>}
                                </button>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((c) => (
                        <tr key={`${c.project}/${c.name}`}>
                            <td>
                                <Ball up={c.up} />
                                <Link to={{ pathname: pathOf(c), search }}>{c.name}</Link><br />
                                <small>{c.project}{!c.up && ', down'}</small>
                            </td>
                            {COLUMNS.slice(1).map((column) => (
                                <td key={column.id} align="right" className={column.wide ? 'num wide' : 'num'}>
                                    {show(column.read(c, data.updatedAt), column.format)}
                                    {column.trend && c.series[column.trend]?.filter(has).length > 1 && (
                                        <span className="wide"><br /><Sparkline values={c.series[column.trend]} width={56} /></span>
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            </Box>
        </>
    );
};

const SHARED_NETWORK = 'Shares the server’s network, so its traffic can’t be counted separately.';

/** One project: its containers added together, then CPU and memory for each of them. */
const ProjectScreen = ({ data, chart, search }) => {
    const { project } = useParams();
    const containers = data.containers.filter((c) => c.project === project);
    if (!containers.length) return <p>There is no project called {project} right now.</p>;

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
                        <>
                            <Ball up={c.up} />
                            <Link to={{ pathname: pathOf(c), search }}>{c.name}</Link>
                            {!c.up && ' (down)'}
                        </>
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
    if (!container) return <p>There is no container called {name} right now.</p>;

    const s = container.series;
    const siblings = data.containers.filter((c) => c.project === project);
    const restarts = container.restarts24h ?? 0;
    const shareOf = (key) => {
        const whole = total(siblings.map((c) => c.series[key]));
        return s[key]?.map((value, i) => (has(value) && whole[i] ? (100 * value) / whole[i] : null));
    };
    return (
        <>
            <Box title={<><Ball up={container.up} />{name} ({container.up ? 'healthy' : 'down'})</>}><StatTable rows={[
                { label: 'CPU', value: show(latest(s.cpu), formatPercent), note: '100% is one full core' },
                { label: 'Memory', value: show(latest(s.memory), formatBytes), note: has(container.memoryLimit) ? `limit ${formatBytes(container.memoryLimit)}` : 'no limit set' },
                { label: 'Up for', value: show(uptimeOf(container, data.updatedAt), formatUptime), note: `${formatWhole(restarts)} ${Math.round(restarts) === 1 ? 'restart' : 'restarts'} in 24h` },
                { label: 'Out-of-memory kills', value: formatWhole(container.outOfMemory24h ?? 0), note: 'last 24 hours' },
            ]} /></Box>
            <Charts title="Charts">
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
            <Box title={`Also in ${project}`}>
                <ul>
                    {siblings.filter((c) => c !== container).map((c) => (
                        <li key={c.name}><Link to={{ pathname: pathOf(c), search }}>{c.name}</Link></li>
                    ))}
                </ul>
            </Box>
        </>
    );
};

const Tab = ({ to, search, active, children }) =>
    active ? <b aria-current="page">{children}</b> : <Link to={{ pathname: to, search }}>{children}</Link>;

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
        const previous = document.title;
        document.title = `${name ?? project ?? (screen === 'computer' ? 'Computer' : 'Containers')} · Homelab · Yash Ponnaganti`;
        return () => {
            document.title = previous;
        };
    }, [screen, project, name]);

    let headline = 'Connecting to my homelab…';
    if (online) headline = 'Live from the server under my desk';
    else if (online === false) headline = data ? 'Homelab offline, showing the last readings' : 'Homelab offline right now';

    const loading = data && data.range !== range.id;
    const chart = data && { start: data.start, step: data.step, asTable };
    const shownRange = RANGES.find((r) => r.id === data?.range);

    return (
        <Layout>
            <p className="crumbs"><Link to="/#homelab">Back to portfolio</Link></p>
            <Box title="Homelab">
                <p aria-live="polite">
                    {online !== null && <Ball up={online} />}
                    <b>{headline}</b>
                </p>
                <nav aria-label="Homelab">
                    [ <Tab to="/homelab" search={search} active={screen === 'computer'}>Computer</Tab>
                    {projects.map((p) => (
                        <React.Fragment key={p}> | <Tab to={`/homelab/projects/${encodeURIComponent(p)}`} search={search} active={screen === 'project' && p === project}>{p}</Tab></React.Fragment>
                    ))}
                    {' | '}<Tab to="/homelab/containers" search={search} active={screen === 'containers'}>All containers</Tab> ]
                </nav>
                <p>
                    <span role="group" aria-label="Time range">
                        {RANGES.map((r) => (
                            <React.Fragment key={r.id}>
                                <button
                                    type="button"
                                    aria-pressed={r === range}
                                    onClick={() => setParams((previous) => { previous.set('range', r.id); return previous; }, { replace: true })}
                                >
                                    {r.label}
                                </button>{' '}
                            </React.Fragment>
                        ))}
                    </span>
                    {screen !== 'containers' && (
                        <button type="button" onClick={() => setAsTable((value) => !value)}>{asTable ? 'Show charts' : 'Show tables'}</button>
                    )}
                    {shownRange && <><br /><small>Each point is a {shownRange.average} average.</small></>}
                </p>
            </Box>
                {data && (
                    <div style={{ opacity: loading || !online ? 0.5 : 1 }} aria-busy={Boolean(loading)}>
                        {screen === 'computer' && <ComputerScreen computer={data.computer} chart={chart} />}
                        {screen === 'containers' && <ContainersScreen data={data} search={search} />}
                        {screen === 'project' && <ProjectScreen data={data} chart={chart} search={search} />}
                        {screen === 'container' && <ContainerScreen data={data} chart={chart} search={search} />}
                    </div>
                )}
        </Layout>
    );
};

export default Homelab;

export const STATUS_URL = import.meta.env.VITE_STATUS_URL || 'https://yash-homelab.tailb73983.ts.net/status';
export const DETAILS_URL = STATUS_URL.replace(/\/status$/, '/details');

export const has = (value) => value !== null && value !== undefined;

/** 1.4 GB, 262 MB, 1.9 KB. Decimal units, like the disks are sold. */
export const formatBytes = (bytes) => {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const power = bytes < 1 ? 0 : Math.min(Math.floor(Math.log10(bytes) / 3), units.length - 1);
    const value = bytes / 1000 ** power;
    return `${Number(value.toFixed(value < 10 && power ? 1 : 0))} ${units[power]}`;
};
export const formatRate = (bytes) => `${formatBytes(bytes)}/s`;
export const formatCount = (value) =>
    value.toLocaleString('en-US', { notation: value >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 });
export const formatWhole = (value) => formatCount(Math.round(value));
export const formatPercent = (value) => `${Number(value.toFixed(value < 1 ? 2 : 1))}%`;
export const formatDegrees = (value) => `${Math.round(value)}°C`;

export const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = `${Math.floor((seconds % 3600) / 60)}m`;
    if (days) return `${days}d ${hours}h`;
    return hours ? `${hours}h ${minutes}` : minutes;
};

/** The newest reading, or null when the last few are all missing. */
export const latest = (values) => values?.slice(-3).findLast(has) ?? null;

/**
 * Adds several series point by point. A container that misses a reading keeps its last one
 * for up to two points, so one late reading doesn't look like a drop.
 */
export const total = (list) => {
    const known = list.filter(Boolean);
    return known[0]?.map((_, i) =>
        known.some((values) => has(values[i])) ? known.reduce((sum, values) => sum + (latest(values.slice(0, i + 1)) ?? 0), 0) : null
    );
};

/** Formats a value that may be missing. */
export const show = (value, format) => (has(value) ? format(value) : '–');

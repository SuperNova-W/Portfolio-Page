import React, { useEffect, useRef } from 'react';

const SCALE = 3; // screen pixels per picture pixel
const CELL = 5;
const FPS = 8;
const HEAT = ['#00003a', '#00005c', '#000090', '#0a4fc0', '#38a0e8'];

const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
};

/** Flickering cells, brighter around a bar that sweeps from left to right. */
const draw = (ctx, w, h, time) => {
    ctx.fillStyle = '#000028';
    ctx.fillRect(0, 0, w, h);
    const [cols, rows] = [Math.ceil(w / CELL), Math.ceil(h / CELL)];
    const bar = ((time * 0.07) % 1.5) - 0.25;
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
            const near = Math.max(0, 1 - Math.abs(c / cols - bar) / 0.24);
            const flicker = hash(c + Math.floor(time * 0.8 + hash(c, r) * 9) * 7, r);
            ctx.fillStyle = HEAT[Math.min(4, Math.floor(flicker * 1.7 + near * flicker * 3.6))];
            ctx.fillRect(c * CELL, r * CELL, CELL - 1, CELL - 1);
        }
};

/** Low-resolution heatmap behind the page, scaled up so the pixels show. */
const Background = () => {
    const ref = useRef(null);
    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const paint = () => draw(ctx, canvas.width, canvas.height, still ? 4 : performance.now() / 1000);
        const resize = () => {
            const [w, h] = [Math.ceil(window.innerWidth / SCALE), Math.ceil(window.innerHeight / SCALE)];
            // A phone's address bar sliding away changes only the height a little; keep the picture.
            if (canvas.width === w && canvas.height >= h) return;
            Object.assign(canvas, { width: w, height: h });
            Object.assign(canvas.style, { width: `${w * SCALE}px`, height: `${h * SCALE}px` });
            paint();
        };
        canvas.width = 0;
        resize();
        window.addEventListener('resize', resize);
        const timer = !still && setInterval(() => !document.hidden && paint(), 1000 / FPS);
        return () => {
            window.removeEventListener('resize', resize);
            clearInterval(timer);
        };
    }, []);
    return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', top: 0, left: 0, zIndex: -1, imageRendering: 'pixelated' }} />;
};

export default Background;

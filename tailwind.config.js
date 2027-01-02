import animate from 'tailwindcss-animate';

/** Only the terminal uses Tailwind. Its reset is off so the page keeps plain browser styles.
 * @type {import('tailwindcss').Config} */
export default {
    content: ['./src/components/terminal/**/*.{js,jsx}'],
    corePlugins: { preflight: false },
    plugins: [animate],
};

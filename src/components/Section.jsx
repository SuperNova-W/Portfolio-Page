import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { BoxReveal } from './Reveal';
import { cn } from '../lib/cn';

/**
 * A page section with a big display heading. It scales and fades in as it
 * enters the viewport and back out as it leaves.
 */
const Section = ({ id, title, className, children }) => {
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 0.55'] });
    const { scrollYProgress: leave } = useScroll({ target: ref, offset: ['end 0.45', 'end start'] });
    const opacityIn = useTransform(enter, [0, 1], [0, 1]);
    const opacityOut = useTransform(leave, [0, 1], [1, 0]);
    const opacity = useTransform(() => Math.min(opacityIn.get(), opacityOut.get()));

    return (
        <section id={id} ref={ref} className={cn('relative scroll-mt-20 py-14 md:py-20', className)}>
            <motion.div style={reduce ? undefined : { opacity }} className="h-full w-full">
                {title && (
                    <a href={`#${id}`} className="mx-auto mb-8 block w-full max-w-4xl px-6 md:mb-10 md:px-8">
                        <BoxReveal width="100%">
                            <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h2>
                        </BoxReveal>
                    </a>
                )}
                {children}
            </motion.div>
        </section>
    );
};

export default Section;

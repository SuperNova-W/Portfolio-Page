import React from 'react';
import Section from './Section';
import { Reveal } from './Reveal';
import { DateTag } from './ui';

// eslint-disable-next-line react-refresh/only-export-components
export const education = [
    {
        school: 'University of Maryland',
        degree: 'B.S. Computer Science (Honors) & Applied Mathematics',
        duration: 'Expected Spring 2028',
        location: 'College Park, MD',
        stats: [
            { value: '3.92', label: 'GPA' },
            { value: 'Every semester', label: "Dean's List" },
            { value: 'Presidential', label: 'Scholarship' },
            { value: 'CS Honors · FIRE', label: 'Honors programs' },
        ],
        coursework: [
            {
                group: 'Computer Science',
                items: [
                    'Data Structures & Algorithms',
                    'Algorithms',
                    'Object-Oriented Programming II',
                    'Introduction to Computer Systems (C/Assembly)',
                    'Organization of Programming Languages (Rust/OCaml)',
                    'Computer Networks',
                    'Discrete Structures',
                    'Computer Science Honors Seminar',
                ],
            },
            {
                group: 'Data & Machine Learning',
                items: ['Introduction to Machine Learning', 'Introduction to Data Science'],
            },
            {
                group: 'Mathematics',
                items: [
                    'Introduction to Linear Algebra',
                    'Applications of Linear Algebra',
                    'Calculus III',
                    'Advanced Calculus I',
                    'Introduction to Probability Theory',
                ],
            },
        ],
    },
];

const EducationSection = () => (
    <Section id="education" title="Education" keyboard="aside">
        <div className="mx-auto w-full max-w-4xl px-6 md:px-8">
            {education.map((edu) => (
                <Reveal key={`${edu.school}-${edu.duration}`}>
                    <div className="flex flex-col justify-between gap-2 md:flex-row md:items-baseline md:gap-6">
                        <h3 className="font-display text-base font-bold leading-snug tracking-tight md:text-lg">{edu.degree}</h3>
                        <DateTag>{edu.duration}</DateTag>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {edu.school} · {edu.location}
                    </p>
                    <dl className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
                        {edu.stats.map((stat) => (
                            <div key={stat.label} className="flex flex-col-reverse justify-end">
                                <dt className="mt-1 text-xs text-muted-foreground">{stat.label}</dt>
                                <dd className="text-base text-foreground">{stat.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-8 space-y-4 border-t border-white/10 pt-8">
                        {edu.coursework.map((g) => (
                            <div key={g.group} className="grid gap-1 md:grid-cols-[12rem_1fr] md:gap-6">
                                <h4 className="font-sans text-sm text-foreground/90">{g.group}</h4>
                                <p className="text-sm leading-relaxed text-muted-foreground">{g.items.join(', ')}</p>
                            </div>
                        ))}
                    </div>
                </Reveal>
            ))}
        </div>
    </Section>
);

export default EducationSection;

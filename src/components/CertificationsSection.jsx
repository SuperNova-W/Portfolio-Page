import React from 'react';
import Section from './Section';
import { Reveal } from './Reveal';
import { Card } from './ui';

// eslint-disable-next-line react-refresh/only-export-components
export const certifications = [
    { title: 'ASME ISHOW Global Accelerator Finalist — NeoTex', issuer: '$10K pre-seed grant' },
    { title: 'AWS Certified Cloud Practitioner', issuer: 'AWS' },
    { title: '5x Hackathon Winner', issuer: 'See below' },
    { title: 'Presidential Scholarship', issuer: 'UMD' },
    { title: "Dean's List – All Semesters", issuer: 'UMD' },
    { title: 'FIRE Honors Program', issuer: 'UMD' },
    { title: 'CS Honors Program', issuer: 'UMD' },
    { title: '2x IEEE Publications', issuer: 'AIxMHC 2026 · MIT URTC 2026' },
];

// eslint-disable-next-line react-refresh/only-export-components
export const hackathons = [
    '1st — AgentVerse',
    '1st — Ctrl-V',
    '1st — Hackdays Prayagraj',
    '1st — Hack in Krishnagiri',
    '2nd — GDSC HackDay',
];

const CertificationsSection = () => (
    <Section id="awards" title="Awards" keyboard="aside">
        <div className="mx-auto w-full max-w-4xl px-6 md:px-8">
            <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
                {certifications.map((c) => (
                    <li key={c.title} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-4">
                        <span className="text-sm text-foreground">{c.title}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{c.issuer}</span>
                    </li>
                ))}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{`Hackathon wins: ${hackathons.join(', ')}`}</p>
        </div>
    </Section>
);

export default CertificationsSection;

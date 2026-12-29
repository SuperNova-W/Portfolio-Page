import React from 'react';
import Section from './Section';

// Also read by the terminal.
// eslint-disable-next-line react-refresh/only-export-components
export const skills = [
    {
        label: 'Languages',
        items: ['Python', 'Java', 'C', 'C++', 'Go', 'TypeScript', 'JavaScript', 'SQL', 'Rust', 'OCaml'],
    },
    {
        label: 'Frameworks & Libraries',
        items: [
            'FastAPI',
            'Spring',
            'Node.js',
            'React.js',
            'React Native',
            'PyTorch',
            'TensorFlow',
            'scikit-learn',
            'Pandas',
            'NumPy',
            'XGBoost',
        ],
    },
    {
        label: 'Infrastructure & Tools',
        items: [
            'AWS',
            'GCP',
            'Docker',
            'Kubernetes',
            'CI/CD',
            'Git',
            'PostgreSQL',
            'Neo4j',
            'Redis',
            'Kafka',
            'Dagster',
            'Prometheus',
            'Grafana',
            'Jira',
            'Linux',
        ],
    },
    {
        label: 'Focus Areas',
        items: ['Distributed Systems', 'Retrieval-Augmented Generation', 'Computer Vision (YOLO, CNNs)', 'Data Pipelines'],
    },
];

const SkillsSection = () => {
    return (
        <Section id="skills" title="Skills">
            <dl className="mx-auto w-full max-w-4xl divide-y divide-white/10 px-6 md:px-8">
                {skills.map((skill) => (
                    <div key={skill.label} className="grid gap-1 py-5 md:grid-cols-[12rem_1fr] md:gap-6">
                        <dt className="text-sm text-foreground/90">{skill.label}</dt>
                        <dd className="text-sm leading-relaxed text-muted-foreground">{skill.items.join(', ')}</dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
};

export default SkillsSection;

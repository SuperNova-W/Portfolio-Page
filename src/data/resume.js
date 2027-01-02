// Everything the resume pages and the terminal say. Edit text here.

export const GREETING = "Hi, I'm Yashwant Ponnaganti";

export const SUMMARY =
    'CS & Applied Math at UMD. I build backend systems, data pipelines and ML that run fast in production.';

export const CREDENTIALS = 'GPA 3.92 · 5x Hackathon Winner · 2x IEEE Publications';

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

// Newest first: ongoing roles, then by end date, then by start date.
export const experiences = [
    {
        slug: 'app-dev-club',
        summary: 'Run a 30-student ML bootcamp and built internal tooling, a homelab and security fixes for the club platform.',
        title: 'Executive Board Member Shadow & Director of Bootcamp',
        company: 'App Dev Club LLC @ UMD',
        duration: 'Jan 2026 – Present',
        points: [
            'Directed a 10-mentor ML Bootcamp for 30 students, teaching NLP and DNNs through hands-on model development.',
            'Built an internal intelligence platform (Dagster, Docker, Nx) analyzing 1,500+ commits across 16 repos, using Git activity and internal surveys to flag stalled projects and surface technical leaders.',
            'Built a high-availability homelab with containerized services, CI/CD, monitoring, failover and 5-minute recovery.',
            'Led a 3-person team fixing critical auth, webhook and storage vulnerabilities for the club platform.',
            'Secured Gitea and S3 integrations, added regression tests and eliminated production dependency vulnerabilities.',
        ],
        technologies: ['Dagster', 'Docker', 'Nx', 'Gitea', 'S3', 'Application Security', 'Regression Testing'],
        link: { label: 'See demo', url: 'https://appdevclub.com/' },
    },
    {
        slug: 'grantuity',
        summary: 'Cut p95 database latency 94% and built a Go ingestion service pulling from 22 grant data sources.',
        title: 'Software Engineering Intern',
        company: 'Grantuity — centralized platform for grant discovery outreach',
        duration: 'May 2026 – Aug 2026',
        points: [
            'Improved form 990 (annual tax returns) retrieval performance by optimizing PostgreSQL queries across 338K records.',
            'Used EXPLAIN ANALYZE to replace sequential scans with a B-tree index, cutting p95 database latency by 94%, from 1650ms to 99ms.',
            'Built a Go ingestion service for 22 heterogeneous sources — a bounded 16-worker pool with per-source rate limiting, exponential backoff with jitter on 429/5xx, and idempotent upserts so failed jobs replay without duplicates.',
            'Added 26 pytest integration tests and wired them into GitHub Actions for automated pre-merge checks.',
            'Built Prometheus monitoring and Grafana dashboards tracking ingestion throughput, retries, queue depth, data-quality failures and DB latency.',
        ],
        technologies: ['Go', 'Python', 'PostgreSQL', 'pytest', 'GitHub Actions', 'Prometheus', 'Grafana'],
    },
    {
        slug: 'mitsubishi-electric',
        summary: 'Shipped a package-return scheduling app and cut driver-matching latency 31% with geospatial indexing.',
        title: 'Software Engineer (Contract, Part-Time)',
        company: 'Mitsubishi Electric',
        duration: 'Feb 2026 – May 2026',
        points: [
            'Shipped a multi-courier package-return scheduling app with a React Native frontend and a FastAPI/PostgreSQL backend and QR-code shipping labels.',
            'Integrated Stripe payments using webhooks for payment-state updates and idempotency keys to prevent duplicate charges.',
            'Built a driver-matching module with H3/PostgreSQL that reduced driver-match latency by 31%, from 420ms to 290ms, across 10,000+ drivers.',
            'Optimized multi-stop pickup routes and package-preview load times with a geospatial pipeline (Uber H3 indexing, Mapbox API) alongside an async Valkey (Redis) caching layer with graceful degradation.',
            'Implemented H3 geospatial indexing shortest-path routing in Python to limit searches to nearby drivers and facilities.',
        ],
        technologies: ['Python', 'FastAPI', 'React Native', 'PostgreSQL', 'Uber H3', 'Mapbox', 'Valkey (Redis)', 'Stripe'],
    },
    {
        slug: 'sorcea-labs',
        summary: 'Built an ingredient-based product recommendation engine serving 3,000+ users in under 100ms.',
        title: 'Software Engineering Intern (Part-Time)',
        company: 'Sorcea Labs — market research platform for skincare',
        duration: 'Jan 2026 – May 2026',
        points: [
            'Built a Leiden ML recommendation engine matching and grouping products by their ingredients and descriptions.',
            'Deployed the recommendation pipeline on AWS SageMaker, Lambda, S3 and EventBridge, serving recommendations in under 100ms.',
            'Migrated 96K+ beauty product records from DynamoDB to Neo4j to support product recommendations for 3,000+ users.',
        ],
        technologies: ['Python', 'Neo4j', 'DynamoDB', 'SageMaker', 'Lambda', 'EventBridge', 'S3'],
    },
    {
        slug: 'brown-uri-research',
        summary: 'Built a multi-agent RAG chatbot for PKD patients with 98.3% clinician agreement, published at IEEE AIxMHC.',
        title: 'Undergraduate Researcher',
        company: 'Brown University & University of Rhode Island',
        duration: 'May 2025 – Jan 2026',
        points: [
            'Built an AI chatbot for PKD patients over 364 medical papers, helping secure $10K in funding.',
            'Developed a full-stack multi-agent hybrid RAG pipeline using step-back, chain-of-thought and question rewriting subagents.',
            'Developed a 286-question evaluation set with five clinicians, reaching 98.3% agreement with clinician reference answers and 95.8% clinician-rated appropriateness; published at IEEE AIxMHC 2026.',
            'Reduced p95 response latency by 35.6% to 22.1 seconds and average query cost by 28.2% to $0.033 through model routing, caching and parallel retrieval.',
            'Advised by Dr. Ankur Shah (Brown) and Prof. Kunal Mankodiya (URI).',
        ],
        technologies: ['React', 'FastAPI', 'ChromaDB', 'ChatGPT API', 'Docker', 'GCP'],
        link: { label: 'See demo', url: 'https://cysticcare-ai.web.app/' },
    },
    {
        slug: 'iot-smart-bottle',
        summary: 'Designed an IoT smart-bottle accessory end to end and presented it at IEEE MIT URTC 2024.',
        title: 'IoT Hardware Research Intern',
        company: 'University of Rhode Island, Biomedical Engineering',
        duration: 'Jun 2024 – Aug 2024',
        points: [
            'Led development of an IoT smart-bottle accessory and presented the research at IEEE MIT URTC 2024.',
            'Owned the hardware lifecycle end to end: CAD design, 3D prototyping and haptic feedback telemetry.',
            'Validated product-market fit through international research with 92 participants.',
        ],
        technologies: ['IoT', 'CAD', '3D Printing', 'Embedded Systems'],
    },
    {
        slug: 'wearable-health-analytics',
        summary: 'Built activity-recognition models that detect ADHD patterns from smartwatch sensor data.',
        title: 'Wearable Health Analytics Research Intern',
        company: 'University of Rhode Island, Biomedical Engineering',
        duration: 'Jun 2023 – Aug 2023',
        points: [
            'Helped build a human activity recognition model for ADHD detection, reaching 72% accuracy on noisy accelerometer and gyroscope data.',
            'Deployed K-NN and clustering models to turn raw smartwatch data into clinical activity insights.',
        ],
        technologies: ['Python', 'Machine Learning', 'K-NN', 'Clustering'],
    },
    {
        slug: 'clinical-dashboard',
        summary: 'Built a Flutter dashboard for real-time clinical monitoring with automated patient-data sync.',
        title: 'Clinical Software Research Volunteer',
        company: 'University of Rhode Island, Biomedical Engineering',
        duration: 'Jun 2022 – Aug 2022',
        points: [
            'Built a Flutter analytics dashboard for real-time clinical monitoring and health data visualization.',
            'Architected a data sync layer with the Firebase and Google Sheets APIs to automate patient metric ingestion.',
        ],
        technologies: ['Flutter', 'Firebase', 'Google Sheets API'],
    },
];

/** Company name without the tagline, e.g. "Grantuity". */
export const shortCompany = (company) => company.split(' — ')[0];

export const projects = [
    {
        slug: 'headroom',
        summary: 'Go system that right-sizes Kubernetes memory, reclaiming 12% more than a VPA-style baseline at equal OOM risk.',
        title: 'Headroom — Kubernetes Memory Right-Sizing',
        description:
            'Go system that right-sizes Kubernetes memory, made up of a CLI, a recommender controller, a scheduler plugin and a cgroup v2 node agent, rolled out shadow → canary → enforce with automatic rollback. One of 7 candidate policies was selected by replaying Google’s 2019 Borg trace; the winner models simultaneous memory spikes and reclaimed 12% more memory than a VPA-style baseline at equal modeled OOM risk on 3 held-out clusters. The node agent tunes memory.high from memory-pressure stats, turning 18 of 40 baseline OOM kills into slowdowns of at most +15% p99 latency; the other 22 had working sets larger than the node’s free memory.',
        liveLink: 'https://headroom-systems-lab.vercel.app',
        technologies: ['Go', 'Kubernetes', 'cgroup v2', 'Linux'],
    },
    {
        slug: 'arrakis',
        summary: 'Real-time ETF signal platform: a C++/Kafka pipeline at 340K+ events/sec with a 1.30 out-of-sample Sharpe ratio.',
        title: 'Arrakis — Real-Time Market Signal Platform',
        award: '1st place — Ctrl-V Hackathon',
        description:
            'Platform producing sector-specific ETF recommendations (buy, sell or hold) alongside a confidence level, achieving a 1.30 Sharpe ratio in an 11-month out-of-sample backtest. A C++20 Finnhub WebSocket to Kafka ingestion path (Boost.Beast) feeds a sector ETF signal engine sustaining 340K+ events/sec under synthetic load at 42ms p95 / 48ms p99, with duplicate and out-of-order trades handled through per-symbol watermarks, 5s lateness and 15-minute dedup, and an ML pipeline combining FinBERT with price data to predict next-day direction using XGBoost.',
        liveLink: 'https://arrakis-ten.vercel.app/',
        technologies: ['C++20', 'Apache Kafka', 'Boost.Beast', 'Docker', 'FinBERT', 'XGBoost'],
    },
    {
        slug: 'roadlens',
        summary: 'Two-stage CNN pipeline that finds and classifies road damage at 0.87 AP and 0.93 macro F1.',
        title: 'RoadLens — CNN Road-Damage Recognition',
        award: '1st place — AgentVerse Hackathon · IEEE MIT URTC publication',
        description:
            'Two-stage road-damage pipeline for longitudinal, transverse and alligator cracks plus potholes: a class-agnostic YOLO26n ensemble (640/960px, union NMS) localizes damage at 0.87 AP@0.50, and a fine-tuned EfficientNetV2-S classifies each crop at 0.93 macro F1, wrapped in a B2G road-maintenance platform. The accompanying IEEE MIT URTC study showed the model encoded country/domain cues it was never trained on.',
        liveLink: 'https://roadlens.vercel.app/',
        technologies: ['Python', 'YOLO26n', 'EfficientNetV2-S', 'CNN', 'Transfer Learning'],
    },
    {
        slug: 'handshook',
        summary: 'Chrome extension that automates eligible Handshake applications, backed by a Spring Boot service.',
        title: 'HandShook',
        description:
            'Chrome MV3 extension automating eligible Handshake applications, backed by a Spring Boot service with duplicate prevention, audit logging and OpenAI-powered document generation.',
        liveLink: 'https://handshook.netlify.app/',
        repoLink: 'https://github.com/SuperNova-W/HandshakeJobApplier',
        technologies: ['React', 'TypeScript', 'Spring Boot', 'MongoDB'],
    },
    {
        slug: 'lendr',
        summary: 'Peer-to-peer lending marketplace for iOS, Android and web on a serverless TypeScript API.',
        title: 'Lendr',
        description:
            'Peer-to-peer lending marketplace with a 24-endpoint TypeScript/Express API on AWS Lambda and an Expo client for iOS, Android and web, using PostGIS discovery and Supabase JWT auth.',
        liveLink: 'https://lentit.netlify.app/',
        repoLink: 'https://github.com/SuperNova-W/Lendr-2.0',
        technologies: ['TypeScript', 'AWS Lambda', 'React Native', 'PostGIS'],
    },
    {
        slug: 'college-tracker',
        summary: 'Tracks colleges, deadlines, costs and essay prompts in one place on a visual timeline.',
        title: 'College Tracker',
        description:
            'Web app for tracking colleges, deadlines, costs and supplemental prompts in one place, centered on a visual deadline timeline.',
        repoLink: 'https://github.com/SuperNova-W/CollegeTracker',
        technologies: ['React', 'Vite', 'Supabase'],
    },
    {
        slug: 'portfolio-page',
        summary: 'This site: React and Vite with a live homelab dashboard, a 1990s-style front end and a terminal you can peel open.',
        title: 'Portfolio Page',
        description:
            'Responsive personal site presenting experience, selected projects, publications and awards.',
        liveLink: 'https://yashwantponnaganti.netlify.app',
        repoLink: 'https://github.com/SuperNova-W/Portfolio-Page',
        technologies: ['React', 'Vite', 'CSS'],
    },
];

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

export const publications = [
    {
        title: 'CysticCare: An Evaluation-Driven Retrieval-Augmented Generative AI Chatbot Targeted Towards Evidence-Based Patient Education',
        authors: 'M. Seckin, Y. Ponnaganti, A. Shah, R. Sendag, K. Mankodiya',
        venue: 'IEEE AIxMHC',
        year: '2026',
        description:
            'A multi-agent RAG system for ADPKD patient education that routes each question to a standard RAG, chain-of-thought or step-back agent and validates every answer before it reaches the user, plus MedRAGBench, a 286-question clinician-built benchmark on which it reached 98.3% semantic agreement with reference answers and 95.8% appropriate responses.',
        link: 'https://drive.google.com/file/d/1nlEfIwmnSie360cSNjCrunJ7EP3TCHdB/view?usp=sharing',
    },
    {
        title: 'Beyond Fixed Crops: Road-Damage Pixel Ratio and Acquisition-Domain Information in Road-Damage Classification',
        authors: 'Y. Ponnaganti, M. Seckin',
        venue: 'IEEE MIT Undergraduate Research Technology Conference (URTC)',
        year: '2026',
        description:
            'A controlled five-condition crop sweep over 55,006 RDD2022 annotations showing that road-damage pixel ratio behaves as a plateau rather than a single optimum, and that linear recoverability of acquisition domain from frozen embeddings rises as crops tighten — evidence that crop allocation is a measurable preprocessing decision.',
        link: 'https://drive.google.com/file/d/1ownoNlt-_MO82GnFnPzFa6JPMGejgygS/view?usp=sharing',
    },
    {
        title: 'An IoT Smart-Bottle Accessory for Hydration Tracking and Haptic Feedback',
        authors: 'Y. Ponnaganti et al.',
        venue: 'IEEE MIT Undergraduate Research Technology Conference (URTC)',
        year: '2024',
        description:
            'Presented the design and validation of an IoT smart-bottle accessory, covering CAD prototyping, haptic feedback telemetry and an international user study with 92 participants.',
        link: '',
    },
];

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

export const hackathons = [
    '1st — AgentVerse',
    '1st — Ctrl-V',
    '1st — Hackdays Prayagraj',
    '1st — Hack in Krishnagiri',
    '2nd — GDSC HackDay',
];

export const contacts = [
    { label: 'Email', text: 'yash.ponnaganti@gmail.com', href: 'mailto:yash.ponnaganti@gmail.com' },
    {
        label: 'LinkedIn',
        text: 'linkedin.com/in/yashwant-ponnaganti',
        href: 'https://www.linkedin.com/in/yashwant-ponnaganti/',
    },
    { label: 'GitHub', text: 'github.com/yashwant-creator', href: 'https://github.com/yashwant-creator' },
];

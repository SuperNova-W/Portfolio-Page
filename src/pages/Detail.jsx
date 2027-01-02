import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout, { Box } from '../components/Layout';
import { experiences, projects, shortCompany } from '../data/resume';

const projectName = (project) => project.title.split(' — ')[0];

const KINDS = {
    experience: { list: experiences, label: 'Experience', nameOf: (item) => shortCompany(item.company) },
    projects: { list: projects, label: 'Projects', nameOf: projectName },
};

const Experience = ({ item }) => (
    <>
        <Box title={item.company}>
            <h1>{item.title}</h1>
            <p><i>{item.duration}</i></p>
            <p className="lead">{item.summary}</p>
        </Box>
        <Box title="Highlights">
            <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
        </Box>
    </>
);

const Project = ({ item }) => (
    <>
        <Box title={item.title.split(' — ')[1] ?? 'Project'}>
            <h1>{projectName(item)}</h1>
            {item.award && <p><i>{item.award}</i></p>}
            <p className="lead">{item.summary}</p>
        </Box>
        <Box title="Overview"><p>{item.description}</p></Box>
    </>
);

/** One job or project on its own page: /experience/:slug or /projects/:slug. */
const Detail = ({ kind }) => {
    const { slug } = useParams();
    const { list, label, nameOf } = KINDS[kind];
    const index = list.findIndex((item) => item.slug === slug);
    const item = list[index];

    useEffect(() => {
        if (!item) return undefined;
        const previous = document.title;
        document.title = `${nameOf(item)} · Yash Ponnaganti`;
        return () => {
            document.title = previous;
        };
    }, [item, nameOf]);

    const links = item && [
        item.link && [item.link.label, item.link.url],
        item.liveLink && ['Live', item.liveLink],
        item.repoLink && ['Repository', item.repoLink],
    ].filter(Boolean);
    const [previous, next] = [list[index - 1], list[index + 1]];

    return (
        <Layout>
            <p className="crumbs"><Link to={`/#${kind}`}>Back to {label}</Link></p>
            {!item && <Box title="Page not found"><p>There is nothing at this address.</p></Box>}
            {item && (
                <>
                    {kind === 'experience' ? <Experience item={item} /> : <Project item={item} />}
                    <Box title="Stack">
                        <p>{item.technologies.join(', ')}</p>
                        {links.length > 0 && <ul>{links.map(([text, url]) => <li key={url}><a href={url}>{text}</a>: {url}</li>)}</ul>}
                    </Box>
                    <p className="crumbs">
                        {previous && <>Previous: <Link to={`/${kind}/${previous.slug}`}>{nameOf(previous)}</Link></>}
                        {previous && next && ' | '}
                        {next && <>Next: <Link to={`/${kind}/${next.slug}`}>{nameOf(next)}</Link></>}
                    </p>
                </>
            )}
        </Layout>
    );
};

export default Detail;

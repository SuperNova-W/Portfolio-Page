import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import profilePicture from '../assets/profilePicture.jpeg';
import Layout, { Box, Rows } from '../components/Layout';
import HomelabStatus from '../components/homelab/HomelabStatus';
import PagePeel from '../components/terminal/PagePeel';
import TerminalOverlay from '../components/terminal/TerminalOverlay';
import TerminalShortcut from '../components/terminal/TerminalShortcut';
import {
    SUMMARY, certifications, contacts, education, experiences,
    hackathons, projects, publications, shortCompany, skills,
} from '../data/resume';

const Home = () => {
    const terminalOpen = useLocation().pathname === '/terminal';
    return (
        <>
            <TerminalShortcut />
            <PagePeel />
            {terminalOpen && <TerminalOverlay />}

            <Layout home>
                <Box id="about" title="About">
                    <img className="photo" src={profilePicture} alt="Yashwant Ponnaganti" width="96" height="96" />
                    <p className="lead">{SUMMARY}</p>
                    <p className="links">
                        {contacts.map(({ label, href }) => <React.Fragment key={label}><a href={href}>{label}</a><span className="sep"> | </span></React.Fragment>)}
                        <Link to="/terminal">Terminal</Link>
                    </p>
                </Box>

                <Box id="education" title="Education">
                    {education.map((edu) => (
                        <React.Fragment key={edu.school}>
                            <h3>{edu.degree}</h3>
                            <p>
                                {edu.school}, {edu.location}<br />
                                <i>{edu.duration}</i>
                            </p>
                            <Rows rows={[
                                ...edu.stats.map((stat) => [stat.label, stat.value]),
                                ...edu.coursework.map(({ group, items }) => [group, items.join(', ')]),
                            ]} />
                        </React.Fragment>
                    ))}
                </Box>

                <Box id="experience" title="Experience">
                    <table className="sheet">
                        <tbody>
                            {experiences.map((exp) => (
                                <tr key={exp.slug}>
                                    <th scope="row">{exp.duration}</th>
                                    <td>
                                        <b><Link to={`/experience/${exp.slug}`}>{exp.title}</Link></b><br />
                                        <i>{shortCompany(exp.company)}</i>
                                        <p>{exp.summary}</p>
                                        <small>{exp.technologies.join(', ')}</small>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Box>

                <Box id="projects" title="Projects">
                    <dl className="projects">
                        {projects.map((project) => (
                            <div key={project.slug}>
                                <dt>
                                    <b><Link to={`/projects/${project.slug}`}>{project.title}</Link></b>
                                </dt>
                                <dd>
                                    {project.award && <><i>{project.award}</i><br /></>}
                                    {project.summary}<br />
                                    <small>{project.technologies.join(', ')}</small>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Box>

                <Box id="homelab" title="Homelab">
                    <HomelabStatus />
                </Box>

                <Box id="skills" title="Skills">
                    <Rows rows={skills.map((skill) => [skill.label, skill.items.join(', ')])} />
                </Box>

                <Box id="publications" title="Publications">
                    <ol>
                        {publications.map((publication) => (
                            <li key={publication.title}>
                                <b>{publication.link ? <a href={publication.link}>{publication.title}</a> : publication.title}</b><br />
                                {publication.authors}. <i>{publication.venue}</i>, {publication.year}.
                                <p>{publication.description}</p>
                            </li>
                        ))}
                    </ol>
                </Box>

                <Box id="awards" title="Awards">
                    <ul>
                        {certifications.map((c) => (
                            <li key={c.title}><b>{c.title}</b> ({c.issuer})</li>
                        ))}
                    </ul>
                    <p>Hackathon wins:</p>
                    <ul>{hackathons.map((win) => <li key={win}>{win}</li>)}</ul>
                </Box>

                <Box id="contact" title="Contact">
                    <Rows rows={contacts.map(({ label, text, href }) => [label, <a href={href}>{text}</a>])} />
                </Box>
            </Layout>
        </>
    );
};

export default Home;

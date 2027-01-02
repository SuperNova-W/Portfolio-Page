import React from 'react';
import { Link } from 'react-router-dom';
import { CREDENTIALS, GREETING, contacts } from '../data/resume';

const SECTIONS = ['About', 'Education', 'Experience', 'Projects', 'Homelab', 'Skills', 'Publications', 'Awards', 'Contact'];

/** A titled panel. Every section of every page is one of these. */
export const Box = ({ id, title, children }) => (
    <section id={id} className="box">
        {title && <h2>{title}</h2>}
        <div className="pad">{children}</div>
    </section>
);

/** Table with a label cell on the left of every row. */
export const Rows = ({ rows }) => (
    <table className="sheet">
        <tbody>
            {rows.map(([heading, text]) => (
                <tr key={heading}>
                    <th scope="row">{heading}</th>
                    <td>{text}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

/** Banner, menu and footer around every page. */
const Layout = ({ home, children }) => (
    <div className={home ? 'site home' : 'site'}>
        <header className="banner">
            {home ? <h1>{GREETING}</h1> : <p className="name"><Link to="/">Yashwant Ponnaganti</Link></p>}
            <p>{CREDENTIALS}</p>
        </header>
        <nav className="menu" aria-label="Sections">
            <ul>
                {SECTIONS.map((title) => (
                    <li key={title}><Link to={`/#${title.toLowerCase()}`}>{title}</Link></li>
                ))}
            </ul>
        </nav>
        <main>{children}</main>
        <footer>
            <p>Open to internship and new-grad software engineering roles</p>
            <p>
                {contacts.map(({ label, href }) => <React.Fragment key={label}><a href={href}>{label}</a><span className="sep"> | </span></React.Fragment>)}
                <Link to="/terminal">Terminal</Link>
            </p>
        </footer>
    </div>
);

export default Layout;

import React, { useEffect } from 'react';

import Preloader, { usePreloader } from '../components/Preloader';
import SmoothScroll from '../components/SmoothScroll';
import GridBackground from '../components/fx/GridBackground';
import { useLocation } from 'react-router-dom';
import TerminalOverlay from '../components/terminal/TerminalOverlay';
import TerminalShortcut from '../components/terminal/TerminalShortcut';
import PagePeel from '../components/terminal/PagePeel';
import DetailOverlay from '../components/DetailOverlay';
import Navigation from '../components/Navigation';
import HeroSection from '../components/HeroSection';
import EducationSection from '../components/EducationSection';
import ExperienceSection from '../components/ExperienceSection';
import ProjectsSection from '../components/ProjectsSection';
import HomelabSection from '../components/HomelabSection';
import SkillsSection from '../components/SkillsSection';
import PublicationsSection from '../components/PublicationsSection';
import CertificationsSection from '../components/CertificationsSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import { usePerfProfile } from '../hooks/usePerfProfile';

function Home() {
    const { ready, reducedMotion } = usePerfProfile();
    const { pathname, state } = useLocation();
    const terminalOpen = pathname === '/terminal';

    // Coming back from the homelab pages lands on the section you left from.
    useEffect(() => {
        if (state?.section) document.getElementById(state.section)?.scrollIntoView();
    }, [state?.section]);

    return (
        <Preloader>
            <SmoothScroll enabled={ready && !reducedMotion} />
            {/* Half strength, so small grey text stays readable as the bar passes. */}
            <GridBackground amp={0.5} />
            <TerminalShortcut />
            <TerminalCorner />
            {terminalOpen && <TerminalOverlay />}
            <DetailOverlay />
            <Navigation delay={0.4} />
            <main className="relative">
                <HeroSection />
                <EducationSection />
                <ExperienceSection />
                <ProjectsSection />
                <HomelabSection />
                <SkillsSection />
                <PublicationsSection />
                <CertificationsSection />
                <ContactSection />
            </main>
            <Footer />
        </Preloader>
    );
}

/** The folded bottom-left corner that opens the terminal. Waits for the preloader. */
function TerminalCorner() {
    const { isLoading } = usePreloader();
    return <PagePeel hidden={isLoading} />;
}

export default Home;

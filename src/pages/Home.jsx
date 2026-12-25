import React, { useEffect } from 'react';

import Preloader from '../components/Preloader';
import SmoothScroll from '../components/SmoothScroll';
import AnimatedBackground from '../components/AnimatedBackground';
import { useLocation } from 'react-router-dom';
import TerminalOverlay from '../components/terminal/TerminalOverlay';
import TerminalShortcut from '../components/terminal/TerminalShortcut';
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
            <TerminalShortcut />
            {terminalOpen && <TerminalOverlay />}
            <DetailOverlay />
            <AnimatedBackground />
            <Navigation delay={0.4} />
            <main className="canvas-overlay-mode relative">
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

export default Home;

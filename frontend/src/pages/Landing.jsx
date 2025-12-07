import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/sections/HeroSection';
import AboutSection from '../components/sections/AboutSection';
import ProductsSection from '../components/sections/ProductsSection';
import ServicesSection from '../components/sections/ServicesSection';
import ContactSection from '../components/sections/ContactSection';
import SocialSection from '../components/sections/SocialSection';
import { useScroll } from '../hooks/useScroll';

const Landing = () => {
  const { scrolled, activeSection } = useScroll();
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white">
      <Navbar scrolled={scrolled} activeSection={activeSection} />
      <main>
        <HeroSection />
        <AboutSection />
        <ProductsSection />
        <ServicesSection />
        <ContactSection />
        <SocialSection />
      </main>
      <Footer />
    </div>
  );
};

export default Landing;


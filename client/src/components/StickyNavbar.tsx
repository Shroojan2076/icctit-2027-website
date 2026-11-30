
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowRight } from 'lucide-react';

interface StickyNavbarProps {
  onOpenQuickRegister?: () => void;
}

export const StickyNavbar: React.FC<StickyNavbarProps> = ({ onOpenQuickRegister }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const closeMobile = () => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  };

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <>
      <nav className="navbar" role="navigation" aria-label="Main Navigation">
        <div className="container navbar__container">

          {/* Brand */}
          <Link to="/" className="navbar__brand">
            ICCTIT 2027
          </Link>

          {/* Desktop Navigation */}
          <div className="navbar__nav">

            {/* Home */}
            <div className="navbar__item">
              <Link
                to="/"
                className={`navbar__link ${
                  isActive('/') ? 'navbar__link--active' : ''
                }`}
              >
                Home
              </Link>
            </div>

            {/* About */}
            <div className="navbar__item">
              <Link
                to="/about"
                className={`navbar__link ${
                  isActive('/about') ? 'navbar__link--active' : ''
                }`}
              >
                About
              </Link>
            </div>

            {/* Conference Dropdown */}
            <div className="navbar__item">

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Link
                  to="/#about-conference"
                  className={`navbar__link ${
                    isActive('/tracks') || isActive('/publication')
                      ? 'navbar__link--active'
                      : ''
                  }`}
                >
                  Conference
                </Link>

                <button
                  type="button"
                  className="navbar__dropdown-toggle"
                  onClick={() => toggleDropdown('conference')}
                  aria-expanded={openDropdown === 'conference'}
                  aria-haspopup="true"
                  aria-label="Toggle Conference menu"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '6px',
                    color: 'inherit',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <ChevronDown size={14} />
                </button>
              </div>

              <div
                className={`navbar__dropdown ${
                  openDropdown === 'conference'
                    ? 'navbar__dropdown--open'
                    : ''
                }`}
              >
                <Link
                  to="/#about-conference"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
              <span className={`navbar__link ${isActive('/about-conference') || isActive('/call-for-papers') || isActive('/tracks') || isActive('/publication') ? 'navbar__link--active' : ''}`} style={{ cursor: 'pointer' }}>
                Conference <ChevronDown size={14} />
              </span>
              <div className="navbar__dropdown">
                <Link to="/about-conference" className="navbar__dropdown-link">
                  About Conference
                </Link>

                <Link
                  to="/tracks"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Research Tracks
                </Link>

                <Link
                  to="/#important-dates"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Important Dates
                </Link>

                <Link
                  to="/publication"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Publication & Indexing
                </Link>
              </div>
            </div>

            {/* Committee */}
            <div className="navbar__item">
              <Link
                to="/committee"
                className={`navbar__link ${
                  isActive('/committee') || isActive('/advisory-board')
                    ? 'navbar__link--active'
                    : ''
                }`}
              >
                Committee
              </Link>
            </div>

            {/* Submission Dropdown */}
            <div className="navbar__item">

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Link
                  to="/submission"
                  className={`navbar__link ${
                    isActive('/submission') ||
                    isActive('/author') ||
                    isActive('/author-guidelines') ||
                    isActive('/camera-ready-submission')
                      ? 'navbar__link--active'
                      : ''
                  }`}
                >
                  Submission
                </Link>

                <button
                  type="button"
                  className="navbar__dropdown-toggle"
                  onClick={() => toggleDropdown('submission')}
                  aria-expanded={openDropdown === 'submission'}
                  aria-haspopup="true"
                  aria-label="Toggle Submission menu"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '6px',
                    color: 'inherit',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <ChevronDown size={14} />
                </button>
              </div>

              <div
                className={`navbar__dropdown ${
                  openDropdown === 'submission'
                    ? 'navbar__dropdown--open'
                    : ''
                }`}
              >
                <Link
                  to="/submission"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Submission Overview
                </Link>

                <Link
                  to="/author-guidelines"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Author Guidelines
                </Link>

                <Link
                  to="/camera-ready-submission"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Camera-Ready Submission
                </Link>

                <Link
                  to="/author"
                  className="navbar__dropdown-link"
                  onClick={() => setOpenDropdown(null)}
                >
                  Author Portal & Lookup
                </Link>
              </div>
                <Link to="/submission "className={`navbar__link ${isActive('/submission') || isActive('/author') || isActive('/author-guidelines') || isActive('/camera-ready-submission') ? 'navbar__link--active' : ''}`} style={{ cursor: 'pointer' }}>
                  Submission
                </Link>
            </div>

            {/* Registration */}
            <div className="navbar__item">
              <Link
                to="/registration"
                className={`navbar__link ${
                  isActive('/registration') ? 'navbar__link--active' : ''
                }`}
              >
                Registration
              </Link>
            </div>

            {/* Accommodation & Travel */}
            <div className="navbar__item">
              <Link
                to="/accommodation"
                className={`navbar__link ${
                  isActive('/accommodation') ? 'navbar__link--active' : ''
                }`}
              >
                Accommodation & Travel
              </Link>
            </div>

            {/* Contact */}
            <div className="navbar__item">
              <Link
                to="/contact"
                className={`navbar__link ${
                  isActive('/contact') ? 'navbar__link--active' : ''
                }`}
              >
                Contact
              </Link>
            </div>

          </div>

          {/* Call for Papers CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link to="/call-for-papers" className="navbar__cta-btn">
              <span>Call for Papers</span>
              <ArrowRight size={13} />
            </Link>

            {/* Mobile Hamburger */}
            <button
              type="button"
              className="navbar__hamburger"
              aria-label="Toggle Mobile Menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile Drawer Backdrop */}
      <div
        className={`mobile-drawer-backdrop ${
          mobileMenuOpen ? 'mobile-drawer-backdrop--open' : ''
        }`}
        onClick={closeMobile}
      />

      {/* Mobile Slide-Over Drawer */}
      <aside
        className={`mobile-drawer ${
          mobileMenuOpen ? 'mobile-drawer--open' : ''
        }`}
        aria-label="Mobile Navigation"
      >

        {/* Drawer Header */}
        <div className="mobile-drawer__header">
          <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>
            ICSCSD 2026 Menu
          </span>

          <button
            type="button"
            onClick={closeMobile}
            style={{
              background: 'none',
              border: 'none',
              color: '#fff',
              cursor: 'pointer'
            }}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mobile-drawer__nav">

          {/* Home */}
          <Link
            to="/"
            className="mobile-drawer__link"
            onClick={closeMobile}
          >
            Home
          </Link>

          {/* About */}
          <span className="mobile-drawer__subheading">
            About Institute & Society
          </span>

          <Link to="/about" className="mobile-drawer__link" onClick={closeMobile}>
            Overview & Heritage
          </Link>

          <Link to="/about#bract" className="mobile-drawer__link" onClick={closeMobile}>
            About BRACT (1975)
          </Link>

          <Link to="/about#vit-pune" className="mobile-drawer__link" onClick={closeMobile}>
            About VIT Pune (1983)
          </Link>

          <Link to="/about#ieee-pune" className="mobile-drawer__link" onClick={closeMobile}>
            About IEEE Pune Section
          </Link>

          {/* Conference */}
          <span className="mobile-drawer__subheading">
            Conference
          </span>

          <Link to="/#about-conference" className="mobile-drawer__link" onClick={closeMobile}>
            About Conference
          <span className="mobile-drawer__subheading">Conference & Research</span>
          <Link to="/about-conference" className="mobile-drawer__link" onClick={closeMobile}>
            About Conference
          </Link>
          <Link to="/call-for-papers" className="mobile-drawer__link" onClick={closeMobile}>
            Call for Papers
          </Link>

          <Link to="/tracks" className="mobile-drawer__link" onClick={closeMobile}>
            Research Tracks
          </Link>

          <Link to="/#important-dates" className="mobile-drawer__link" onClick={closeMobile}>
            Important Dates
          </Link>

          <Link to="/publication" className="mobile-drawer__link" onClick={closeMobile}>
            Publication & Indexing
          </Link>

          <Link to="/call-for-papers" className="mobile-drawer__link" onClick={closeMobile}>
            Call for Papers
          </Link>

          {/* Committee */}
          <span className="mobile-drawer__subheading">
            Leadership & Governance
          </span>

          <Link to="/committee" className="mobile-drawer__link" onClick={closeMobile}>
            Organizing Committee & Patrons
          </Link>

          <Link to="/advisory-board" className="mobile-drawer__link" onClick={closeMobile}>
            Advisory Committee
          </Link>

          {/* Submission */}
          <span className="mobile-drawer__subheading">
            Submission
          </span>

          <Link to="/submission" className="mobile-drawer__link" onClick={closeMobile}>
            Submission Overview
          </Link>

          <Link to="/author-guidelines" className="mobile-drawer__link" onClick={closeMobile}>
            Author Guidelines
          </Link>

          <Link to="/camera-ready-submission" className="mobile-drawer__link" onClick={closeMobile}>
            Camera-Ready Submission
          </Link>

          <Link to="/author" className="mobile-drawer__link" onClick={closeMobile}>
            Author Portal & Lookup
          </Link>

          {/* Registration */}
          <span className="mobile-drawer__subheading">
            Registration & Travel
          </span>

          <Link to="/registration" className="mobile-drawer__link" onClick={closeMobile}>
            Registration & Fee Matrix
          </Link>

          <Link to="/accommodation" className="mobile-drawer__link" onClick={closeMobile}>
            Accommodation & Travel (Pune)
          </Link>

          <Link to="/contact" className="mobile-drawer__link" onClick={closeMobile}>
            Contact Us & Secretariat
          </Link>

          <Link
            to="/admin"
            className="mobile-drawer__link"
            onClick={closeMobile}
            style={{ color: 'var(--color-accent-gold)' }}
          >
            Admin Console (TPC & Finance)
          </Link>

        </nav>
      </aside>
    </>
  );
};
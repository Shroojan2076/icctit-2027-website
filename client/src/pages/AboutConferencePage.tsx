import React from 'react';
import { ArrowRight, CalendarDays, Cpu, Lightbulb, MapPin, MonitorSmartphone, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBootstrap } from '../api/client';

export const AboutConferencePage: React.FC = () => {
  const { data } = useBootstrap();
  const config = data.config;
  const tracks = data.tracks;

  const focusAreas = [
    {
      icon: <Cpu size={21} />,
      title: 'Consumer technologies',
      description: 'Explore intelligent devices, connected products, smart environments and the technologies shaping everyday experiences.'
    },
    {
      icon: <Lightbulb size={21} />,
      title: 'Research and innovation',
      description: 'Share emerging ideas across artificial intelligence, immersive systems, cybersecurity, smart engineering and related disciplines.'
    },
    {
      icon: <Users size={21} />,
      title: 'Innovation transfer',
      description: 'Encourage meaningful exchange between researchers, educators and industry, helping promising ideas move towards practical applications.'
    }
  ];

  return (
    <div>
      <section className="section section--dark" style={{ paddingBlock: 'var(--space-12)' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <span className="badge badge--warning" style={{ alignSelf: 'flex-start' }}>
            About the Conference · {config.shortName}
          </span>
          <h1 style={{ color: '#ffffff', fontSize: 'var(--text-4xl)', maxWidth: '900px', lineHeight: 1.15 }}>
            {config.conferenceName}
          </h1>
          <p style={{ color: 'var(--color-border-subtle)', maxWidth: '820px', fontSize: 'var(--text-lg)', lineHeight: 1.7 }}>
            A forum for ideas, research and collaboration at the intersection of consumer technologies and innovation transfer.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
            <span className="hero__pill"><CalendarDays size={15} />{config.conferenceDatesText}</span>
            <span className="hero__pill"><MapPin size={15} />VIT Pune, Bibwewadi Campus</span>
            <span className="hero__pill"><MonitorSmartphone size={15} />Hybrid mode</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
            <Link to="/call-for-papers" className="btn btn--gold">
              Explore the call for papers <ArrowRight size={15} />
            </Link>
            <Link to="/tracks" className="btn btn--outline">
              View research tracks
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge--primary">Conference overview</span>
            <h2 style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
              Connecting technology, research and real-world impact
            </h2>
            <p>
              {config.shortName} brings together researchers, academicians, practitioners and industry professionals to examine how advances in consumer technologies can create new opportunities, solve practical problems and support innovation across disciplines.
            </p>
          </div>

          <div className="policy-card" style={{ borderLeft: '4px solid var(--color-accent-gold)' }}>
            <div className="policy-card__header">
              <Lightbulb size={21} style={{ color: 'var(--color-accent-gold)' }} />
              <h3 className="policy-card__title">The idea behind ICCTIT</h3>
            </div>
            <div className="policy-card__body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p>
                Consumer technologies are evolving rapidly through intelligent software, connected devices, immersive experiences and advances in engineering. These developments create opportunities not only to develop new technologies, but also to translate research into solutions that can be adopted beyond the laboratory.
              </p>
              <p>
                The conference is designed as a meeting point for these conversations. It encourages the exchange of original research, interdisciplinary perspectives and practical experience, with innovation transfer as an important part of the journey from a promising idea to meaningful use.
              </p>
              <p>
                By bringing academic and industry communities into the same conversation, {config.shortName} aims to foster knowledge sharing, professional connections and future research collaborations.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-12)' }}>
            <div className="section-header" style={{ marginBottom: 'var(--space-6)' }}>
              <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy-950)' }}>
                What the conference brings together
              </h2>
              <p>Three connected dimensions shape the conference's scope and conversations.</p>
            </div>
            <div className="grid-3">
              {focusAreas.map((area) => (
                <article className="policy-card" key={area.title} style={{ marginBottom: 0 }}>
                  <div className="policy-card__header">
                    <span style={{ color: 'var(--color-ieee-blue)', display: 'inline-flex' }}>{area.icon}</span>
                    <h3 className="policy-card__title">{area.title}</h3>
                  </div>
                  <p className="policy-card__body">{area.description}</p>
                </article>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-12)' }}>
            <div className="section-header" style={{ marginBottom: 'var(--space-6)' }}>
              <span className="badge badge--primary">Research scope</span>
              <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
                Explore the technical themes
              </h2>
              <p>
                The conference programme is organised around the research tracks below. Visit the tracks page for the complete topics and submission information.
              </p>
            </div>
            <div className="grid-2">
              {tracks.map((track) => (
                <article className="policy-card" key={track.id} style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                    <span className="step-card__number">{String(track.trackNumber).padStart(2, '0')}</span>
                    <div>
                      <h3 className="policy-card__title" style={{ marginBottom: '10px' }}>{track.title}</h3>
                      <ul style={{ paddingLeft: '18px', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.7 }}>
                        {track.topics.map((topic) => <li key={topic.id}>{topic.topicText}</li>)}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div style={{ marginTop: 'var(--space-6)' }}>
              <Link to="/tracks" className="btn btn--primary">
                View all research tracks <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="policy-card" style={{ marginTop: 'var(--space-12)', borderLeft: '4px solid var(--color-ieee-blue)' }}>
            <div className="policy-card__header">
              <MonitorSmartphone size={21} style={{ color: 'var(--color-ieee-blue)' }} />
              <h2 className="policy-card__title">Join us at VIT Pune</h2>
            </div>
            <p className="policy-card__body" style={{ marginBottom: '16px' }}>
              {config.shortName} is scheduled for {config.conferenceDatesText} at Vishwakarma Institute of Technology, Pune, with participation in hybrid mode. We look forward to welcoming the research and professional community for thoughtful discussions and knowledge exchange.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <Link to="/accommodation" className="btn btn--outline" style={{ color: 'var(--color-ieee-blue)', borderColor: 'var(--color-ieee-blue)' }}>
                Venue and travel information
              </Link>
              <Link to="/contact" className="btn btn--outline" style={{ color: 'var(--color-ieee-blue)', borderColor: 'var(--color-ieee-blue)' }}>
                Contact the conference team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutConferencePage;

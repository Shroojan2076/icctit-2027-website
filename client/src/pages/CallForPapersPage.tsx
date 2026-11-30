import React from 'react';
import { ArrowRight, CalendarDays, ExternalLink, FileText, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBootstrap } from '../api/client';

export const CallForPapersPage: React.FC = () => {
  const { data } = useBootstrap();
  const { config, dates } = data;
  const paperDates = dates
    .filter((date) => date.category === 'PAPER' && date.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div>
      <section className="section section--dark" style={{ paddingBlock: 'var(--space-10)' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span className="badge badge--warning" style={{ alignSelf: 'flex-start' }}>
            {config.shortName} · Paper Submission
          </span>
          <h1 style={{ fontSize: 'var(--text-3xl)', color: '#ffffff' }}>
            Call for Papers
          </h1>
          <p style={{ color: 'var(--color-border-subtle)', maxWidth: '820px', fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
            Researchers, academicians and industry professionals are invited to submit original, unpublished research that advances consumer technologies and translates innovative ideas into practical impact.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '4px' }}>
            <a href={config.cmtSubmissionUrl || "/author-guidelines"} target="_blank" rel="noreferrer" className="btn btn--gold">
              <Send size={15} /> Submission Details <ExternalLink size={13} />
            </a>
            <Link to="/tracks" className="btn btn--outline">
              Explore Research Tracks <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge--primary">Invitation to authors</span>
            <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
              Share your research at {config.shortName}
            </h2>
            <p>
              The conference welcomes original contributions that address current research challenges, present meaningful technical advances, or demonstrate practical applications. Submissions should be relevant to the conference scope and prepared in accordance with the applicable author instructions.
            </p>
          </div>

          <div className="grid-2">
            <article className="policy-card" style={{ marginBottom: 0 }}>
              <div className="policy-card__header">
                <FileText size={21} style={{ color: 'var(--color-ieee-blue)' }} />
                <h3 className="policy-card__title">Before submitting</h3>
              </div>
              <ul style={{ paddingLeft: '20px', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.8 }}>
                <li>Prepare an original, unpublished manuscript.</li>
                <li>Ensure the paper is relevant to the conference scope.</li>
                <li>Follow the required manuscript format and author instructions.</li>
                <li>Submit your manuscript through the conference submission portal.</li>
              </ul>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
                <a href={config.cmtGuidelinesUrl} target="_blank" rel="noreferrer" className="btn btn--outline" style={{ color: 'var(--color-ieee-blue)', borderColor: 'var(--color-ieee-blue)' }}>
                  Submission guidelines <ExternalLink size={13} />
                </a>
                <a href={config.authorGuidelinesUrl} target="_blank" rel="noreferrer" className="btn btn--outline" style={{ color: 'var(--color-ieee-blue)', borderColor: 'var(--color-ieee-blue)' }}>
                  Author instructions <ExternalLink size={13} />
                </a>
              </div>
            </article>

            <article className="policy-card" style={{ marginBottom: 0 }}>
              <div className="policy-card__header">
                <CalendarDays size={21} style={{ color: 'var(--color-accent-gold)' }} />
                <h3 className="policy-card__title">Important paper dates</h3>
              </div>
              {paperDates.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {paperDates.map((date) => (
                    <div key={date.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <div>
                        <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--text-sm)', fontWeight: 700 }}>{date.label}</p>
                        {date.extendedText && <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)', marginTop: '3px' }}>{date.extendedText}</p>}
                      </div>
                      <span style={{ color: 'var(--color-ieee-blue)', fontSize: 'var(--text-sm)', fontWeight: 700, whiteSpace: 'nowrap' }}>{date.dateText}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="policy-card__body">Paper deadlines will be announced soon.</p>
              )}
            </article>
          </div>

          <div className="policy-card" style={{ marginTop: 'var(--space-8)', borderLeft: '4px solid var(--color-ieee-blue)' }}>
            <div className="policy-card__header">
              <FileText size={20} style={{ color: 'var(--color-ieee-blue)' }} />
              <h3 className="policy-card__title">Submission Platform</h3>
            </div>
            <p className="policy-card__body" style={{ fontStyle: 'italic' }}>
              The submission platform and submission link will be announced by the organizers.
            </p>
          </div>

          <div style={{ marginTop: 'var(--space-8)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <h3 style={{ color: 'var(--color-navy-950)', fontSize: 'var(--text-lg)', fontWeight: 700 }}>Find the right topic for your paper</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>Review the conference research tracks before preparing your submission.</p>
            </div>
            <Link to="/tracks" className="btn btn--primary">
              View research tracks <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CallForPapersPage;

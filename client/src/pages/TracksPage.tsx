import React from 'react';
import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBootstrap } from '../api/client';

export const TracksPage: React.FC = () => {
  const { data } = useBootstrap();
  const tracks = data.tracks;

  return (
    <div>
      <section className="section section--dark" style={{ paddingBlock: 'var(--space-10)' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span className="badge badge--warning" style={{ alignSelf: 'flex-start' }}>
            {data.config.shortName} · Research Tracks
          </span>
          <h1 style={{ fontSize: 'var(--text-3xl)', color: '#ffffff' }}>
            Conference Research Tracks
          </h1>
          <p style={{ color: 'var(--color-border-subtle)', maxWidth: '820px', fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
            Explore the technical themes covered by {data.config.shortName}. Authors are invited to submit original research aligned with one of the areas below.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '4px' }}>
            <Link to="/call-for-papers" className="btn btn--gold">
              Call for Papers <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge--primary">Technical scope</span>
            <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
              {tracks.length} research {tracks.length === 1 ? 'track' : 'tracks'}
            </h2>
            <p>
              Each track groups related topics to help authors identify the most relevant area for their work. The topics below are indicative areas within each track.
            </p>
          </div>

          {tracks.length > 0 ? (
            <div className="grid-2">
              {tracks.map((track) => (
                <article className="track-card" key={track.id}>
                  <div className="track-card__header">
                    <span className="track-card__number">
                      Track {String(track.trackNumber).padStart(2, '0')}
                    </span>
                    <span className="track-card__icon-wrapper" aria-hidden="true">
                      <BookOpen size={19} />
                    </span>
                  </div>
                  <h3 className="track-card__title">{track.title}</h3>
                  {track.topics.length > 0 && (
                    <ul className="track-card__topics" style={{ listStyle: 'none', padding: 0 }}>
                      {track.topics.map((topic) => (
                        <li className="track-card__topic-item" key={topic.id}>
                          <span className="track-card__topic-bullet">›</span>
                          <span>{topic.topicText}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="policy-card">
              <p className="policy-card__body">Research track information is currently unavailable. Please check back later.</p>
            </div>
          )}

          <div className="policy-card" style={{ marginTop: 'var(--space-10)', borderLeft: '4px solid var(--color-ieee-blue)' }}>
            <div className="policy-card__header">
              <FileText size={20} style={{ color: 'var(--color-ieee-blue)' }} />
              <h3 className="policy-card__title">Ready to submit your research?</h3>
            </div>
            <p className="policy-card__body" style={{ marginBottom: '16px' }}>
              Review the submission instructions, important paper deadlines and manuscript requirements on the Call for Papers page before submitting.
            </p>
            <Link to="/call-for-papers" className="btn btn--primary">
              View Call for Papers <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TracksPage;

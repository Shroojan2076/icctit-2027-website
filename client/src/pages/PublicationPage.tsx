import React from 'react';
import { Link } from 'react-router-dom';

export const PublicationPage: React.FC = () => (
  <div className="section">
    <div className="container">
      <div className="section-header">
        <h1 style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
          Publication Information
        </h1>
        <p style={{ fontWeight: 700 }}>
          Publication and indexing arrangements for ICCTIT 2027 will be announced by the organizers.
        </p>
      </div>
      <div className="policy-card publication-summary">
        <div className="policy-card__header">
          <h2 className="policy-card__title">ICCTIT 2027 — Publication Updates</h2>
        </div>
        <div className="policy-card__body">
          <p>
            The International Conference on Consumer Technologies and Innovation Transfer (ICCTIT 2027)
            will take place from 29–31 July 2027 at Vishwakarma Institute of Technology, Pune.
          </p>
          <p>
            The publication venue, indexing status, manuscript template, page limits, copyright process,
            and presentation requirements will be communicated in the official call for papers and author instructions.
            No indexing or publication guarantee is stated here.
          </p>
        </div>
      </div>
      <div className="grid-2 publication-guidelines" style={{ gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
        <div className="policy-card publication-guidelines__card">
          <div className="policy-card__header"><h3 className="policy-card__title">Research Scope</h3></div>
          <p className="policy-card__body">Submissions should align with one or more of the five ICCTIT 2027 conference tracks.</p>
        </div>
        <div className="policy-card publication-guidelines__card">
          <div className="policy-card__header"><h3 className="policy-card__title">Author Instructions</h3></div>
          <p className="policy-card__body">Formatting, submission platform, review, and camera-ready requirements will be published when confirmed.</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <Link to="/call-for-papers" className="btn btn--primary"><span>Call for Papers</span></Link>
        <Link to="/author-guidelines" className="btn btn--outline" style={{ color: 'var(--color-navy-900)', borderColor: 'var(--color-border-strong)' }}><span>Author Guidelines</span></Link>
      </div>
    </div>
  </div>
);

export default PublicationPage;

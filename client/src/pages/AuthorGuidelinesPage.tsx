import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Info } from 'lucide-react';

export const AuthorGuidelinesPage: React.FC = () => (
  <div className="section">
    <div className="container">
      <div className="section-header">
        <span className="badge badge--primary">ICCTIT 2027</span>
        <h1 style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
          Author Submission & Formatting Guidelines
        </h1>
        <p>Prepare your research for the International Conference on Consumer Technologies and Innovation Transfer.</p>
      </div>
      <div className="policy-card" style={{ borderLeft: '4px solid var(--color-ieee-blue)', marginBottom: 'var(--space-8)' }}>
        <div className="policy-card__header">
          <FileText size={24} style={{ color: 'var(--color-ieee-blue)' }} />
          <h2 className="policy-card__title">Author Instructions — To Be Announced</h2>
        </div>
        <div className="policy-card__body">
          <p>
            The submission platform, manuscript template, page limits, file formats, review model,
            originality checks, author-affiliation format, copyright process, and paper deadlines
            will be published by the organizers once confirmed.
          </p>
        </div>
      </div>
      <div className="alert-box alert-box--info" style={{ marginBottom: 'var(--space-8)' }}>
        <Info size={20} />
        <div>
          <strong>Conference scope</strong>
          <p>Authors should review the five ICCTIT 2027 research tracks and select the closest fit for their work.</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <Link to="/tracks" className="btn btn--primary">View Research Tracks</Link>
        <Link to="/call-for-papers" className="btn btn--outline">Call for Papers</Link>
      </div>
    </div>
  </div>
);

export default AuthorGuidelinesPage;

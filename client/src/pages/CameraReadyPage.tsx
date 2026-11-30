import React from 'react';
import { Info } from 'lucide-react';

export const CameraReadyPage: React.FC = () => (
  <div className="section">
    <div className="container">
      <div className="section-header">
        <span className="badge badge--primary">ICCTIT 2027</span>
        <h1 style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
          Camera-Ready Manuscript Submission
        </h1>
        <p>Camera-ready submission instructions will be published after the review and publication process is confirmed.</p>
      </div>
      <div className="policy-card" style={{ borderLeft: '4px solid var(--color-ieee-blue)' }}>
        <div className="policy-card__header">
          <Info size={22} style={{ color: 'var(--color-ieee-blue)' }} />
          <h2 className="policy-card__title">Submission Instructions — To Be Announced</h2>
        </div>
        <div className="policy-card__body">
          <p>
            The camera-ready deadline, submission platform, required files, archive naming convention,
            manuscript length, formatting, similarity checks, and copyright requirements have not yet
            been provided. The upload portal will be enabled when the official instructions are available.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default CameraReadyPage;

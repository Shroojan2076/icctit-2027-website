import React from 'react';
import { VitLogo, BractLogo, IeeeLogo } from './LogoSvg';

interface InstitutionalHeaderProps {
  conferenceName?: string;
  shortName?: string;
  ieeeRecordNumber?: string;
  isbn?: string;
  instituteName?: string;
  instituteSubtitle?: string;
}

export const InstitutionalHeader: React.FC<InstitutionalHeaderProps> = ({
  conferenceName = "International Conference on Consumer Technologies and Innovation Transfer",
  shortName = 'ICCTIT 2027',
  ieeeRecordNumber = '67723',
  isbn = '979-8-3315-8953-0',
  instituteSubtitle = "Hosted by BRACT's Vishwakarma Institute of Technology, Pune (Autonomous Institute Affiliated to Savitribai Phule Pune University · NAAC 'A++' Accredited)"
}) => {
  return (
    <header className="brand-header">
      <div className="container brand-header__grid">
        {/* Left Logo Cluster: VIT Pune (New header logo) */}
        <div className="brand-header__logo-left">
          <div className="brand-header__logo-card brand-header__logo-card--light">
            <VitLogo src="/vit-header-logo.png" className="h-14 w-auto" />
          </div>
          {/* <div className="brand-header__logo-card brand-header__logo-card--light">
            <BractLogo className="h-9 w-auto" />
          </div> */}
        </div>

        {/* Center Title Stack */}
        <div className="brand-header__title-stack">
          <h1 className="brand-header__title">
            {conferenceName}
          </h1>

          <div className="brand-header__short-name">
            ({shortName})
          </div>

          <div className="brand-header__overline">
            <span>IEEE Conference Record #{ieeeRecordNumber}</span>
            <span>·</span>
            <span>ISBN: {isbn}</span>
          </div>

          <div className="brand-header__divider" aria-hidden="true" />

          <p className="brand-header__subtitle">
            {instituteSubtitle}
          </p>
        </div>

        {/* Right Logo Cluster: IEEE & IEEE Pune Section */}
        <div className="brand-header__logo-right">
          <div className="brand-header__logo-card brand-header__logo-card--light">
            <IeeeLogo className="h-14 w-auto" />
          </div>
        </div>
      </div>
    </header>
  );
};

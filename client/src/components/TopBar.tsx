import React from 'react';
import { Calendar, ExternalLink } from 'lucide-react';

interface TopBarProps {
  ieeeRecordNumber?: string;
  isbn?: string;
  datesText?: string;
  contactEmail?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  ieeeRecordNumber = '',
  isbn = '',
  datesText = '29–31 July 2027 · VIT, Pune',
  contactEmail = ''
}) => {
  return (
    <div className="topbar">
      <div className="container topbar__container">
        <div className="topbar__left">
          <a
            href="https://www.vit.edu"
            target="_blank"
            rel="noreferrer"
            className="topbar__link"
          >
            <span>vit.edu</span>
            <ExternalLink size={11} />
          </a>
        </div>
        <div className="topbar__right">
          <span className="topbar__link">
            <Calendar size={13} />
            <span>{datesText}</span>
          </span>

        </div>
      </div>
    </div>
  );
};

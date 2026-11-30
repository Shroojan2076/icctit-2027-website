import React, { useState } from 'react';
import { CreditCard, Info } from 'lucide-react';
import { useBootstrap } from '../api/client';
import { RegistrationModal } from '../components/RegistrationModal';

const getCategoryKey = (tier: { participantType: string; isIeeeMember: boolean }) => {
  if (tier.participantType === 'STUDENT') return tier.isIeeeMember ? 'STUDENT_IEEE' : 'STUDENT_NON_IEEE';
  if (tier.participantType === 'PROFESSIONAL') return tier.isIeeeMember ? 'PROFESSIONAL_IEEE' : 'PROFESSIONAL_NON_IEEE';
  return 'ATTENDEE';
};

export const RegistrationPage: React.FC = () => {
  const { data } = useBootstrap();
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('STUDENT_IEEE');

  const openRegistration = (category: string) => {
    setSelectedCategory(category);
    setRegistrationModalOpen(true);
  };

  return (
    <div className="section">
      <div className="container">
        <div className="section-header">
          <span className="badge badge--primary">ICCTIT 2027</span>
          <h1 style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-navy-950)', marginTop: '8px' }}>
            Registration
          </h1>
          <p>
            Choose the applicable registration category for the International Conference on Consumer Technologies and Innovation Transfer.
          </p>
        </div>

        <div className="policy-card" style={{ marginBottom: 'var(--space-8)' }}>
          <div className="policy-card__header">
            <CreditCard size={24} style={{ color: 'var(--color-ieee-blue)' }} />
            <h2 className="policy-card__title">Registration Fee Schedule</h2>
          </div>
          <div style={{ overflowX: 'auto', marginBlock: 'var(--space-4)' }}>
            <table className="fee-table">
              <thead>
                <tr>
                  <th>Registration Category</th>
                  <th style={{ textAlign: 'center' }}>Fee (INR)</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.registrationTiers.map((tier) => (
                  <tr key={tier.id}>
                    <td><strong>{tier.memberCategory}</strong></td>
                    <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 800 }}>
                      ₹{tier.indianBaseFeeInr.toLocaleString('en-IN')}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="btn btn--primary"
                        style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                        onClick={() => openRegistration(getCategoryKey(tier))}
                      >
                        Register Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="policy-card__body">
            The amounts above are the published registration fees. Tax treatment, payment channels, refund terms, and any additional charges will be confirmed by the organizers before registration opens.
          </p>
        </div>

        <div className="alert-box alert-box--info" style={{ marginBottom: 'var(--space-8)' }}>
          <Info size={20} style={{ flexShrink: 0 }} />
          <div>
            <strong>Registration instructions</strong>
            <p>Registration opening date, payment process, required documents, and participant policies will be announced separately.</p>
          </div>
        </div>

        <RegistrationModal
          isOpen={registrationModalOpen}
          onClose={() => setRegistrationModalOpen(false)}
          defaultCategory={selectedCategory}
        />
      </div>
    </div>
  );
};

export default RegistrationPage;

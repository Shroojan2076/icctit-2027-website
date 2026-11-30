import React, { useState } from 'react';
import {
  CreditCard,
  ExternalLink,
  AlertCircle,
  FileCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  UserCheck,
  ShieldCheck,
  Building,
  LogIn,
  Info,
  FileText,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useBootstrap } from '../api/client';
import { RegistrationModal } from '../components/RegistrationModal';

export const RegistrationPage: React.FC = () => {
  const { data } = useBootstrap();
  const tiers = data.registrationTiers;
  const config = data.config;

  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('PROFESSIONAL_IEEE');
  const [vierpTab, setVierpTab] = useState<'INTERNAL' | 'EXTERNAL'>('INTERNAL');

  // Accordion open/close state for all 14 policies
  const [openAccordions, setOpenAccordions] = useState<{ [key: number]: boolean }>({
    1: true,
    2: false,
    3: false,
    4: true, // No-show policy open by default
    5: false,
    6: false,
    7: false,
    8: false,
    9: false,
    10: false,
    11: false,
    12: false,
    13: false,
    14: false
  });

  const toggleAccordion = (id: number) => {
    setOpenAccordions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const openRegistrationForCategory = (categoryKey: string) => {
    setSelectedCategory(categoryKey);
    setRegistrationModalOpen(true);
  };

  // 14 ICBDS Policies Definition
  const policies = [
    { id: 1, title: '1. Registration Categories and Fees', content: 'ICCTIT 2027 registration categories and INR fees are: IEEE Student ₹5,500; Non-IEEE Student ₹6,000; IEEE Academic Professional ₹6,500; Non-IEEE Academic Professional ₹7,000; Industry ₹9,000.' },
    { id: 2, title: '2. Conference Dates', content: 'ICCTIT 2027 will be held from 29–31 July 2027 at Vishwakarma Institute of Technology, Pune.' },
    { id: 3, title: '3. Paper Submission', content: 'Submission platform, manuscript format, page limits, review process, and paper deadlines will be announced in the official Call for Papers and author instructions.' },
    { id: 4, title: '4. Presentation and Publication', content: 'Presentation format, publication venue, indexing status, and copyright requirements will be communicated by the organizers when confirmed.' },
    { id: 5, title: '5. Payment, Taxes, and Refunds', content: 'Payment channels, tax treatment, refund rules, and any additional charges will be published before registration opens. No additional fees are implied by the five registration amounts listed above.' }
  ];

  // 8-Step Stepper Definitions
  const steps = [
    { num: 1, title: 'Choose Category', desc: 'Select appropriate IEEE or Non-Member category based on credentials.' },
    { num: 2, title: 'Enter Paper ID', desc: 'Provide Microsoft CMT Paper ID, paper title, and registrant details.' },
    { num: 3, title: 'Review Registration Fees', desc: 'Review the published registration fee for your category.' },
    { num: 4, title: 'Accept Policies', desc: 'Acknowledge the IEEE No-Show Policy and Registration Declaration.' },
    { num: 5, title: 'Execute Payment', desc: 'Pay securely via integrated Razorpay gateway or VIT VIERP portal.' },
    { num: 6, title: 'Download Invoice', desc: 'Save your payment confirmation receipt.' },
    { num: 7, title: 'Email Notification', desc: 'Receive your registration confirmation and delegate pass in email.' },
    { num: 8, title: 'Secretariat Support', desc: 'Contact finance desk if receipt is not reconciled within 48 hours.' }
  ];

  return (
    <div>
      {/* Banner */}
      <section className="section section--dark" style={{ paddingBlock: 'var(--space-10)' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* <span className="badge badge--primary" style={{ alignSelf: 'flex-start' }}>
            ICCTIT 2027 Registration Portal
          </span> */}
          <h1 style={{ fontSize: 'var(--text-3xl)', color: '#ffffff' }}>
            Conference Registration & Fee Matrix
          </h1>
          <p style={{ color: 'var(--color-border-subtle)', maxWidth: '820px', fontSize: 'var(--text-base)' }}>
            Welcome to the official registration portal for ICCTIT 2027. Register your accepted paper or attendee pass through the integrated Razorpay checkout or via VIT Pune vierp portal.
          </p>

          <div style={{ marginTop: '8px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => openRegistrationForCategory('PROFESSIONAL_IEEE')}
              className="btn btn--gold"
            >
              <CreditCard size={15} />
              <span>Register Online via Razorpay</span>
            </button>
            <a href="#vierp-instructions" className="btn btn--outline">
              <span>VIERP ERP Payment Instructions</span>
            </a>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingBlock: 'var(--space-10)' }}>
        {/* 1. Official Registration Fee Schedule Table */}
        <div className="policy-card" style={{ marginBottom: 'var(--space-8)' }}>
          <div className="policy-card__header">
            <CreditCard size={24} style={{ color: 'var(--color-ieee-blue)' }} />
            <div>
              <h2 className="policy-card__title">
                Registration Fee Schedule
              </h2>
              {/* <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                Published registration fees (INR)
              </span> */}
            </div>
          </div>

          <div style={{ overflowX: 'auto', marginBlock: 'var(--space-4)' }}>
            <table className="fee-table">
              <thead>
                <tr>
                  <th>Member Category</th>
                  <th style={{ textAlign: 'center' }}>Indian Base Fee</th>
                  <th style={{ textAlign: 'center' }}>GST (not specified)</th>
                  <th style={{ textAlign: 'center' }}>Total Indian Fee</th>
                  <th style={{ textAlign: 'center' }}>Foreign Author Fee</th>
                  <th style={{ textAlign: 'center' }}></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Non-IEEE Academic Professional</strong>
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>₹7,000</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 800, color: 'var(--color-navy-950)' }}>₹7,000</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 700, color: 'var(--color-emerald-600)' }}>—</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => openRegistrationForCategory('PROFESSIONAL_NON_IEEE')}
                      className="btn btn--primary"
                      style={{ fontSize: '0.75rem', padding: '4px 6px' }}
                    >
                      Register Now
                    </button>
                  </td>
                </tr>

                <tr style={{ backgroundColor: 'var(--color-ieee-blue-light)' }}>
                  <td>
                    <strong>IEEE Academic Professional</strong>
                    <span className="badge badge--primary" style={{ marginLeft: '8px', fontSize: '0.65rem' }}>IEEE Discount</span>
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>₹6,500</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 800, color: 'var(--color-ieee-blue)' }}>₹6,500</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 700, color: 'var(--color-emerald-600)' }}>—</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => openRegistrationForCategory('PROFESSIONAL_IEEE')}
                      className="btn btn--gold"
                      style={{ fontSize: '0.75rem', padding: '4px 6px' }}
                    >
                      Register Now
                    </button>
                  </td>
                </tr>

                <tr>
                  <td>
                    <strong>Non-IEEE Student</strong>
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>₹6,000</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 800, color: 'var(--color-navy-950)' }}>₹6,000</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 700, color: 'var(--color-emerald-600)' }}>—</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => openRegistrationForCategory('STUDENT_NON_IEEE')}
                      className="btn btn--primary"
                      style={{ fontSize: '0.75rem', padding: '4px 6px' }}
                    >
                      Register Now
                    </button>
                  </td>
                </tr>

                <tr style={{ backgroundColor: 'var(--color-ieee-blue-light)' }}>
                  <td>
                    <strong>IEEE Student</strong>
                    <span className="badge badge--primary" style={{ marginLeft: '8px', fontSize: '0.65rem' }}>IEEE Student Discount</span>
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>₹5,500</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 800, color: 'var(--color-ieee-blue)' }}>₹5,500</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 700, color: 'var(--color-emerald-600)' }}>—</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => openRegistrationForCategory('STUDENT_IEEE')}
                      className="btn btn--gold"
                      style={{ fontSize: '0.75rem', padding: '4px 6px' }}
                    >
                      Register Now
                    </button>
                  </td>
                </tr>

                <tr>
                  <td>
                    <strong>Industry</strong>
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>₹9,000</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 800, color: 'var(--color-navy-950)' }}>₹9,000</td>
                  <td style={{ textAlign: 'center', fontFamily: "'Inter', sans-serif", fontWeight: 700, color: 'var(--color-emerald-600)' }}>—</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => openRegistrationForCategory('ATTENDEE')}
                      className="btn btn--primary"
                      style={{ fontSize: '0.75rem', padding: '4px 6px' }}
                    >
                      Register Now
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Co-Author Callout Banner */}
          <div className="alert-box alert-box--warning" style={{ marginTop: '16px', marginBottom: 0 }}>
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <div>
              <strong>Accompanying Co-Author Add-On Rule:</strong> No separate co-author add-on fee has been specified.
            </div>
          </div>
        </div>

        {/* 2. 8-Step Visual Registration Process Stepper */}
        <div style={{ marginBottom: 'var(--space-10)' }}>
          <div className="section-header" style={{ marginBottom: 'var(--space-4)' }}>
            {/* <span className="badge badge--primary">Step-by-Step Guide</span> */}
            <h3 style={{ fontSize: 'var(--text-xl)', color: 'var(--color-navy-950)' }}>
              8-Step Registration Workflow
            </h3>
          </div>

          <div className="stepper">
            {steps.map(step => (
              <div key={step.num} className="step-card">
                <div className="step-card__number">{step.num}</div>
                <div className="step-card__content">
                  <h4>{step.title}</h4>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Official VIT Pune VIERP ERP Portal Instructions */}
        <div id="vierp-instructions" className="policy-card" style={{ marginBottom: 'var(--space-10)', borderLeft: '4px solid var(--color-emerald-600)' }}>
          <div className="policy-card__header">
            <Building size={24} style={{ color: 'var(--color-emerald-600)' }} />
            <div>
              <h3 className="policy-card__title">
                Official VIT Pune VIERP ERP Payment Instructions (Paytm Gateway)
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                VIT ERP payment details are subject to confirmation.
              </span>
            </div>
          </div>

          {/* Tab Selector */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '8px' }}>
            <button
              type="button"
              onClick={() => setVierpTab('INTERNAL')}
              className={`btn ${vierpTab === 'INTERNAL' ? 'btn--primary' : 'btn--outline'}`}
              style={{
                fontSize: '0.78rem',
                padding: '6px 14px',
                ...(vierpTab !== 'INTERNAL' ? { color: 'var(--color-navy-900)', borderColor: 'var(--color-border-strong)' } : {})
              }}
            >
              <span>For VIT Students / Internal Participants</span>
            </button>
            <button
              type="button"
              onClick={() => setVierpTab('EXTERNAL')}
              className={`btn ${vierpTab === 'EXTERNAL' ? 'btn--primary' : 'btn--outline'}`}
              style={{
                fontSize: '0.78rem',
                padding: '6px 14px',
                ...(vierpTab !== 'EXTERNAL' ? { color: 'var(--color-navy-900)', borderColor: 'var(--color-border-strong)' } : {})
              }}
            >
              <span>For External Students / Delegates</span>
            </button>
          </div>

          {/* Tab 1: VIT Internal Students */}
          {vierpTab === 'INTERNAL' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              <p>
                <strong>Step 1:</strong> Log in to the VIT Learner portal at{' '}
                <a href="https://learner.vierp.in" target="_blank" rel="noreferrer" style={{ color: 'var(--color-ieee-blue)', fontWeight: 700 }}>
                  https://learner.vierp.in
                </a>{' '}
                using your <strong>PRN No.</strong> as both username and password.
              </p>
              <p>
                <strong>Step 2:</strong> Click on the <strong>'Event'</strong> tab on the left navigation panel.
              </p>
              <p>
                <strong>Step 3:</strong> Select <strong>Organizing Institute: VIT, Pune</strong>.
              </p>
              <p>
                <strong>Step 4:</strong> Select <strong>Event: ICCTIT 2027</strong>.
              </p>
              <p>
                <strong>Step 5:</strong> Click on <strong>Pay Fees</strong>.
              </p>
              <p>
                <strong>Step 6:</strong> Select Payment Gateway <strong>PAYTM</strong> and complete your payment.
              </p>
              <p>
                <strong>Step 7:</strong> Save your Paytm transaction receipt and log it in the Author Portal for pass issuance.
              </p>
              <div style={{ marginTop: '12px' }}>
                <a
                  href="https://learner.vierp.in"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary"
                  style={{ fontSize: '0.8rem', padding: '8px 16px' }}
                >
                  <LogIn size={14} />
                  <span>Open VIERP Student Portal</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ) : (
            /* Tab 2: External Delegates */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              <p>
                <strong>Step 1:</strong> Go to{' '}
                <a href="https://learner.vierp.in/events" target="_blank" rel="noreferrer" style={{ color: 'var(--color-ieee-blue)', fontWeight: 700 }}>
                  https://learner.vierp.in/events
                </a>.
              </p>
              <p>
                <strong>Step 2:</strong> Click on <strong>Signup</strong> and sign in using your Gmail account.
              </p>
              <p>
                <strong>Step 3:</strong> Navigate to the <strong>'Pay Event Fees'</strong> tab.
              </p>
              <p>
                <strong>Step 4:</strong> Choose Organizing Institute: <strong>VIT, Pune</strong>.
              </p>
              <p>
                <strong>Step 5:</strong> Choose Event: <strong>ICCTIT 2027</strong>.
              </p>
              <p>
                <strong>Step 6:</strong> Click on <strong>Pay Fees</strong>, select <strong>PAYTM</strong>, and complete transaction.
              </p>
              <div style={{ marginTop: '12px' }}>
                <a
                  href="https://learner.vierp.in/events"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary"
                  style={{ fontSize: '0.8rem', padding: '8px 16px' }}
                >
                  <LogIn size={14} />
                  <span>Open VIERP External Events Portal</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* 4. All ICCTIT 2027 Registration Policies */}
        <div>
          <div className="section-header" style={{ marginBottom: 'var(--space-6)' }}>
            {/* <span className="badge badge--warning">IEEE Compliance & Institutional Regulations</span> */}
            <h3 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-navy-950)' }}>
              Registration Policies
            </h3>
            {/* <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              Please review all official policies governing author registration, no-shows, the designated publication venue submission, taxes, and code of conduct.
            </p> */}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {policies.map(p => {
              const isOpen = openAccordions[p.id];
              return (
                <div key={p.id} className="accordion">
                  <button
                    type="button"
                    className="accordion__header"
                    onClick={() => toggleAccordion(p.id)}
                    aria-expanded={isOpen}
                  >
                    <span>{p.title}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && (
                    <div className="accordion__body">
                      {p.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick In-App Registration & Tax Calculation Modal */}
      <RegistrationModal
        isOpen={registrationModalOpen}
        onClose={() => setRegistrationModalOpen(false)}
        defaultCategory={selectedCategory}
      />
    </div>
  );
};

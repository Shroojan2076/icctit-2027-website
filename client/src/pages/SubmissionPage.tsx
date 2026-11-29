import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBootstrap } from '../api/client';
import './SubmissionPage.css';

const IEEE_TEMPLATE_URL = 'https://www.ieee.org/conferences/publishing/templates.html';

const faqs = [
  {
    question: 'Where do I submit my research paper?',
    answer: 'Initial research paper submissions are handled through the official Microsoft CMT conference portal. Use the submission link on this page to open the conference workspace.'
  },
  {
    question: 'Can I upload my paper directly to this website?',
    answer: 'No. This page provides conference information and author guidance. Manuscript uploads and submission management are handled through the official CMT portal.'
  },
  {
    question: 'Where can I find the complete author instructions?',
    answer: 'The Author Guidelines page contains the detailed manuscript preparation requirements. Please review it before submitting your paper.'
  },
  {
    question: 'How can I track my paper status?',
    answer: 'Sign in to the Microsoft CMT account used for submission to view the paper status and any review-related notifications.'
  },
  {
    question: 'What happens after my paper is accepted?',
    answer: 'Accepted authors should follow the camera-ready instructions and complete the applicable author registration requirements before the relevant deadlines.'
  },
  {
    question: 'Where can I find the paper templates?',
    answer: 'The Word and LaTeX template resources are linked in the Paper Templates section of this page.'
  }
];

export const SubmissionPage: React.FC = () => {
  const { data } = useBootstrap();
  const config = data.config;
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const cmtUrl = config.cmtSubmissionUrl || config.cmtGuidelinesUrl;
  const activeDates = [...(data.dates || [])]
    .filter((date) => date.isActive && date.category !== 'CONFERENCE')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="submission-page">
      <section className="hero" id="home">
        <div className="container">
          <div className="hero-content">
            <span className="hero-tag">{config.shortName} · AUTHORS</span>
            <h1>Paper <span>Submission</span></h1>
            <p>
              Researchers, academicians, and industry professionals are invited to share
              their original research and technical contributions at {config.conferenceName}.
              Please review the conference author instructions and submit your manuscript
              through the official Microsoft CMT portal.
            </p>
            <div className="hero-buttons">
              {cmtUrl ? (
                <a href={cmtUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                  Submit Paper on Microsoft CMT ↗
                </a>
              ) : (
                <span className="btn btn-gold" aria-disabled="true">CMT submission link unavailable</span>
              )}
              <a href="#guidelines" className="btn btn-outline">Explore Guidelines ↓</a>
            </div>
            <div className="hero-note">
              All initial paper submissions are managed through the official Microsoft CMT portal.
            </div>
          </div>
        </div>
      </section>

      <section id="conference">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Conference Information</span>
            <h2>About {config.shortName}</h2>
            <p>Essential conference information for authors preparing their research contributions.</p>
          </div>
          <div className="info-grid">
            <div className="info-card">
              <div className="info-icon">📅</div>
              <h3>Conference Dates</h3>
              <p>{config.conferenceDatesText || 'Please refer to the latest conference schedule.'}</p>
            </div>
            <div className="info-card">
              <div className="info-icon">📍</div>
              <h3>Host Institution</h3>
              <p>{config.instituteName || 'Please refer to the conference website for venue information.'}</p>
            </div>
            <div className="info-card">
              <div className="info-icon">💡</div>
              <h3>Conference</h3>
              <p>{config.conferenceName}</p>
            </div>
            <div className="info-card">
              <div className="info-icon">📚</div>
              <h3>Publication</h3>
              <p>View the conference publication and indexing information.</p>
              <Link to="/publication" className="template-link">Publication details →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="light-section" id="guidelines">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Before You Submit</span>
            <h2>Submission Guidelines</h2>
            <p>Review the key requirements and consult the complete Author Guidelines before uploading your manuscript.</p>
          </div>
          <div className="guidelines-grid">
            <div className="guideline-card"><div className="check-icon">✓</div><div><h3>Paper Length</h3><p>Follow the page limit and manuscript requirements stated in the official Author Guidelines.</p></div></div>
            <div className="guideline-card"><div className="check-icon">✓</div><div><h3>IEEE Formatting</h3><p>Use the prescribed conference paper format and the appropriate IEEE manuscript template.</p></div></div>
            <div className="guideline-card"><div className="check-icon">✓</div><div><h3>Original Research</h3><p>Submit original work and ensure that the manuscript complies with the conference's publication policies.</p></div></div>
            <div className="guideline-card"><div className="check-icon">✓</div><div><h3>Similarity Policy</h3><p>Meet the originality and similarity requirements specified in the official author instructions.</p></div></div>
            <div className="guideline-card"><div className="check-icon">✓</div><div><h3>Manuscript Preparation</h3><p>Check references, figures, tables, author details, and formatting before final submission.</p></div></div>
            <div className="guideline-card"><div className="check-icon">✓</div><div><h3>Submission Requirements</h3><p>Follow the conference's instructions for manuscript details and submission through CMT.</p></div></div>
          </div>
          <div className="notice">
            <strong>Important:</strong> The detailed page limits, formatting rules, and submission policies are maintained on the
            {' '}<Link to="/author-guidelines" className="template-link">complete Author Guidelines page</Link>.
          </div>
        </div>
      </section>

      <section id="process">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">How It Works</span>
            <h2>Paper Submission Process</h2>
            <p>Complete your initial research paper submission through the official Microsoft CMT portal.</p>
          </div>
          <div className="process-grid">
            <div className="process-card"><div className="step-number">01</div><h3>Prepare Your Manuscript</h3><p>Read the Author Guidelines and prepare your original research paper using the prescribed template.</p></div>
            <div className="process-card"><div className="step-number">02</div><h3>Submit Through Microsoft CMT</h3><p>Sign in to CMT, enter the required paper details, and upload the manuscript to the conference workspace.</p></div>
            <div className="process-card"><div className="step-number">03</div><h3>Track Your Submission</h3><p>Use your CMT account to monitor the submission status and receive review notifications.</p></div>
          </div>
          <div className="process-action">
            {cmtUrl && <a href={cmtUrl} target="_blank" rel="noopener noreferrer" className="btn btn-blue">Go to Microsoft CMT ↗</a>}
          </div>
        </div>
      </section>

      <section className="light-section" id="templates">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Manuscript Preparation</span>
            <h2>Paper Templates</h2>
            <p>Use the appropriate manuscript template while preparing your paper.</p>
          </div>
          <div className="template-grid">
            <div className="template-card"><div className="template-icon">📄</div><h3>IEEE Word Template</h3><p>Access the official IEEE conference paper template in Microsoft Word format.</p><a href={IEEE_TEMPLATE_URL} target="_blank" rel="noopener noreferrer" className="template-link">Download Word Template ↗</a></div>
            <div className="template-card"><div className="template-icon">📝</div><h3>IEEE LaTeX Template</h3><p>Access the IEEE LaTeX template and formatting resources.</p><a href={IEEE_TEMPLATE_URL} target="_blank" rel="noopener noreferrer" className="template-link">Download LaTeX Template ↗</a></div>
          </div>
        </div>
      </section>

      <section id="dates">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Conference Schedule</span>
            <h2>Important Dates</h2>
            <p>Dates shown here are loaded from the conference's current schedule.</p>
          </div>
          <div className="date-list">
            {activeDates.map((date) => (
              <div className="date-item" key={date.id}>
                <h3>{date.label}</h3>
                <span>{date.dateText}</span>
              </div>
            ))}
            <div className="date-item">
              <h3>Conference Dates</h3>
              <span>{config.conferenceDatesText || 'To be announced'}</span>
            </div>
            {activeDates.length === 0 && (
              <p className="date-empty">No active milestone dates have been published yet.</p>
            )}
          </div>
        </div>
      </section>

      <section id="review">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Evaluation</span>
            <h2>Review & Acceptance Process</h2>
            <p>Understand the general steps after submitting a research paper.</p>
          </div>
          <div className="review-box">
            <h3>Peer Review and Evaluation</h3>
            <p>Submitted manuscripts are evaluated through the conference's review process. Authors should monitor CMT for review updates and any instructions from the Technical Program Committee.</p>
            <br />
            <h3>Acceptance Notification</h3>
            <p>Authors are informed of the review outcome through the official communication channel. Accepted authors should then follow the camera-ready and registration instructions.</p>
          </div>
        </div>
      </section>

      <section className="light-section" id="camera-ready">
        <div className="container">
          <div className="feature-box">
            <div className="feature-content">
              <span className="eyebrow">After Acceptance</span>
              <h3>Camera-Ready Submission</h3>
              <p>Prepare the final manuscript by addressing reviewer comments and following the conference's camera-ready submission instructions.</p>
            </div>
            <Link to="/camera-ready-submission" className="btn btn-blue">Camera-Ready Guidelines →</Link>
          </div>
        </div>
      </section>

      <section id="registration">
        <div className="container">
          <div className="feature-box">
            <div className="feature-content">
              <span className="eyebrow">For Accepted Authors</span>
              <h3>Author Registration</h3>
              <p>Review the applicable registration categories, fees, payment instructions, and paper presentation requirements.</p>
            </div>
            <Link to="/registration" className="btn btn-blue">View Registration Details →</Link>
          </div>
        </div>
      </section>

      <section className="light-section" id="faq">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">Help Centre</span>
            <h2>Frequently Asked Questions</h2>
            <p>Find answers to common questions about the paper submission process.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div className={openFaq === index ? 'faq-item open' : 'faq-item'} key={faq.question}>
                <button type="button" className="faq-question" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}>
                  {faq.question}<span className="arrow">⌄</span>
                </button>
                <div className="faq-answer">{faq.answer}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="container">
          <div className="contact-box">
            <span className="eyebrow">Need Assistance?</span>
            <h3>Contact the Organizing Committee</h3>
            <p>For conference-related submission questions, please contact the organizing team.</p>
            <a href={config.contactEmail ? 'mailto:' + config.contactEmail : '/contact'} className="btn btn-blue">✉ Contact Conference Team</a>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="container">
          <h2>Ready to Share Your Research?</h2>
          <p>Be a part of {config.shortName}. Submit your original research contribution through the official Microsoft CMT conference portal.</p>
          {cmtUrl && <a href={cmtUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold">Submit Paper on Microsoft CMT ↗</a>}
          <div className="hero-note">All initial paper submissions are managed through Microsoft CMT.</div>
        </div>
      </section>
    </div>
  );
};

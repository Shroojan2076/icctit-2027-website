
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBootstrap } from '../api/client';
import './SubmissionPage.css';

const IEEE_TEMPLATE_URL =
  'https://www.ieee.org/conferences/publishing/templates.html';

const faqs = [
  {
    question: 'Where do I submit my research paper?',
    answer:
      'Initial research paper submissions are handled through the official conference submission platform. Use the Submit Paper button at the top of this page to access it.',
  },
  {
    question: 'Can I upload my paper directly to this website?',
    answer:
      'No. This website provides conference information and author guidance. Manuscript uploads and submission management are handled through the official submission platform.',
  },
  {
    question: 'Where can I find the complete author instructions?',
    answer:
      'The Author Guidelines page contains detailed manuscript preparation requirements. Please review these instructions before submitting your paper.',
  },
  {
    question: 'How can I track my paper status?',
    answer:
      'Sign in to the account used for your submission to view your paper status and any review-related notifications.',
  },
  {
    question: 'What happens after my paper is accepted?',
    answer:
      'Accepted authors should follow the camera-ready instructions and complete the applicable author registration requirements before the relevant deadlines.',
  },
  {
    question: 'Where can I find the paper templates?',
    answer:
      'The Paper Templates section provides access to the official IEEE conference manuscript template resources for Word and LaTeX.',
  },
];

export const SubmissionPage: React.FC = () => {
  const { data } = useBootstrap();
  const config = data.config;

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const cmtUrl = config.cmtSubmissionUrl || config.cmtGuidelinesUrl;

  return (
    <main className="submission-page">
      {/* HERO SECTION */}
      <section className="submission-hero" id="submission-home">
        <div className="submission-container">
          <div className="submission-hero-content">
            <span className="submission-eyebrow submission-hero-eyebrow">
              {config.shortName} · AUTHOR INFORMATION
            </span>

            <h2>
              Paper <span>Submission</span>
            </h2>

            <p className="submission-hero-description">
              Researchers, academicians, and industry professionals are
              invited to share their original research and technical
              contributions at {config.conferenceName}. Explore the
              submission process and review the author instructions before
              submitting your manuscript.
            </p>

            <div className="submission-hero-actions">
              {cmtUrl && (
                <a
                  href={cmtUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="submission-btn submission-btn-primary"
                >
                  Submit Paper
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              <a
                href="#submission-guidelines"
                className="submission-btn submission-btn-outline"
              >
                Explore Guidelines
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div className="submission-hero-side" aria-hidden="true">
            <div className="submission-hero-decoration submission-decoration-one" />
            <div className="submission-hero-decoration submission-decoration-two" />
            <div className="submission-hero-mark">
              <span>ICCTIT 2027</span>
              <strong>2026</strong>
              <small>RESEARCH · INNOVATION · SUSTAINABILITY</small>
            </div>
          </div>
        </div>
      </section>

      {/* SUBMISSION OVERVIEW */}
      <section className="submission-section" id="submission-overview">
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">01 · GETTING STARTED</span>
            <h2>Submission Overview</h2>
            <p>
              Everything authors need to know before submitting their
              research to {config.shortName}.
            </p>
          </div>

          <div className="submission-overview-grid">
            <div className="submission-overview-content">
              <h3>Share Your Research with the Global Community</h3>

              <p>
                {config.conferenceName} welcomes original research,
                innovative ideas, and technical contributions from
                researchers, academicians, and industry professionals.
              </p>

              <p>
                Authors are encouraged to carefully review the submission
                requirements and prepare their manuscripts according to the
                prescribed conference format.
              </p>

              <p>
                All manuscripts must follow the conference submission and
                review requirements.
              </p>

              <Link
                to="/author-guidelines"
                className="submission-text-link"
              >
                Read Complete Author Guidelines <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SUBMISSION PROCESS */}
      <section
        className="submission-section submission-section-light"
        id="submission-process"
      >
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">02 · HOW IT WORKS</span>
            <h2>Paper Submission Process</h2>
            <p>
              Follow these steps to complete your initial research paper
              submission.
            </p>
          </div>

          <div className="submission-process-grid">
            <article className="submission-process-card">
              <div className="submission-step-top">
                <span className="submission-step-number">01</span>
                <span className="submission-step-line" />
              </div>

              <h3>Prepare Your Manuscript</h3>

              <p>
                Review the Author Guidelines and prepare your original
                research paper using the prescribed conference template.
              </p>

              <Link
                to="/author-guidelines"
                className="submission-text-link"
              >
                View Guidelines <span>→</span>
              </Link>
            </article>

            <article className="submission-process-card">
              <div className="submission-step-top">
                <span className="submission-step-number">02</span>
                <span className="submission-step-line" />
              </div>

              <h3>Complete Your Submission</h3>

              <p>
                Provide the required paper details, upload your manuscript,
                and ensure that all submission information is accurate.
              </p>
            </article>

            <article className="submission-process-card">
              <div className="submission-step-top">
                <span className="submission-step-number">03</span>
                <span className="submission-step-line" />
              </div>

              <h3>Track Your Submission</h3>

              <p>
                Monitor your paper status and check for review-related
                notifications using the account associated with your
                submission.
              </p>

              <Link
                to="/author"
                className="submission-text-link"
              >
                Author Portal & Lookup <span>→</span>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* AUTHOR GUIDELINES */}
      <section
        className="submission-section"
        id="submission-guidelines"
      >
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">03 · BEFORE YOU SUBMIT</span>
            <h2>Submission Guidelines</h2>
            <p>
              Keep these important manuscript preparation requirements in
              mind before uploading your paper.
            </p>
          </div>

          <div className="submission-guidelines-grid">
            <article className="submission-guideline-card">
              <span className="submission-guideline-icon">01</span>
              <div>
                <h3>Paper Length</h3>
                <p>
                  Follow the page limit and manuscript requirements stated
                  in the official Author Guidelines.
                </p>
              </div>
            </article>

            <article className="submission-guideline-card">
              <span className="submission-guideline-icon">02</span>
              <div>
                <h3>IEEE Formatting</h3>
                <p>
                  Use the prescribed conference paper format and the
                  appropriate IEEE manuscript template.
                </p>
              </div>
            </article>

            <article className="submission-guideline-card">
              <span className="submission-guideline-icon">03</span>
              <div>
                <h3>Original Research</h3>
                <p>
                  Submit original work and ensure that the manuscript
                  complies with the conference publication policies.
                </p>
              </div>
            </article>

            <article className="submission-guideline-card">
              <span className="submission-guideline-icon">04</span>
              <div>
                <h3>Similarity Policy</h3>
                <p>
                  Meet the originality and similarity requirements
                  specified in the official author instructions.
                </p>
              </div>
            </article>

            <article className="submission-guideline-card">
              <span className="submission-guideline-icon">05</span>
              <div>
                <h3>Manuscript Preparation</h3>
                <p>
                  Check references, figures, tables, author details, and
                  formatting before submitting your manuscript.
                </p>
              </div>
            </article>

            <article className="submission-guideline-card">
              <span className="submission-guideline-icon">06</span>
              <div>
                <h3>Submission Requirements</h3>
                <p>
                  Follow the conference instructions for manuscript details
                  and submission requirements.
                </p>
              </div>
            </article>
          </div>

          <div className="submission-notice">
            <span className="submission-notice-icon" aria-hidden="true">
              !
            </span>

            <p>
              <strong>Important:</strong> Detailed page limits, formatting
              rules, and submission policies are available on the complete{' '}
              <Link to="/author-guidelines">
                Author Guidelines page
              </Link>
              . Please refer to that page for the official requirements.
            </p>
          </div>
        </div>
      </section>

      {/* PAPER TEMPLATES */}
      <section
        className="submission-section submission-section-light"
        id="submission-templates"
      >
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">
              04 · MANUSCRIPT PREPARATION
            </span>
            <h2>Paper Templates</h2>
            <p>
              Access the official IEEE conference manuscript template
              resources to prepare your research paper.
            </p>
          </div>

          <div className="submission-template-grid">
            <article className="submission-template-card">
              <div className="submission-template-icon">W</div>

              <div className="submission-template-content">
                <span className="submission-card-label">
                  MICROSOFT WORD
                </span>

                <h3>IEEE Word Template</h3>

                <p>
                  Use the IEEE conference paper template to prepare and
                  format your manuscript in Microsoft Word.
                </p>

                <a
                  href={IEEE_TEMPLATE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="submission-text-link"
                >
                  Access Word Template <span>↗</span>
                </a>
              </div>
            </article>

            <article className="submission-template-card">
              <div className="submission-template-icon">T</div>

              <div className="submission-template-content">
                <span className="submission-card-label">LATEX</span>

                <h3>IEEE LaTeX Template</h3>

                <p>
                  Access IEEE LaTeX resources and formatting instructions
                  for preparing your conference manuscript.
                </p>

                <a
                  href={IEEE_TEMPLATE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="submission-text-link"
                >
                  Access LaTeX Template <span>↗</span>
                </a>
              </div>
            </article>
          </div>

          <p className="submission-template-footnote">
            Please verify the applicable template and formatting
            requirements in the official Author Guidelines.
          </p>
        </div>
      </section>

      {/* REVIEW AND ACCEPTANCE */}
      <section
        className="submission-section"
        id="submission-review"
      >
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">05 · EVALUATION</span>
            <h2>Review & Acceptance Process</h2>
            <p>
              Understand the general steps that follow your initial paper
              submission.
            </p>
          </div>

          <div className="submission-review-grid">
            <article className="submission-review-card">
              <span className="submission-review-number">01</span>
              <div>
                <h3>Peer Review and Evaluation</h3>
                <p>
                  Submitted manuscripts are evaluated through the
                  conference review process. Authors should monitor their
                  submission account for review updates and instructions
                  from the Technical Program Committee.
                </p>
              </div>
            </article>

            <article className="submission-review-card">
              <span className="submission-review-number">02</span>
              <div>
                <h3>Acceptance Notification</h3>
                <p>
                  Authors are informed of the review outcome through the
                  official communication channel. Accepted authors should
                  then follow the camera-ready and registration
                  instructions.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* AFTER ACCEPTANCE */}
      <section
        className="submission-section submission-section-light"
        id="submission-after-acceptance"
      >
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">06 · NEXT STEPS</span>
            <h2>After Your Paper Is Accepted</h2>
            <p>
              Explore the next steps and instructions for accepted authors.
            </p>
          </div>

          <div className="submission-next-step-grid">
            <article className="submission-next-step-card">
              <div className="submission-next-step-icon">01</div>

              <div>
                <span className="submission-card-label">
                  FINAL MANUSCRIPT
                </span>

                <h3>Camera-Ready Submission</h3>

                <p>
                  Prepare your final manuscript by addressing reviewer
                  comments and following the conference camera-ready
                  submission instructions.
                </p>

                <Link
                  to="/camera-ready-submission"
                  className="submission-btn submission-btn-secondary"
                >
                  Camera-Ready Guidelines <span>→</span>
                </Link>
              </div>
            </article>

            <article className="submission-next-step-card">
              <div className="submission-next-step-icon">02</div>

              <div>
                <span className="submission-card-label">
                  AUTHOR PARTICIPATION
                </span>

                <h3>Author Registration</h3>

                <p>
                  Review the applicable registration categories, fees,
                  payment instructions, and paper presentation
                  requirements.
                </p>

                <Link
                  to="/registration"
                  className="submission-btn submission-btn-secondary"
                >
                  View Registration Details <span>→</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="submission-section" id="submission-faq">
        <div className="submission-container">
          <div className="submission-section-heading">
            <span className="submission-eyebrow">07 · HELP CENTRE</span>
            <h2>Frequently Asked Questions</h2>
            <p>
              Find answers to common questions about the paper submission
              process.
            </p>
          </div>

          <div className="submission-faq-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <article
                  className={`submission-faq-item ${isOpen ? 'is-open' : ''}`}
                  key={faq.question}
                >
                  <button
                    type="button"
                    className="submission-faq-question"
                    aria-expanded={isOpen}
                    aria-controls={`submission-faq-answer-${index}`}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <span
                      className="submission-faq-arrow"
                      aria-hidden="true"
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      className="submission-faq-answer"
                      id={`submission-faq-answer-${index}`}
                    >
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section
        className="submission-section submission-section-light"
        id="submission-contact"
      >
        <div className="submission-container">
          <div className="submission-contact-box">
            <div className="submission-contact-icon" aria-hidden="true">
              ?
            </div>

            <span className="submission-eyebrow">NEED ASSISTANCE?</span>

            <h2>Contact the Organizing Committee</h2>

            <p>
              For conference-related submission questions or assistance,
              please contact the organizing team.
            </p>

            <a
              href={
                config.contactEmail
                  ? `mailto:${config.contactEmail}`
                  : '/contact'
              }
              className="submission-btn submission-btn-secondary"
            >
              Contact Conference Team <span>→</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/components/homepage.css';

const TRACKS = [
  { num: 'Track 01', title: 'Artificial Intelligence & Machine Learning for Sustainability' },
  { num: 'Track 02', title: 'IoT, Edge & Cloud Computing for Smart Systems' },
  { num: 'Track 03', title: 'Blockchain & Cybersecurity for Sustainable Development' },
  { num: 'Track 04', title: 'Sustainable Smart Cities & Infrastructure' },
  { num: 'Track 05', title: 'Sustainable Healthcare & Biomedical Innovations' },
  { num: 'Track 06', title: 'Renewable Energy & Smart Grid Technologies' },
  { num: 'Track 07', title: 'Data Science & Big Data Analytics for Sustainability' },
  { num: 'Track 08', title: 'Robotics & Automation for Sustainable Industries' },
  { num: 'Track 09', title: 'Communication & Networking for Smart Systems' },
];

const TARGET_TIME = new Date('2026-11-25T09:00:00+05:30').getTime();

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const getTimeLeft = () => {
  const diff = Math.max(0, TARGET_TIME - Date.now());
  return {
    days: String(Math.floor(diff / 864e5)),
    hours: pad2(Math.floor((diff % 864e5) / 36e5)),
    minutes: pad2(Math.floor((diff % 36e5) / 6e4)),
    seconds: pad2(Math.floor((diff % 6e4) / 1e3)),
  };
};

export const HomePage: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const interval = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="home" className="hp-home">
      {/* HERO (background image slot reserved via --hp-hero-bg-image in homepage.css) */}
      <div className="hp-hero">
        <div className="hp-wrap">
          <span className="hp-pill">IEEE Conference Record #67723</span>
          <h1>
            International Conference on <em>Smart Computing</em> for Sustainable Development
          </h1>
          <div className="hp-meta">
            <span>📅 November 25–27, 2026</span>
            <span>📍 VIT Pune, Bibwewadi Campus</span>
            <span>🌐 Hybrid (In-Person &amp; Online)</span>
          </div>
          <div className="hp-cta">
            <a
              className="hp-btn hp-btn--p"
              href="https://cmt3.research.microsoft.com/ICSCSD2026"
              target="_blank"
              rel="noopener noreferrer"
            >
              Submit your paper
            </a>
            <a className="hp-btn hp-btn--s" href="#register">
              Register now
            </a>
          </div>
          <div className="hp-count" aria-label="Countdown to November 25, 2026">
            <div>
              <b>{timeLeft.days}</b>
              <small>Days</small>
            </div>
            <div>
              <b>{timeLeft.hours}</b>
              <small>Hours</small>
            </div>
            <div>
              <b>{timeLeft.minutes}</b>
              <small>Minutes</small>
            </div>
            <div>
              <b>{timeLeft.seconds}</b>
              <small>Seconds</small>
            </div>
          </div>
        </div>
      </div>

      {/* INFO STRIP */}
      <div className="hp-strip">
        <div className="hp-wrap">
          <div>
            <b>Flagship 2026</b>
            <small>Annual IEEE-sponsored event</small>
          </div>
          <div>
            <b>9 Tracks</b>
            <small>Research areas</small>
          </div>
          <div>
            <b>Hybrid Mode</b>
            <small>On campus &amp; online</small>
          </div>
          <div>
            <b>IEEE Xplore</b>
            <small>Indexed proceedings</small>
          </div>
        </div>
      </div>

      {/* ABOUT */}
      <section id="about" className="hp-section">
        <div className="hp-wrap hp-two">
          <div>
            <h3 className="hp-t">About ICSCSD 2026</h3>
            <p className="hp-sub">
              ICSCSD 2026 brings researchers, industry practitioners and students together to share work on smart computing that supports sustainable development. The conference is hosted by Vishwakarma Institute of Technology, Pune, and technically sponsored by IEEE Pune Section.
            </p>
            <p className="hp-sub">
              Accepted and presented papers are submitted to IEEE Xplore. Authors can also find hotel and Pune travel information, with distances from the Bibwewadi campus, in the Accommodation guide.
            </p>
          </div>
          <div className="hp-facts">
            <div>
              <span>Dates</span>
              <b>Nov 25–27, 2026</b>
            </div>
            <div>
              <span>Venue</span>
              <b>VIT Pune, Bibwewadi</b>
            </div>
            <div>
              <span>Mode</span>
              <b>Hybrid</b>
            </div>
            <div>
              <span>IEEE Record</span>
              <b>#67723</b>
            </div>
            <div>
              <span>ISBN</span>
              <b>979-8-3315-8953-0</b>
            </div>
            <div>
              <span>Camera-ready</span>
              <b>4–6 pages</b>
            </div>
          </div>
        </div>
      </section>

      {/* TRACKS */}
      <section id="tracks" className="hp-section hp-section--alt">
        <div className="hp-wrap">
          <h3 className="hp-t">Research tracks</h3>
          <p className="hp-sub">Submit original work under any of the nine tracks.</p>
          <div className="hp-tracks">
            {TRACKS.map((track) => (
              <div key={track.num} className="hp-tr">
                <small>{track.num}</small>
                <h4>{track.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AUTHORS */}
      <section id="authors" className="hp-section">
        <div className="hp-wrap">
          <h3 className="hp-t">For authors</h3>
          <p className="hp-sub">
            Papers are reviewed through Microsoft CMT. Camera-ready files are checked automatically before upload.
          </p>
          <div className="hp-steps">
            <div className="hp-st">
              <h4>Submit your paper</h4>
              <p>Upload your manuscript on Microsoft CMT for peer review.</p>
              <a
                href="https://cmt3.research.microsoft.com/ICSCSD2026"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open CMT
              </a>
            </div>
            <div className="hp-st">
              <h4>Camera-ready check</h4>
              <p>
                Upload ICSCSD2026-ID_&lt;PaperID&gt;.zip with .docx or .tex source files. The paper must be 4–6 pages with under 10% similarity.
              </p>
              <Link to="/camera-ready-submission">Upload zip</Link>
            </div>
            <div className="hp-st">
              <h4>Special sessions &amp; tutorials</h4>
              <p>Send a proposal for a special session or a pre-conference tutorial as a PDF.</p>
              <Link to="/call-for-special-sessions">Submit proposal</Link>
            </div>
          </div>
        </div>
      </section>

      {/* REGISTRATION */}
      <section id="register" className="hp-section hp-section--alt">
        <div className="hp-wrap hp-two">
          <div>
            <h3 className="hp-t">Registration</h3>
            <p className="hp-sub">
              The registration page calculates your total live: base fee, 9% CGST, 9% SGST, the ₹2,500 co-author add-on and a 2% convenience fee. Pay securely through Razorpay, then download your GST tax invoice or request a visa support letter.
            </p>
            <div className="hp-cta">
              <Link className="hp-btn hp-btn--p" to="/registration">
                Register now
              </Link>
              <Link className="hp-btn hp-btn--s" to="/registration#policies">
                Registration policies
              </Link>
            </div>
          </div>
          <div className="hp-facts">
            <div>
              <span>Taxes</span>
              <b>9% CGST + 9% SGST</b>
            </div>
            <div>
              <span>Co-author add-on</span>
              <b>₹2,500</b>
            </div>
            <div>
              <span>Convenience fee</span>
              <b>2%</b>
            </div>
            <div>
              <span>Payment</span>
              <b>Razorpay</b>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

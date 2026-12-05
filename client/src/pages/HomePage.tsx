import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBootstrap } from '../api/client';
import '../styles/components/homepage.css';

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const computeTimeLeft = (targetMs: number) => {
  const diff = Math.max(0, targetMs - Date.now());
  return {
    days: String(Math.floor(diff / 864e5)),
    hours: pad2(Math.floor((diff % 864e5) / 36e5)),
    minutes: pad2(Math.floor((diff % 36e5) / 6e4)),
    seconds: pad2(Math.floor((diff % 6e4) / 1e3)),
  };
};

export const HomePage: React.FC = () => {
  const { data } = useBootstrap();
  const config = data!.config;
  const tracks = data!.tracks;
  const targetMs = config.startDate
    ? new Date(config.startDate).getTime()
    : new Date('2027-07-29T09:00:00+05:30').getTime();

  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(targetMs));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetMs));
    const interval = setInterval(() => setTimeLeft(computeTimeLeft(targetMs)), 1000);
    return () => clearInterval(interval);
  }, [targetMs]);

  return (
    <div id="home" className="hp-home">
      {/* HERO (background image slot reserved via --hp-hero-bg-image in homepage.css) */}
      <div className="hp-hero">
        <div className="hp-wrap">
          {/* <span className="hp-pill">IEEE Conference Record #{config.ieeeRecordNumber}</span> */}
          <h1>
            International Conference on <em>Smart Consumer Innovations</em> and Technology Applications
          </h1>
          <p className="hp-sub">Technology Transfer for Consumer Satisfaction: Bridging Engineering Innovation and Real-World Impact.</p>
          <div className="hp-meta">
            <span>📅 {config.conferenceDatesText}</span>
            <span>📍 VIT Pune, Bibwewadi Campus</span>
            {/* <span>Vishwakarma Institute of Technology, Pune</span> */}
          </div>
          <div className="hp-cta">
            <a
              className="hp-btn hp-btn--p"
              href={config.cmtSubmissionUrl || "/call-for-papers"}
              target="_blank"
              rel="noopener noreferrer"
            >
              Submit your paper
            </a>
            <a className="hp-btn hp-btn--s" href="#register">
              Register now
            </a>
          </div>
          <div className="hp-count" aria-label="Countdown to conference start">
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
            <b>Flagship 2027</b>
            <small>Consumer technology and innovation transfer</small>
          </div>
          <div>
            <b>{tracks.length} Tracks</b>
            <small>Research areas</small>
          </div>
          <div>
            <b>Conference Theme</b>
            <small>Technology transfer for consumer satisfaction</small>
          </div>
          <div>
            <b>VIT Pune</b>
            <small>29–31 July 2027</small>
          </div>
        </div>
      </div>

      {/* ABOUT */}
      <section id="about" className="hp-section">
        <div className="hp-wrap hp-two">
          <div>
            <h3 className="hp-t">About {config.shortName}</h3>
            {config.aboutConference.map((paragraph, idx) => (
              <p key={idx} className="hp-sub">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="hp-facts">
            <div>
              <span>Dates</span>
              <b>{config.conferenceDatesText}</b>
            </div>
            <div>
              <span>Venue</span>
              <b>VIT Pune, Bibwewadi</b>
            </div>
            <div>
              <span>Theme</span>
              <b>Technology Transfer for Consumer Satisfaction</b>
            </div>
            <div>
              <span>Research Tracks</span>
              <b>{tracks.length} Tracks</b>
            </div>
            <div>
              <span>Venue</span>
              <b>Vishwakarma Institute of Technology, Pune</b>
            </div>
            {/* <div>
              <span>Camera-ready</span>
              <b>Five Tracks</b>
            </div> */}
          </div>
        </div>
      </section>

      {/* TRACKS */}
      <section id="tracks" className="hp-section hp-section--alt">
        <div className="hp-wrap">
          <h3 className="hp-t">Research tracks</h3>
          <p className="hp-sub">Submit original work under any of the {tracks.length} tracks.</p>
          <div className="hp-tracks">
            {tracks.map((track) => (
              <div key={track.id} className="hp-tr">
                <small>Track {String(track.trackNumber).padStart(2, '0')}</small>
                <h4>{track.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AUTHORS */}
      {/* <section id="authors" className="hp-section">
        <div className="hp-wrap">
          <h3 className="hp-t">For authors</h3>
          <p className="hp-sub">
            Papers are reviewed through Microsoft CMT. Camera-ready files are checked automatically before upload.
          </p>
          <div className="hp-steps">
            <div className="st hp-st">
              <h4>Submit your paper</h4>
              <p>Upload your manuscript on Microsoft CMT for peer review.</p>
              <a
                href={config.cmtSubmissionUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open CMT
              </a>
            </div>
            <div className="hp-st">
              <h4>Camera-ready check</h4>
              <p>
                Camera-ready file formats, page limits, and similarity requirements will be announced in the official author instructions.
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
      </section> */}

      {/* REGISTRATION */}
      <section id="register" className="hp-section hp-section--alt">
        <div className="hp-wrap hp-two">
          <div>
            <h3 className="hp-t">Registration</h3>
            <p className="hp-sub">
              The registration page lists the five published ICSCITA 2027 fee categories. Payment instructions and applicable tax details will be confirmed before registration opens.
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
              <b>Published INR registration fees</b>
            </div>
            <div>
              <span>Additional charges</span>
              <b>To be announced</b>
            </div>
            <div>
              <span>Payment channel</span>
              <b>To be announced</b>
            </div>
            <div>
              <span>Tax details</span>
              <b>To be announced</b>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

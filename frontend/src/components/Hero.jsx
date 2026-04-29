import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="hero" id="hero">
      <div className="hero__bg-orb hero__bg-orb--orange" />
      <div className="hero__bg-orb hero__bg-orb--blue" />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="hero__badge">🤖 AI-Powered Complaint Triage</div>
        <h1 className="hero__title">
          Turn Complaints Into <span>Actionable Insights</span>
        </h1>
        <p className="hero__subtitle">
          ResolveAI uses NLP and generative AI to automatically classify, prioritize,
          and route customer complaints to the right teams — instantly.
        </p>
        <div className="hero__actions">
          <Link to="/signup/company" className="btn btn--primary">🚀 Get Started Free</Link>
          <a href="#features" className="btn btn--outline">Explore Features</a>
        </div>
      </div>
    </section>
  );
}

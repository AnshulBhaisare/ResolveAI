import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <footer className="footer">
        Built with 🧠 by <span>ResolveAI</span> &mdash; Intelligent Complaint Triage System
      </footer>
    </>
  );
}

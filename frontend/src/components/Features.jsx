const features = [
  {
    icon: '🧠',
    title: 'Sentiment Analysis',
    desc: 'Uses VADER NLP to detect emotional tone — positive, neutral, negative, or very negative — from raw complaint text.',
  },
  {
    icon: '📂',
    title: 'Category Classification',
    desc: 'Combines keyword matching with sentence-transformer embeddings for accurate complaint categorization across 9+ categories.',
  },
  {
    icon: '⚡',
    title: 'Priority Scoring',
    desc: 'Multi-signal priority engine factors in keywords, sentiment severity, and escalation triggers to assign Critical to Low.',
  },
  {
    icon: '👥',
    title: 'Team Assignment',
    desc: 'Automatically routes each complaint to the right support team — Finance, Technical, Escalation, and more.',
  },
  {
    icon: '✍️',
    title: 'AI Response Generation',
    desc: 'Gemini AI generates professional, empathetic customer responses and concise complaint summaries.',
  },
  {
    icon: '📊',
    title: 'Analytics Dashboard',
    desc: 'Real-time charts for category distribution, priority breakdown, sentiment spread, and team workload.',
  },
];

export default function Features() {
  return (
    <section className="section" id="features">
      <p className="section__label">Capabilities</p>
      <h2 className="section__title">Intelligent Triage, End to End</h2>
      <p className="section__subtitle">
        From raw text to structured ticket — every step is automated.
      </p>
      <div className="features-grid">
        {features.map((f, i) => (
          <div className="feature-card" key={i}>
            <div className="feature-card__icon">{f.icon}</div>
            <h3 className="feature-card__title">{f.title}</h3>
            <p className="feature-card__desc">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

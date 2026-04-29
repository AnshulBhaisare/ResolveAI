import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';

const COLORS = {
  category: ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#eab308', '#ef4444', '#06b6d4', '#ec4899', '#8b5cf6'],
  priority: { Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#10b981' },
  sentiment: { Positive: '#10b981', Neutral: '#64748b', Negative: '#f97316', 'Very Negative': '#ef4444' },
};

function countBy(arr, key) {
  const counts = {};
  arr.forEach((item) => {
    const val = item[key] || 'Unknown';
    counts[val] = (counts[val] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

const customTooltipStyle = {
  background: '#1e293b',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  padding: '0.5rem 0.8rem',
  fontSize: '0.85rem',
  color: '#f1f5f9',
};

export default function Dashboard({ results }) {
  if (!results || results.length === 0) {
    return (
      <section className="section" id="dashboard">
        <p className="section__label">Insights</p>
        <h2 className="section__title">Dashboard</h2>
        <div className="empty-state">
          <div className="empty-state__icon">📊</div>
          <p className="empty-state__text">Analyze complaints to see dashboard insights.</p>
        </div>
      </section>
    );
  }

  const categoryData = countBy(results, 'category');
  const priorityData = countBy(results, 'priority');
  const sentimentData = countBy(results, 'sentiment');
  const teamData = countBy(results, 'assigned_team');

  const criticalCount = results.filter((r) => r.priority === 'Critical').length;
  const highCount = results.filter((r) => r.priority === 'High').length;
  const topCategory = categoryData.sort((a, b) => b.value - a.value)[0]?.name || 'N/A';

  return (
    <section className="section" id="dashboard">
      <p className="section__label">Insights</p>
      <h2 className="section__title">Dashboard</h2>
      <p className="section__subtitle">Real-time analytics from analyzed complaints.</p>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-card__number" style={{ color: 'var(--blue)' }}>
            {results.length}
          </div>
          <div className="stat-card__label">Total Analyzed</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__number" style={{ color: 'var(--red)' }}>
            {criticalCount}
          </div>
          <div className="stat-card__label">Critical</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__number" style={{ color: 'var(--accent)' }}>
            {highCount}
          </div>
          <div className="stat-card__label">High Priority</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__number" style={{ color: 'var(--green)' }}>
            {topCategory}
          </div>
          <div className="stat-card__label">Top Category</div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Category Pie */}
        <div className="chart-card">
          <div className="chart-card__title">Category Distribution</div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={100}
                paddingAngle={3} dataKey="value"
                stroke="none"
              >
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={COLORS.category[i % COLORS.category.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={customTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Bar */}
        <div className="chart-card">
          <div className="chart-card__title">Priority Breakdown</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={priorityData}>
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {priorityData.map((entry) => (
                  <Cell key={entry.name} fill={COLORS.priority[entry.name] || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sentiment Pie */}
        <div className="chart-card">
          <div className="chart-card__title">Sentiment Distribution</div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={sentimentData}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={100}
                paddingAngle={3} dataKey="value"
                stroke="none"
              >
                {sentimentData.map((entry) => (
                  <Cell key={entry.name} fill={COLORS.sentiment[entry.name] || '#64748b'} />
                ))}
              </Pie>
              <Tooltip contentStyle={customTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '0.8rem', color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Team Bar */}
        <div className="chart-card">
          <div className="chart-card__title">Team Assignments</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={teamData} layout="vertical">
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={120} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

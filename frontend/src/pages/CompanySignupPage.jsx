import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function CompanySignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [optionalTeams, setOptionalTeams] = useState([]);
  const [selectedOptional, setSelectedOptional] = useState([]);
  const [defaultTeams, setDefaultTeams] = useState([]);
  const [customTeam, setCustomTeam] = useState('');
  const [customTeams, setCustomTeams] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = details, 2 = teams
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.getTeamOptions().then((data) => {
      setDefaultTeams(data.default_teams);
      setOptionalTeams(data.optional_teams);
    }).catch(() => {});
  }, []);

  const toggleOptional = (team) => {
    setSelectedOptional((prev) =>
      prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team]
    );
  };

  const addCustomTeam = () => {
    const trimmed = customTeam.trim();
    if (trimmed && !customTeams.includes(trimmed)) {
      setCustomTeams((prev) => [...prev, trimmed]);
      setCustomTeam('');
    }
  };

  const removeCustomTeam = (team) => {
    setCustomTeams((prev) => prev.filter((t) => t !== team));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    // Automatically add current custom team input if not empty
    let finalCustomTeams = [...customTeams];
    const trimmed = customTeam.trim();
    if (trimmed && !finalCustomTeams.includes(trimmed)) {
      finalCustomTeams.push(trimmed);
    }

    try {
      const data = await api.companySignup({
        company_name: name,
        email,
        password,
        selected_teams: selectedOptional,
        custom_teams: finalCustomTeams,
      });
      login(data.token, data.user);
      // Store teams for reference
      localStorage.setItem('company_teams', JSON.stringify(data.teams));
      navigate('/company/dashboard');
    } catch (err) {
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__bg-orb auth-page__bg-orb--1" />
      <div className="auth-page__bg-orb auth-page__bg-orb--2" />

      <div className="auth-card auth-card--wide">
        <Link to="/" className="auth-card__logo">ResolveAI</Link>
        <h2 className="auth-card__title">Create Company Account</h2>
        <p className="auth-card__subtitle">
          {step === 1 ? 'Enter your company details' : 'Select your support teams'}
        </p>

        {/* Step indicator */}
        <div className="auth-steps">
          <div className={`auth-steps__dot ${step >= 1 ? 'active' : ''}`}>1</div>
          <div className="auth-steps__line" />
          <div className={`auth-steps__dot ${step >= 2 ? 'active' : ''}`}>2</div>
        </div>

        {error && <div className="auth-card__error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-card__form">
          {step === 1 && (
            <>
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  placeholder="Acme Inc."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="admin@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button
                type="button"
                className="btn btn--primary auth-card__submit"
                onClick={() => {
                  if (!name || !email || !password || !confirmPassword) {
                    setError('All fields are required');
                    return;
                  }
                  if (password !== confirmPassword) {
                    setError('Passwords do not match');
                    return;
                  }
                  setError('');
                  setStep(2);
                }}
              >
                Next → Select Teams
              </button>
            </>
          )}

          {step === 2 && (
            <>
              {/* Default Teams */}
              <div className="team-section">
                <h4 className="team-section__title">
                  Default Teams <span className="team-section__badge">Required</span>
                </h4>
                <p className="team-section__desc">These are automatically included in every account.</p>
                <div className="team-chips">
                  {defaultTeams.map((t) => (
                    <div key={t} className="team-chip team-chip--default">
                      <span className="team-chip__check">✓</span> {t}
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional Teams */}
              <div className="team-section">
                <h4 className="team-section__title">Optional Teams</h4>
                <p className="team-section__desc">Select additional teams for your organization.</p>
                <div className="team-chips">
                  {optionalTeams.map((t) => (
                    <div
                      key={t}
                      className={`team-chip team-chip--selectable ${selectedOptional.includes(t) ? 'team-chip--selected' : ''}`}
                      onClick={() => toggleOptional(t)}
                    >
                      {selectedOptional.includes(t) ? '✓' : '+'} {t}
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Teams */}
              <div className="team-section">
                <h4 className="team-section__title">Custom Teams</h4>
                <p className="team-section__desc">Add your own team names.</p>
                <div className="custom-team-input">
                  <input
                    type="text"
                    placeholder="e.g. Logistics Team"
                    value={customTeam}
                    onChange={(e) => setCustomTeam(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTeam())}
                  />
                  <button type="button" className="btn btn--outline btn--sm" onClick={addCustomTeam}>
                    + Add
                  </button>
                </div>
                {customTeams.length > 0 && (
                  <div className="team-chips" style={{ marginTop: '0.75rem' }}>
                    {customTeams.map((t) => (
                      <div key={t} className="team-chip team-chip--custom">
                        {t}
                        <span className="team-chip__remove" onClick={() => removeCustomTeam(t)}>×</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="auth-card__actions">
                <button type="button" className="btn btn--outline" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  {loading ? 'Creating...' : '🚀 Create Account'}
                </button>
              </div>
            </>
          )}
        </form>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

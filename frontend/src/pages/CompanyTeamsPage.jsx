import { useState, useEffect } from 'react';
import { api } from '../api';
import Navbar from '../components/Navbar';

export default function CompanyTeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTeams().then((data) => {
      setTeams(data.teams || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
  };

  if (loading) {
    return <><Navbar /><div className="dashboard-page"><div className="spinner-wrap"><div className="spinner" /></div></div></>;
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-page">
        <div className="dashboard-page__header">
          <h1>Team Management</h1>
          <p>View invite codes and share them with your team leads</p>
        </div>

        {teams.map((team) => (
          <div className="invite-card" key={team.id}>
            <div>
              <div className="invite-card__team">{team.name}</div>
              <div className="invite-card__members">{team.member_count} member{team.member_count !== 1 ? 's' : ''}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="invite-card__code">{team.invite_code}</div>
              <button className="btn btn--outline btn--sm" onClick={() => copyCode(team.invite_code)}>Copy</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

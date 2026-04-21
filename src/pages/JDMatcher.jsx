import { useState } from 'react';
import api from '../api';

export default function JDMatcher() {
  const [jd, setJd] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');

  const match = async () => {
    if (!jd.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/match', { jdText: jd });
      setResult(data);
    } catch (err) {
      alert(err.response?.data?.error || 'Error. Make sure your resume is uploaded first.');
    }
    setLoading(false);
  };

  const saveJob = async () => {
    if (!company || !role) return alert('Enter company and role to save');
    await api.post('/jobs', { company, role, jdText: jd, matchScore: result.matchScore, skillGaps: result.skillGaps });
    alert('Job saved to your board!');
  };

  const color = result ? (result.matchScore >= 70 ? '#22c55e' : result.matchScore >= 40 ? '#f59e0b' : '#ef4444') : '#3b82f6';

  return (
    <div style={{ padding: 32, maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>JD Matcher</h1>
      <p style={{ color: '#64748b', marginBottom: 24 }}>Paste a job description to see how well your resume matches it.</p>
      <textarea value={jd} onChange={e => setJd(e.target.value)}
        placeholder="Paste the full job description here..."
        style={{ width: '100%', height: 240, padding: 16, border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 14, resize: 'vertical', fontFamily: 'inherit' }} />
      <button onClick={match} disabled={loading}
        style={{ marginTop: 16, background: '#3b82f6', color: '#fff', border: 'none', padding: '11px 28px', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
        {loading ? 'Analyzing with AI...' : 'Analyze Match'}
      </button>

      {result && (
        <div style={{ marginTop: 32 }}>
          <div style={{ textAlign: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '32px 24px', marginBottom: 24 }}>
            <p style={{ fontSize: 64, fontWeight: 800, color, lineHeight: 1 }}>{result.matchScore}%</p>
            <p style={{ fontSize: 18, color: '#64748b', marginTop: 8 }}>Resume Match Score</p>
          </div>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24, marginBottom: 24 }}>
            <p style={{ fontWeight: 700, marginBottom: 16, fontSize: 16 }}>Skill gaps to fix before applying</p>
            {result.skillGaps.map((gap, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < result.skillGaps.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <span style={{ color: '#ef4444', fontWeight: 700 }}>✗</span>
                <span style={{ fontSize: 14 }}>{gap}</span>
              </div>
            ))}
          </div>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 24 }}>
            <p style={{ fontWeight: 700, marginBottom: 16, fontSize: 16 }}>Save this job to your board</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <input placeholder="Company name" value={company} onChange={e => setCompany(e.target.value)}
                style={{ flex: 1, padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} />
              <input placeholder="Role title" value={role} onChange={e => setRole(e.target.value)}
                style={{ flex: 1, padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} />
              <button onClick={saveJob} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
                Save to Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
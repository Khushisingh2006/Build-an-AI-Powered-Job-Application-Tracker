import { useState } from 'react';
import api from '../api';

export default function Upload() {
  const [text, setText] = useState('');
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const submit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/resume', { text });
      setSkills(data.skills);
      setMsg('Resume saved! Skills extracted successfully.');
    } catch {
      setMsg('Error saving resume.');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: 32, maxWidth: 760, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Upload Resume</h1>
      <p style={{ color: '#64748b', marginBottom: 24 }}>Paste your resume text below. We will extract your skills automatically.</p>
      <textarea value={text} onChange={e => setText(e.target.value)}
        placeholder="Paste your full resume text here..."
        style={{ width: '100%', height: 300, padding: 16, border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 14, resize: 'vertical', fontFamily: 'inherit' }} />
      <button onClick={submit} disabled={loading}
        style={{ marginTop: 16, background: '#3b82f6', color: '#fff', border: 'none', padding: '11px 28px', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
        {loading ? 'Analyzing...' : 'Save & Extract Skills'}
      </button>
      {msg && <p style={{ marginTop: 16, color: '#22c55e', fontWeight: 600 }}>{msg}</p>}
      {skills.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <p style={{ fontWeight: 700, marginBottom: 12 }}>Detected skills ({skills.length})</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {skills.map((s, i) => (
              <span key={i} style={{ background: '#dbeafe', color: '#1d4ed8', padding: '4px 12px', borderRadius: 999, fontSize: 13, fontWeight: 500 }}>{s}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
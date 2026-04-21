import { useEffect, useState } from 'react';
import api from '../api';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const COLORS = { Applied: '#3b82f6', Interview: '#f59e0b', Offer: '#22c55e', Rejected: '#ef4444' };

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ company: '', role: '', status: 'Applied', notes: '' });

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    const { data } = await api.get('/jobs');
    setJobs(data);
  };

  const addJob = async () => {
    if (!form.company || !form.role) return;
    await api.post('/jobs', form);
    setForm({ company: '', role: '', status: 'Applied', notes: '' });
    setShowForm(false);
    fetchJobs();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/jobs/${id}`, { status });
    fetchJobs();
  };

  const deleteJob = async (id) => {
    await api.delete(`/jobs/${id}`);
    fetchJobs();
  };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Application Board</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
          + Add Job
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', padding: 24, borderRadius: 12, marginBottom: 28, border: '1px solid #e2e8f0', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {['company', 'role'].map(f => (
            <input key={f} placeholder={f.charAt(0).toUpperCase() + f.slice(1)} value={form[f]}
              onChange={e => setForm({ ...form, [f]: e.target.value })}
              style={{ flex: 1, minWidth: 160, padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} />
          ))}
          <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
            style={{ padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <input placeholder="Notes (optional)" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
            style={{ flex: 2, minWidth: 200, padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} />
          <button onClick={addJob} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Save</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
        {STATUSES.map(status => (
          <div key={status} style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', background: COLORS[status] + '18', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700, color: COLORS[status], fontSize: 14 }}>{status}</span>
              <span style={{ background: COLORS[status], color: '#fff', borderRadius: 999, padding: '1px 10px', fontSize: 12, fontWeight: 700 }}>
                {jobs.filter(j => j.status === status).length}
              </span>
            </div>
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 120 }}>
              {jobs.filter(j => j.status === status).map(job => (
                <div key={job.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '12px 14px' }}>
                  <p style={{ fontWeight: 700, fontSize: 14 }}>{job.company}</p>
                  <p style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>{job.role}</p>
                  {job.matchScore && (
                    <span style={{ fontSize: 12, background: '#dbeafe', color: '#1d4ed8', padding: '2px 8px', borderRadius: 6, fontWeight: 600 }}>
                      {job.matchScore}% match
                    </span>
                  )}
                  <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                    {STATUSES.filter(s => s !== status).map(s => (
                      <button key={s} onClick={() => updateStatus(job.id, s)}
                        style={{ fontSize: 11, padding: '3px 8px', background: 'none', border: `1px solid ${COLORS[s]}`, color: COLORS[s], borderRadius: 6, cursor: 'pointer' }}>
                        → {s}
                      </button>
                    ))}
                    <button onClick={() => deleteJob(job.id)}
                      style={{ fontSize: 11, padding: '3px 8px', background: 'none', border: '1px solid #ef4444', color: '#ef4444', borderRadius: 6, cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
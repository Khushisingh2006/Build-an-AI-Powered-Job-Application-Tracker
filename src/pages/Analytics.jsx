import { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Analytics() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    api.get('/jobs').then(({ data }) => setJobs(data));
  }, []);

  const statusCount = ['Applied', 'Interview', 'Offer', 'Rejected'].map(s => jobs.filter(j => j.status === s).length);
  const avgScore = jobs.filter(j => j.matchScore).reduce((a, b) => a + b.matchScore, 0) / (jobs.filter(j => j.matchScore).length || 1);

  const skillFreq = {};
  jobs.forEach(j => j.skillGaps?.forEach(s => { skillFreq[s] = (skillFreq[s] || 0) + 1; }));
  const topSkills = Object.entries(skillFreq).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div style={{ padding: 32 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 28 }}>Analytics</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          ['Total Applications', jobs.length, '#3b82f6'],
          ['Interviews', jobs.filter(j => j.status === 'Interview').length, '#f59e0b'],
          ['Offers', jobs.filter(j => j.status === 'Offer').length, '#22c55e'],
          ['Avg Match Score', `${Math.round(avgScore)}%`, '#8b5cf6']
        ].map(([label, val, color]) => (
          <div key={label} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '20px 24px' }}>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{label}</p>
            <p style={{ fontSize: 32, fontWeight: 800, color }}>{val}</p>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24 }}>
          <p style={{ fontWeight: 700, marginBottom: 20 }}>Applications by status</p>
          <Doughnut data={{
            labels: ['Applied', 'Interview', 'Offer', 'Rejected'],
            datasets: [{ data: statusCount, backgroundColor: ['#3b82f6', '#f59e0b', '#22c55e', '#ef4444'], borderWidth: 0 }]
          }} options={{ plugins: { legend: { position: 'bottom' } } }} />
        </div>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24 }}>
          <p style={{ fontWeight: 700, marginBottom: 20 }}>Most common skill gaps</p>
          {topSkills.length > 0 ? (
            <Bar data={{
              labels: topSkills.map(([s]) => s),
              datasets: [{ data: topSkills.map(([, c]) => c), backgroundColor: '#8b5cf6', borderRadius: 6 }]
            }} options={{ plugins: { legend: { display: false } }, scales: { y: { ticks: { stepSize: 1 } } } }} />
          ) : (
            <p style={{ color: '#94a3b8', fontSize: 14 }}>Use the JD Matcher on some jobs to see skill gap data here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
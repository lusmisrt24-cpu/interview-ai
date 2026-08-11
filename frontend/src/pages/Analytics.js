import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import ScoreBar from '../components/ScoreBar';

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/analytics/summary').then(r => setStats(r.data)).finally(() => setLoading(false)); });

  if (loading) return <Spinner />;

  const roleData = Object.entries(stats?.by_role || {}).map(([name, score]) => ({ name, score }));
  const trendData = (stats?.recent || []).map((r, i) => ({ name: `#${i+1}`, score: r.score }));

  return (
    <div>
      <h1 style={{ fontSize:24, fontWeight:700, marginBottom:6 }}>Analytics</h1>
      <p style={{ color:'#718096', fontSize:14, marginBottom:24 }}>Track your growth and identify areas to improve.</p>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Sessions', value: stats?.total || 0 },
          { label:'Avg Score', value: `${stats?.avg_score || 0}%` },
          { label:'Best Score', value: `${stats?.best_score || 0}%` },
          { label:'Streak', value: `${stats?.streak || 0}d` },
        ].map((m,i) => (
          <div key={i} style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize:12, color:'#718096' }}>{m.label}</div>
            <div style={{ fontSize:28, fontWeight:700, marginTop:6 }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Score by Role</h3>
          {roleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={roleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize:11 }} />
                <YAxis domain={[0,100]} tick={{ fontSize:11 }} />
                <Tooltip formatter={v => [`${v}%`,'Score']} />
                <Bar dataKey="score" fill="#3b5bdb" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={{ height:200, display:'flex', alignItems:'center', justifyContent:'center', color:'#a0aec0', fontSize:13 }}>No data yet</div>}
        </div>

        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Progress Trend</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize:11 }} />
                <YAxis domain={[0,100]} tick={{ fontSize:11 }} />
                <Tooltip formatter={v => [`${v}%`,'Score']} />
                <Line type="monotone" dataKey="score" stroke="#38a169" strokeWidth={2} dot={{ r:4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div style={{ height:200, display:'flex', alignItems:'center', justifyContent:'center', color:'#a0aec0', fontSize:13 }}>Complete more interviews</div>}
        </div>
      </div>
    </div>
  );
}

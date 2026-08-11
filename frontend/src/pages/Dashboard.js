import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import ScoreBar from '../components/ScoreBar';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/analytics/summary'), api.get('/interview/history')])
      .then(([s, h]) => { setStats(s.data); setHistory(h.data.slice(0,5)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const chartData = (stats?.recent || []).map((r, i) => ({ name: `#${i+1}`, score: r.score, role: r.role }));
  const scoreColor = s => s >= 75 ? 'success' : s >= 55 ? 'warning' : 'danger';

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:24, fontWeight:700 }}>👋 Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p style={{ color:'#718096', marginTop:4, fontSize:14 }}>Here's your interview performance overview.</p>
      </div>

      {/* Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Interviews', value: stats?.total || 0, sub:'sessions completed' },
          { label:'Average Score', value: `${stats?.avg_score || 0}%`, sub:'across all sessions' },
          { label:'Best Score', value: `${stats?.best_score || 0}%`, sub:'personal best' },
          { label:'Practice Streak', value: `${stats?.streak || 0}d`, sub:'days in a row' },
        ].map((m,i) => (
          <div key={i} style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize:12, color:'#718096', marginBottom:6 }}>{m.label}</div>
            <div style={{ fontSize:28, fontWeight:700, color:'#1a1a2e' }}>{m.value}</div>
            <div style={{ fontSize:11, color:'#a0aec0', marginTop:2 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:20, marginBottom:24 }}>
        {/* Chart */}
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Score trend</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize:12 }} />
                <YAxis domain={[0,100]} tick={{ fontSize:12 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Score']} />
                <Line type="monotone" dataKey="score" stroke="#3b5bdb" strokeWidth={2} dot={{ r:4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height:180, display:'flex', alignItems:'center', justifyContent:'center', color:'#a0aec0', fontSize:13 }}>
              Complete your first interview to see the trend
            </div>
          )}
        </div>

        {/* Skills */}
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Role performance</h3>
          {Object.entries(stats?.by_role || {}).length > 0
            ? Object.entries(stats.by_role).map(([r,s]) => <ScoreBar key={r} label={r} value={s} />)
            : <div style={{ color:'#a0aec0', fontSize:13 }}>No data yet. Start an interview!</div>
          }
        </div>
      </div>

      {/* Recent */}
      <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)', marginBottom:20 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <h3 style={{ fontSize:15, fontWeight:600 }}>Recent interviews</h3>
          <button onClick={() => nav('/history')} style={{ fontSize:12, color:'#3b5bdb', background:'none', border:'none', cursor:'pointer' }}>View all →</button>
        </div>
        {history.length === 0
          ? <div style={{ textAlign:'center', padding:30, color:'#a0aec0', fontSize:13 }}>No interviews yet.</div>
          : history.map(h => (
            <div key={h.id} onClick={() => nav(`/interview/${h.id}/result`)}
              style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 0', borderBottom:'1px solid #f0f4f8', cursor:'pointer' }}>
              <div style={{ width:38, height:38, borderRadius:'50%', background:'#ebf4ff', color:'#3b5bdb', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:13, flexShrink:0 }}>
                {h.role.split(' ').map(w=>w[0]).join('').slice(0,2)}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:500 }}>{h.role}</div>
                <div style={{ fontSize:12, color:'#a0aec0' }}>{new Date(h.created_at).toLocaleDateString()} · {h.interview_type}</div>
              </div>
              <div style={{ fontSize:20, fontWeight:700, color: h.overall_score>=75?'#38a169':h.overall_score>=55?'#d69e2e':'#e53e3e', marginRight:10 }}>
                {Math.round(h.overall_score)}%
              </div>
              <Badge type={scoreColor(h.overall_score)}>{h.overall_score>=75?'Good':h.overall_score>=55?'Fair':'Needs work'}</Badge>
            </div>
          ))}
        <button onClick={() => nav('/interview/start')} style={{ marginTop:16, padding:'10px 20px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' }}>
          ▶ Start new interview
        </button>
      </div>
    </div>
  );
}

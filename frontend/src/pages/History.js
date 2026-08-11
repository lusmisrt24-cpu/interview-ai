import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import Badge from '../components/Badge';

export default function History() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const nav = useNavigate();

  useEffect(() => { api.get('/interview/history').then(r => setInterviews(r.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <Spinner />;

  const filtered = filter === 'all' ? interviews : interviews.filter(i => i.interview_type === filter);
  const scoreColor = s => s >= 75 ? 'success' : s >= 55 ? 'warning' : 'danger';

  return (
    <div>
      <h1 style={{ fontSize:24, fontWeight:700, marginBottom:6 }}>Interview History</h1>
      <p style={{ color:'#718096', fontSize:14, marginBottom:24 }}>All your past mock interview sessions.</p>

      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        {['all','technical','hr'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding:'7px 16px', borderRadius:8, fontSize:13, cursor:'pointer', fontWeight: filter===f ? 600 : 400,
            background: filter===f ? '#3b5bdb' : '#fff', color: filter===f ? '#fff' : '#4a5568',
            border: filter===f ? '1px solid #3b5bdb' : '1px solid #e2e8f0'
          }}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>
        ))}
      </div>

      <div style={{ background:'#fff', borderRadius:12, boxShadow:'0 1px 4px rgba(0,0,0,0.06)', overflow:'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:60, color:'#a0aec0' }}>
            <div style={{ fontSize:40, marginBottom:12 }}>📋</div>
            <div style={{ fontSize:14 }}>No interviews found.</div>
            <button onClick={() => nav('/interview/start')} style={{ marginTop:16, padding:'10px 20px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:13, cursor:'pointer', fontWeight:600 }}>
              Start your first interview
            </button>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f7fafc', borderBottom:'1px solid #e2e8f0' }}>
                {['Role','Type','Date','Questions','Score','Status',''].map(h => (
                  <th key={h} style={{ padding:'12px 16px', fontSize:12, fontWeight:600, color:'#718096', textAlign:'left' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((iv, i) => (
                <tr key={iv.id} style={{ borderBottom: i < filtered.length-1 ? '1px solid #f0f4f8' : 'none', transition:'background .1s' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f7fafc'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                  <td style={{ padding:'14px 16px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:36, height:36, borderRadius:'50%', background:'#ebf4ff', color:'#3b5bdb', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700 }}>
                        {iv.role.split(' ').map(w=>w[0]).join('').slice(0,2)}
                      </div>
                      <span style={{ fontSize:14, fontWeight:500 }}>{iv.role}</span>
                    </div>
                  </td>
                  <td style={{ padding:'14px 16px', fontSize:13, color:'#4a5568' }}>{iv.interview_type}</td>
                  <td style={{ padding:'14px 16px', fontSize:13, color:'#718096' }}>{new Date(iv.created_at).toLocaleDateString()}</td>
                  <td style={{ padding:'14px 16px', fontSize:13, color:'#4a5568' }}>{iv.questions?.length || 0}</td>
                  <td style={{ padding:'14px 16px', fontSize:16, fontWeight:700, color: iv.overall_score>=75?'#38a169':iv.overall_score>=55?'#d69e2e':'#e53e3e' }}>
                    {Math.round(iv.overall_score)}%
                  </td>
                  <td style={{ padding:'14px 16px' }}><Badge type={scoreColor(iv.overall_score)}>{iv.status}</Badge></td>
                  <td style={{ padding:'14px 16px' }}>
                    <button onClick={() => nav(`/interview/${iv.id}/result`)} style={{ fontSize:12, color:'#3b5bdb', background:'none', border:'none', cursor:'pointer', fontWeight:500 }}>
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

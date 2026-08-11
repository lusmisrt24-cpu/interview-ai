import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const ROLES = [
  { id:'Software Engineer', icon:'💻', desc:'Algorithms, system design, OOP' },
  { id:'Java Developer', icon:'☕', desc:'Core Java, Spring Boot, JVM' },
  { id:'Web Developer', icon:'🌐', desc:'HTML, CSS, JS, React, REST APIs' },
  { id:'Data Analyst', icon:'📊', desc:'SQL, Python, Excel, visualization' },
  { id:'ML Engineer', icon:'🤖', desc:'ML algorithms, PyTorch, NLP' },
  { id:'DevOps Engineer', icon:'⚙️', desc:'Docker, CI/CD, AWS, Linux' },
];

export default function StartInterview() {
  const nav = useNavigate();
  const [role, setRole] = useState(null);
  const [type, setType] = useState('technical');
  const [numQ, setNumQ] = useState(5);
  const [loading, setLoading] = useState(false);

  const start = async () => {
    if (!role) { toast.error('Please select a role'); return; }
    setLoading(true);
    try {
      const r = await api.post('/interview/start', { role, interview_type: type, num_questions: numQ });
      toast.success('Interview generated!');
      nav(`/interview/${r.data.id}/session`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not start interview. Is Ollama running?');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth:760 }}>
      <h1 style={{ fontSize:24, fontWeight:700, marginBottom:6 }}>Start Mock Interview</h1>
      <p style={{ color:'#718096', fontSize:14, marginBottom:28 }}>Choose your role and type — AI will generate personalised questions.</p>

      <div style={{ background:'#fff', borderRadius:12, padding:24, marginBottom:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize:15, fontWeight:600, marginBottom:14 }}>1. Select Role</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
          {ROLES.map(r => (
            <div key={r.id} onClick={() => setRole(r.id)} style={{
              border: role===r.id ? '2px solid #3b5bdb' : '1px solid #e2e8f0',
              background: role===r.id ? '#ebf4ff' : '#fff',
              borderRadius:10, padding:16, cursor:'pointer', transition:'all .15s'
            }}>
              <div style={{ fontSize:28, marginBottom:8 }}>{r.icon}</div>
              <div style={{ fontSize:13, fontWeight:600 }}>{r.id}</div>
              <div style={{ fontSize:11, color:'#a0aec0', marginTop:3 }}>{r.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background:'#fff', borderRadius:12, padding:24, marginBottom:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize:15, fontWeight:600, marginBottom:14 }}>2. Interview Type</h3>
        <div style={{ display:'flex', gap:12 }}>
          {['technical','hr'].map(t => (
            <button key={t} onClick={() => setType(t)} style={{
              padding:'10px 24px', borderRadius:8, fontSize:13, fontWeight:500, cursor:'pointer',
              background: type===t ? '#3b5bdb' : '#fff',
              color: type===t ? '#fff' : '#4a5568',
              border: type===t ? '1px solid #3b5bdb' : '1px solid #e2e8f0',
              transition:'all .15s'
            }}>
              {t === 'technical' ? '💻 Technical' : '🤝 HR / Behavioural'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background:'#fff', borderRadius:12, padding:24, marginBottom:28, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize:15, fontWeight:600, marginBottom:14 }}>3. Number of Questions</h3>
        <div style={{ display:'flex', gap:10 }}>
          {[3,5,8,10].map(n => (
            <button key={n} onClick={() => setNumQ(n)} style={{
              width:52, height:52, borderRadius:8, fontSize:15, fontWeight:600, cursor:'pointer',
              background: numQ===n ? '#3b5bdb' : '#fff',
              color: numQ===n ? '#fff' : '#4a5568',
              border: numQ===n ? '1px solid #3b5bdb' : '1px solid #e2e8f0',
            }}>{n}</button>
          ))}
        </div>
      </div>

      <button onClick={start} disabled={loading || !role} style={{
        padding:'14px 36px', background: (!role||loading) ? '#a0aec0' : '#3b5bdb',
        color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:700, cursor: !role||loading ? 'not-allowed' : 'pointer'
      }}>
        {loading ? '⏳ Generating questions…' : '▶ Generate & Start Interview'}
      </button>
      {loading && <div style={{ marginTop:12, fontSize:13, color:'#718096' }}>AI is generating questions. This may take 20–40 seconds…</div>}
    </div>
  );
}

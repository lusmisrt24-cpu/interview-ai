import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import ScoreBar from '../components/ScoreBar';
import Badge from '../components/Badge';

export default function InterviewResult() {
  const { id } = useParams();
  const nav = useNavigate();
  const [interview, setInterview] = useState(null);

  useEffect(() => { api.get(`/interview/${id}`).then(r => setInterview(r.data)); }, [id]);

  if (!interview) return <Spinner />;

  const score = Math.round(interview.overall_score);
  const scoreColor = score >= 75 ? '#38a169' : score >= 55 ? '#d69e2e' : '#e53e3e';
  const scoreBadge = score >= 75 ? 'success' : score >= 55 ? 'warning' : 'danger';
  const questions = interview.questions.sort((a,b) => a.order_num - b.order_num);

  const allStrengths = questions.flatMap(q => q.strengths || []);
  const allWeaknesses = questions.flatMap(q => q.weaknesses || []);
  const allTips = questions.flatMap(q => q.tips || []);

  return (
    <div style={{ maxWidth:820 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:700 }}>Interview Complete 🎉</h1>
          <p style={{ color:'#718096', fontSize:14, marginTop:4 }}>{interview.role} · {interview.interview_type} interview</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={() => nav('/interview/start')} style={{ padding:'10px 20px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' }}>
            New Interview
          </button>
          <button onClick={() => nav('/history')} style={{ padding:'10px 20px', background:'#fff', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, cursor:'pointer' }}>
            History
          </button>
        </div>
      </div>

      {/* Score card */}
      <div style={{ background:'#fff', borderRadius:12, padding:28, marginBottom:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)', textAlign:'center' }}>
        <div style={{ fontSize:72, fontWeight:700, color:scoreColor, lineHeight:1 }}>{score}%</div>
        <div style={{ marginTop:12 }}><Badge type={scoreBadge}>{score>=75?'Great Performance':score>=55?'Fair Performance':'Needs Improvement'}</Badge></div>
        <div style={{ display:'flex', justifyContent:'center', gap:32, marginTop:20 }}>
          <div><div style={{ fontSize:12, color:'#a0aec0' }}>Questions</div><div style={{ fontSize:18, fontWeight:600 }}>{questions.length}</div></div>
          <div><div style={{ fontSize:12, color:'#a0aec0' }}>Answered</div><div style={{ fontSize:18, fontWeight:600 }}>{questions.filter(q=>q.score!=null).length}</div></div>
          <div><div style={{ fontSize:12, color:'#a0aec0' }}>Avg/Question</div><div style={{ fontSize:18, fontWeight:600 }}>{score}%</div></div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr', gap:20, marginBottom:20 }}>
        {/* Per question */}
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Question Breakdown</h3>
          {questions.map((q, i) => (
            <div key={q.id} style={{ marginBottom:18, paddingBottom:18, borderBottom: i<questions.length-1 ? '1px solid #f0f4f8' : 'none' }}>
              <div style={{ fontSize:12, color:'#718096', marginBottom:6 }}>Q{i+1}: {q.question_text.slice(0,90)}{q.question_text.length>90?'…':''}</div>
              {q.score != null ? (
                <>
                  <ScoreBar label="" value={Math.round(q.score)} />
                  {q.feedback && <div style={{ fontSize:12, color:'#4a5568', marginTop:4, background:'#f7fafc', padding:'6px 10px', borderRadius:6 }}>{q.feedback}</div>}
                </>
              ) : <div style={{ fontSize:12, color:'#a0aec0' }}>Not answered</div>}
            </div>
          ))}
        </div>

        {/* Feedback */}
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>AI Feedback</h3>
          {allStrengths.slice(0,4).map((s,i) => (
            <div key={i} style={{ background:'#f0fff4', border:'1px solid #9ae6b4', borderRadius:8, padding:'8px 12px', marginBottom:8, fontSize:13, color:'#276749' }}>
              ✅ {s}
            </div>
          ))}
          {allWeaknesses.slice(0,3).map((w,i) => (
            <div key={i} style={{ background:'#fffaf0', border:'1px solid #fbd38d', borderRadius:8, padding:'8px 12px', marginBottom:8, fontSize:13, color:'#7b341e' }}>
              ⚠️ {w}
            </div>
          ))}
          {allTips.slice(0,3).map((t,i) => (
            <div key={i} style={{ background:'#ebf8ff', border:'1px solid #90cdf4', borderRadius:8, padding:'8px 12px', marginBottom:8, fontSize:13, color:'#2c5282' }}>
              💡 {t}
            </div>
          ))}
        </div>
      </div>

      {/* Full Q&A */}
      <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Full Question & Answer Review</h3>
        {questions.map((q, i) => (
          <div key={q.id} style={{ marginBottom:24, paddingBottom:24, borderBottom: i<questions.length-1 ? '1px solid #f0f4f8':'none' }}>
            <div style={{ display:'flex', gap:8, marginBottom:8 }}>
              <span style={{ background:'#3b5bdb', color:'#fff', borderRadius:6, fontSize:11, fontWeight:700, padding:'2px 8px' }}>Q{i+1}</span>
              <Badge type={q.difficulty==='easy'?'success':q.difficulty==='medium'?'warning':'danger'}>{q.difficulty}</Badge>
              <Badge type="info">{q.question_type}</Badge>
            </div>
            <p style={{ fontWeight:500, marginBottom:8, fontSize:14 }}>{q.question_text}</p>
            {q.answer_text && (
              <div style={{ background:'#f7fafc', borderRadius:8, padding:12, fontSize:13, color:'#4a5568', marginBottom:8, lineHeight:1.6 }}>
                <strong>Your answer:</strong> {q.answer_text}
              </div>
            )}
            {q.score != null && (
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:13, fontWeight:600, color:q.score>=75?'#38a169':q.score>=55?'#d69e2e':'#e53e3e' }}>Score: {Math.round(q.score)}%</span>
                {q.feedback && <span style={{ fontSize:12, color:'#718096' }}>— {q.feedback}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

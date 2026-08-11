import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';
import Badge from '../components/Badge';

export default function InterviewSession() {
  const { id } = useParams();
  const nav = useNavigate();
  const [interview, setInterview] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recording, setRecording] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    api.get(`/interview/${id}`).then(r => setInterview(r.data)).catch(() => nav('/dashboard'));
  }, [id, nav]);

  if (!interview) return <Spinner text="Loading interview…" />;

  const questions = interview.questions.sort((a,b) => a.order_num - b.order_num);
  const q = questions[currentIdx];
  const answered = questions.filter(q => q.answer_text).length;
  const progress = (currentIdx / questions.length) * 100;
  const diffBadge = d => d==='easy'?'success':d==='medium'?'warning':'danger';

  const submitAnswer = async () => {
    if (!answer.trim()) { toast.error('Please write your answer first'); return; }
    setSubmitting(true);
    try {
      await api.post(`/interview/${id}/answer`, { question_id: q.id, answer });
      toast.success('Answer evaluated!');
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(i => i + 1);
        setAnswer('');
      } else {
        await api.post(`/interview/${id}/finish`);
        toast.success('Interview complete!');
        nav(`/interview/${id}/result`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Evaluation failed. Is Ollama running?');
    } finally { setSubmitting(false); }
  };

  const toggleRecord = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { toast.error('Voice not supported in this browser'); return; }
    if (recording) {
      recognitionRef.current?.stop(); setRecording(false); return;
    }
    const rec = new SpeechRec();
    rec.continuous = true; rec.interimResults = true; rec.lang = 'en-US';
    rec.onresult = e => {
      let t = '';
      for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript;
      setAnswer(prev => prev + ' ' + t);
    };
    rec.onerror = () => { setRecording(false); toast.error('Voice recognition error'); };
    rec.onend = () => setRecording(false);
    rec.start(); recognitionRef.current = rec; setRecording(true);
  };

  const skipToResult = async () => {
    if (answered === 0) { toast.error('Answer at least one question'); return; }
    await api.post(`/interview/${id}/finish`);
    nav(`/interview/${id}/result`);
  };

  return (
    <div style={{ maxWidth:760 }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:20, fontWeight:700 }}>Interview in Progress</h1>
          <div style={{ fontSize:13, color:'#718096', marginTop:2 }}>
            {interview.role} · {interview.interview_type} · Q{currentIdx+1} of {questions.length}
          </div>
        </div>
        <button onClick={skipToResult} style={{ padding:'8px 16px', background:'#fff', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, cursor:'pointer', color:'#e53e3e' }}>
          End & See Results
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ height:6, background:'#e2e8f0', borderRadius:3, marginBottom:24, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${progress}%`, background:'#3b5bdb', borderRadius:3, transition:'width .4s' }} />
      </div>

      {/* Question */}
      <div style={{ background:'#fff', borderRadius:12, padding:24, marginBottom:20, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <div style={{ display:'flex', gap:8, marginBottom:12 }}>
          <Badge type="info">{q.question_type}</Badge>
          <Badge type={diffBadge(q.difficulty)}>{q.difficulty}</Badge>
        </div>
        <p style={{ fontSize:16, fontWeight:500, lineHeight:1.6 }}>{q.question_text}</p>
      </div>

      {/* Answer */}
      <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)', marginBottom:20 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <label style={{ fontSize:14, fontWeight:600 }}>Your Answer</label>
          <button onClick={toggleRecord} style={{
            padding:'6px 14px', borderRadius:8, fontSize:12, cursor:'pointer', fontWeight:500,
            background: recording ? '#fff5f5' : '#f7fafc',
            color: recording ? '#e53e3e' : '#4a5568',
            border: recording ? '1px solid #feb2b2' : '1px solid #e2e8f0'
          }}>
            {recording ? '⏹ Stop recording' : '🎤 Voice answer'}
          </button>
        </div>
        <textarea
          value={answer}
          onChange={e => setAnswer(e.target.value)}
          placeholder="Type your answer here, or use the voice button to speak your answer…"
          style={{ width:'100%', minHeight:160, padding:'12px 14px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:14, resize:'vertical', outline:'none', fontFamily:'inherit', lineHeight:1.6 }}
        />
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:14 }}>
          <div style={{ fontSize:12, color:'#a0aec0' }}>{answer.length} characters</div>
          <button onClick={submitAnswer} disabled={submitting} style={{
            padding:'12px 28px', background: submitting ? '#a0aec0' : '#3b5bdb', color:'#fff',
            border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor: submitting ? 'not-allowed' : 'pointer'
          }}>
            {submitting ? '⏳ Evaluating…' : currentIdx < questions.length-1 ? 'Submit & Next →' : 'Submit & Finish ✓'}
          </button>
        </div>
        {submitting && <div style={{ marginTop:10, fontSize:13, color:'#718096' }}>AI is evaluating your answer. Please wait 15–30 seconds…</div>}
      </div>

      {/* Question nav */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        {questions.map((_, i) => (
          <div key={i} style={{
            width:32, height:32, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:12, fontWeight:600, cursor:'pointer',
            background: i===currentIdx ? '#3b5bdb' : questions[i].answer_text ? '#c6f6d5' : '#edf2f7',
            color: i===currentIdx ? '#fff' : questions[i].answer_text ? '#276749' : '#4a5568',
            border: i===currentIdx ? '2px solid #3b5bdb' : '1px solid transparent'
          }} onClick={() => setCurrentIdx(i)}>{i+1}</div>
        ))}
      </div>
    </div>
  );
}

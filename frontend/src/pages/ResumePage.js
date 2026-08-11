import React, { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

export default function ResumePage() {
  const [resume, setResume] = useState(null);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    api.get('/resume/').then(r => { setResume(r.data); setSkills(r.data.skills || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const r = await api.post('/resume/upload', fd, { headers:{'Content-Type':'multipart/form-data'} });
      setResume(r.data); setSkills(r.data.skills || []);
      toast.success('Resume uploaded and parsed!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally { setUploading(false); }
  };

  const saveSkills = async () => {
    try {
      await api.put('/resume/skills', { skills });
      toast.success('Skills saved!');
    } catch { toast.error('Could not save skills'); }
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) { setSkills([...skills, s]); setNewSkill(''); }
  };

  if (loading) return <Spinner />;

  const suggested = ['Python','Java','React','SQL','Docker','Spring Boot','AWS','Node.js','MongoDB','Redis','TypeScript','Kubernetes']
    .filter(s => !skills.includes(s));

  return (
    <div style={{ maxWidth:780 }}>
      <h1 style={{ fontSize:24, fontWeight:700, marginBottom:6 }}>Resume & Skills</h1>
      <p style={{ color:'#718096', fontSize:14, marginBottom:24 }}>Upload your resume so AI can generate personalised questions.</p>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Upload */}
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:16 }}>Upload Resume</h3>
          <div onClick={() => fileRef.current.click()} style={{
            border:'2px dashed #cbd5e0', borderRadius:10, padding:40, textAlign:'center',
            cursor:'pointer', transition:'all .15s', background: uploading ? '#f0f4ff' : '#fafafa'
          }}>
            <div style={{ fontSize:40, marginBottom:10 }}>📄</div>
            <div style={{ fontSize:14, fontWeight:500, color:'#4a5568' }}>
              {uploading ? 'Uploading…' : resume?.filename ? `✅ ${resume.filename}` : 'Click to upload resume'}
            </div>
            <div style={{ fontSize:12, color:'#a0aec0', marginTop:6 }}>PDF, DOCX, TXT · Max 5MB</div>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt" style={{ display:'none' }} onChange={handleUpload} />
          {resume?.filename && (
            <div style={{ marginTop:16, fontSize:13, color:'#4a5568', background:'#f0fff4', padding:10, borderRadius:8 }}>
              ✅ <strong>{resume.filename}</strong> uploaded · {resume.skills?.length || 0} skills detected
            </div>
          )}
        </div>

        {/* Skills */}
        <div style={{ background:'#fff', borderRadius:12, padding:24, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:12 }}>Your Skills</h3>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:14, minHeight:60 }}>
            {skills.map(s => (
              <span key={s} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 10px', background:'#ebf4ff', color:'#3b5bdb', borderRadius:20, fontSize:13, fontWeight:500 }}>
                {s}
                <span style={{ cursor:'pointer', color:'#a0aec0', fontSize:16, lineHeight:1 }} onClick={() => setSkills(skills.filter(x=>x!==s))}>×</span>
              </span>
            ))}
            {skills.length === 0 && <div style={{ fontSize:13, color:'#a0aec0' }}>No skills added yet</div>}
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <input value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key==='Enter' && addSkill()}
              placeholder="Add a skill…" style={{ flex:1, padding:'8px 12px', border:'1px solid #e2e8f0', borderRadius:8, fontSize:13, outline:'none' }} />
            <button onClick={addSkill} style={{ padding:'8px 14px', background:'#3b5bdb', color:'#fff', border:'none', borderRadius:8, fontSize:13, cursor:'pointer', fontWeight:600 }}>+</button>
          </div>
          <div style={{ marginTop:14 }}>
            <div style={{ fontSize:12, color:'#a0aec0', marginBottom:8 }}>Suggested:</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {suggested.slice(0,8).map(s => (
                <button key={s} onClick={() => setSkills([...skills, s])} style={{ padding:'3px 10px', background:'#f7fafc', border:'1px solid #e2e8f0', borderRadius:20, fontSize:12, cursor:'pointer', color:'#4a5568' }}>
                  + {s}
                </button>
              ))}
            </div>
          </div>
          <button onClick={saveSkills} style={{ marginTop:16, width:'100%', padding:'10px', background:'#38a169', color:'#fff', border:'none', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer' }}>
            Save Skills
          </button>
        </div>
      </div>
    </div>
  );
}

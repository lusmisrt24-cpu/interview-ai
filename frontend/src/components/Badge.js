import React from 'react';
const colors = {
  success: { bg:'#f0fff4', color:'#276749', border:'#9ae6b4' },
  warning: { bg:'#fffaf0', color:'#7b341e', border:'#fbd38d' },
  danger:  { bg:'#fff5f5', color:'#822727', border:'#feb2b2' },
  info:    { bg:'#ebf8ff', color:'#2c5282', border:'#90cdf4' },
  default: { bg:'#f7fafc', color:'#4a5568', border:'#e2e8f0' },
};
export default function Badge({ children, type = 'default' }) {
  const c = colors[type] || colors.default;
  return (
    <span style={{ display:'inline-block', fontSize:11, padding:'2px 8px', borderRadius:12,
      background:c.bg, color:c.color, border:`1px solid ${c.border}`, fontWeight:500 }}>
      {children}
    </span>
  );
}

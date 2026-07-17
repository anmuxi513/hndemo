import { useState, useEffect } from 'react'
export default function TopBar(){
  const [now,setNow]=useState(new Date())
  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[])
  const pad=n=>String(n).padStart(2,'0')
  return (
    <div style={{height:56,display:'flex',alignItems:'center',justifyContent:'space-between',
      padding:'0 20px',borderBottom:'1px solid var(--border)',background:'var(--panel)'}}>
      <b style={{color:'var(--primary)',letterSpacing:2}}>AI 养护卫士 · 监管平台</b>
      <div style={{display:'flex',gap:20,color:'var(--text-2)'}}>
        <span>全域安全评级：<span style={{color:'var(--ok)'}}>低风险</span></span>
        <span className="num">{now.getFullYear()}-{pad(now.getMonth()+1)}-{pad(now.getDate())} {pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}</span>
        <span style={{color:'var(--ok)'}}>● 系统正常</span>
      </div>
    </div>
  )
}

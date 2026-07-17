export default function MetricCard({title,icon,value,unit,trend,accent='var(--primary)'}){
  return (
    <div className="glow" style={{background:'var(--panel)',borderRadius:8,padding:'14px 18px',flex:1,minWidth:150}}>
      <div style={{color:'var(--text-2)',fontSize:13}}>{icon} {title}</div>
      <div style={{marginTop:6}}><span className="num" style={{fontSize:30,color:accent}}>{value}</span>
        <span style={{color:'var(--text-2)',marginLeft:6}}>{unit}</span></div>
      {trend!=null && <div style={{fontSize:12,color:'var(--text-2)'}}>{trend}</div>}
    </div>
  )
}

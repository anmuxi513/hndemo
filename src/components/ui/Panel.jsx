export default function Panel({title,extra,style,children}){
  return (
    <div className="glow" style={{background:'var(--panel)',borderRadius:8,padding:14,...style}}>
      {title && <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
        <b style={{borderLeft:'3px solid var(--primary)',paddingLeft:8}}>{title}</b>
        <span style={{color:'var(--text-2)',fontSize:12}}>{extra}</span></div>}
      {children}
    </div>
  )
}

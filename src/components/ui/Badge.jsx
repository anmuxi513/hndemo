const MAP={ok:'var(--ok)',warn:'var(--warn)',danger:'var(--danger)',info:'var(--secondary)'}
export default function Badge({level='info',children}){
  const c=MAP[level]||MAP.info
  return <span style={{color:c,border:`1px solid ${c}`,borderRadius:4,padding:'1px 8px',fontSize:12}}>{children}</span>
}

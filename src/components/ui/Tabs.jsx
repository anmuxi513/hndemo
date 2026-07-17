export default function Tabs({items,active,onChange}){
  return <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:12}}>
    {items.map(it=>(
      <div key={it.key} onClick={()=>onChange(it.key)} style={{padding:'5px 14px',cursor:'pointer',borderRadius:4,
        background:active===it.key?'var(--secondary)':'var(--panel-2)',
        color:active===it.key?'#fff':'var(--text-2)'}}>{it.label}</div>))}
  </div>
}

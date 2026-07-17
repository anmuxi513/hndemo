export default function Timeline({items}){
  return <div>{items.map((it,i)=>(
    <div key={i} style={{display:'flex',gap:12,paddingBottom:16}}>
      <div style={{width:10,height:10,borderRadius:5,background:'var(--primary)',marginTop:4,flexShrink:0}}/>
      <div><div style={{fontSize:12,color:'var(--text-2)'}} className="num">{it.time}</div>
        <b>{it.title}</b><div style={{color:'var(--text-2)',fontSize:13}}>{it.desc}</div></div>
    </div>))}</div>
}

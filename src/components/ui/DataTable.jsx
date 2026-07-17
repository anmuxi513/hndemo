export default function DataTable({columns,rows,onRowClick}){
  return <div style={{overflow:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
    <thead><tr>{columns.map(c=><th key={c.key} style={{textAlign:'left',padding:'8px 10px',
      color:'var(--text-2)',borderBottom:'1px solid var(--border)',position:'sticky',top:0,background:'var(--panel)'}}>{c.title}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=>(
      <tr key={r.id||i} onClick={()=>onRowClick&&onRowClick(r)} style={{cursor:onRowClick?'pointer':'default'}}
        onMouseEnter={e=>e.currentTarget.style.background='var(--panel-2)'}
        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
        {columns.map(c=><td key={c.key} style={{padding:'8px 10px',borderBottom:'1px solid var(--border)'}}>
          {c.render?c.render(r):r[c.key]}</td>)}
      </tr>))}</tbody>
  </table></div>
}

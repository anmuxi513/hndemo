import { MENUS } from '../router/menus'
export default function Sidebar({ route, navigate }){
  return (
    <div style={{width:200,background:'var(--panel)',borderRight:'1px solid var(--border)',
      overflowY:'auto',flexShrink:0}}>
      {MENUS.map(m=>{
        const children = m.children||[]
        const active = route===m.key || children.some(c=>c.key===route)
        return (
          <div key={m.key}>
            <div onClick={()=>navigate(m.key)}
              style={{padding:'12px 18px',cursor:'pointer',color:active?'var(--primary)':'var(--text)',
                background:active?'var(--panel-2)':'transparent',
                borderLeft:active?'3px solid var(--primary)':'3px solid transparent'}}>
              <span style={{marginRight:8}}>{m.icon}</span>{m.title}
            </div>
            {active && children.length>0 && children.map(c=>(
              <div key={c.key} onClick={()=>navigate(c.key)}
                style={{padding:'8px 18px 8px 42px',cursor:'pointer',fontSize:13,
                  color:route===c.key?'var(--primary)':'var(--text-2)',
                  background:'var(--panel)'}}>
                {c.title}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export default function Drawer({open,title,onClose,children}){
  if(!open) return null
  return <div onClick={onClose} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.5)',zIndex:50}}>
    <div onClick={e=>e.stopPropagation()} style={{position:'absolute',right:0,top:0,bottom:0,width:460,
      background:'var(--panel)',borderLeft:'1px solid var(--border)',padding:20,overflow:'auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:16}}>
        <b style={{color:'var(--primary)'}}>{title}</b>
        <span onClick={onClose} style={{cursor:'pointer',color:'var(--text-2)'}}>✕</span></div>
      {children}
    </div>
  </div>
}

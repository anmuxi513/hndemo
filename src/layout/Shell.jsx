import TopBar from './TopBar'
import Sidebar from './Sidebar'
export default function Shell({ route, navigate, children }){
  if(route==='dashboard') return <div style={{height:'100vh',overflow:'hidden'}}>{children}</div>
  return (
    <div style={{height:'100vh',display:'flex',flexDirection:'column'}}>
      <TopBar/>
      <div style={{flex:1,display:'flex',minHeight:0}}>
        <Sidebar route={route} navigate={navigate}/>
        <div style={{flex:1,overflow:'auto',padding:20}}>{children}</div>
      </div>
    </div>
  )
}

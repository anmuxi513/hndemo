import { useHashRoute } from './router/useHashRoute'
import Shell from './layout/Shell'
import Dashboard from './pages/Dashboard'

const PAGES = { dashboard: Dashboard }

export default function App(){
  const { route, navigate } = useHashRoute()
  const Page = PAGES[route] || (() => <div style={{color:'var(--text-2)'}}>模块建设中：{route}</div>)
  return <Shell route={route} navigate={navigate}>
    <Page navigate={navigate}/>
  </Shell>
}

import { useHashRoute } from './router/useHashRoute'
import Shell from './layout/Shell'
export default function App(){
  const { route, navigate } = useHashRoute()
  return <Shell route={route} navigate={navigate}>
    <div style={{color:'var(--text)'}}>当前页面：{route}</div>
  </Shell>
}


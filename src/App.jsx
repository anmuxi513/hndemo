import { useHashRoute } from './router/useHashRoute'
import Shell from './layout/Shell'
import Dashboard from './pages/Dashboard'
import Devices from './pages/Devices'
import Events from './pages/Events'
import Ops from './pages/Ops'
import Vehicles from './pages/Vehicles'
import Staff from './pages/Staff'
import Fence from './pages/Fence'
import Alarms from './pages/Alarms'
import Analytics from './pages/Analytics'
import Models from './pages/Models'
import MapCenter from './pages/MapCenter'
import Maintenance from './pages/Maintenance'
import System from './pages/System'
import Risk from './pages/Risk'
import Twin from './pages/Twin'

const PAGES = {
  dashboard: Dashboard,
  devices: Devices,
  'devices-map': Devices,
  'devices-log': Devices,
  events: Events,
  ops: Ops,
  vehicles: Vehicles,
  staff: Staff,
  fence: Fence,
  alarms: Alarms,
  analytics: Analytics,
  models: Models,
  map: MapCenter,
  maintenance: Maintenance,
  system: System,
  risk: Risk,
  twin: Twin,
}

export default function App(){
  const { route, navigate } = useHashRoute()
  const Page = PAGES[route] || (() => <div style={{color:'var(--text-2)'}}>模块建设中：{route}</div>)
  return <Shell route={route} navigate={navigate}>
    <Page key={route} route={route} navigate={navigate}/>
  </Shell>
}

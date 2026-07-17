import { useMemo, useState } from 'react'
import { Panel, Tabs } from '../components/ui'
import GisMap from '../components/GisMap'
import { devices, vehicles, projects, fences } from '../mock/mockData'

const MODE_TABS = [
  { key: 'scatter', label: '散点' },
  { key: 'heat', label: '热力' },
  { key: 'cluster', label: '聚合' },
]

// 施工项目 / 电子围栏在 mockData 中没有经纬度字段，
// 沿用 mockData.js 内部同款的正弦确定性散列，为其推算稳定坐标（非 Math.random）。
const synthOffset = (i, salt) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233 + 1) * 43758.5453
  return (x - Math.floor(x) - 0.5) * 0.3
}

const devicePoints = devices.map((d) => ({
  lng: d.lng, lat: d.lat, name: d.name, status: d.status, layer: '设备',
}))

const vehiclePoints = vehicles.map((v) => ({
  lng: v.lng, lat: v.lat, name: v.plate, status: v.speed > 0 ? 'online' : 'offline', layer: '车辆',
}))

const projectPoints = projects.map((p, i) => ({
  lng: +(121.5 + synthOffset(i, 2)).toFixed(4),
  lat: +(31.2 + synthOffset(i, 3)).toFixed(4),
  name: p.name,
  status: p.status === '已完成' ? 'offline' : 'online',
  layer: '施工点',
}))

const fencePoints = fences.map((f, i) => ({
  lng: +(121.5 + synthOffset(i, 4)).toFixed(4),
  lat: +(31.2 + synthOffset(i, 5)).toFixed(4),
  name: f.name,
  status: f.alarmCount > 0 ? 'offline' : 'online',
  layer: '围栏',
}))

const ALL_POINTS = [...devicePoints, ...vehiclePoints, ...projectPoints, ...fencePoints]
const LAYER_KEYS = ['设备', '车辆', '施工点', '围栏']

export default function MapCenter() {
  const [layers, setLayers] = useState({ 设备: true, 车辆: true, 施工点: true, 围栏: true })
  const [mode, setMode] = useState('scatter')

  const toggleLayer = (k) => setLayers((s) => ({ ...s, [k]: !s[k] }))
  const layerCount = (k) => ALL_POINTS.filter((p) => p.layer === k).length

  const filtered = useMemo(() => ALL_POINTS.filter((p) => layers[p.layer]), [layers])

  const rendered = useMemo(() => {
    if (mode !== 'cluster') return filtered
    // 聚合模式：按 0.05° 网格聚类，展示聚合点及其内部离线状态
    const grid = {}
    filtered.forEach((p) => {
      const key = Math.round(p.lng / 0.05) + '_' + Math.round(p.lat / 0.05)
      if (!grid[key]) grid[key] = { lng: 0, lat: 0, count: 0, offline: 0 }
      grid[key].lng += p.lng
      grid[key].lat += p.lat
      grid[key].count += 1
      if (p.status === 'offline') grid[key].offline += 1
    })
    return Object.values(grid).map((g) => ({
      lng: +(g.lng / g.count).toFixed(4),
      lat: +(g.lat / g.count).toFixed(4),
      name: `聚合点 · ${g.count} 个`,
      status: g.offline > 0 ? 'offline' : 'online',
    }))
  }, [filtered, mode])

  return (
    <div style={{
      height: '100%', width: '100%', overflow: 'auto', padding: '12px 18px',
      display: 'flex', flexDirection: 'column', gap: 12,
      background: 'radial-gradient(circle at 50% 0%, #0f2743 0%, #0a1a2f 60%)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: 'var(--text)' }}>地图中心</span>
        <span style={{ fontSize: 12, color: 'var(--text-2)' }}>GIS MAP CENTER · 全域点位监控</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {LAYER_KEYS.map((k) => (
            <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text)', cursor: 'pointer' }}>
              <input type="checkbox" checked={layers[k]} onChange={() => toggleLayer(k)} />
              {k}<span style={{ color: 'var(--text-2)' }}>（{layerCount(k)}）</span>
            </label>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <Tabs items={MODE_TABS} active={mode} onChange={setMode} />
      </div>

      <Panel title="点位分布" extra={`当前显示 ${rendered.length} 个点位`}>
        <div style={{ filter: mode === 'heat' ? 'blur(1px) saturate(1.6) brightness(1.15)' : 'none' }}>
          <GisMap points={rendered} height={520} />
        </div>
        {mode === 'heat' && (
          <div style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 6 }}>
            * 热力模式为原型示意效果（在散点渲染基础上叠加视觉增强）
          </div>
        )}
        {mode === 'cluster' && (
          <div style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 6 }}>
            * 聚合模式按经纬度网格聚类，点位数量已合并展示
          </div>
        )}
      </Panel>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {LAYER_KEYS.map((k) => (
          <div key={k} className="glow" style={{ background: 'var(--panel)', borderRadius: 8, padding: '12px 16px' }}>
            <div style={{ color: 'var(--text-2)', fontSize: 13 }}>{k}总数</div>
            <div style={{ marginTop: 4 }}>
              <span className="num" style={{ fontSize: 24, color: 'var(--primary)' }}>{layerCount(k)}</span>
              <span style={{ color: 'var(--text-2)', marginLeft: 6, fontSize: 12 }}>个</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { MetricCard, Panel, DataTable, Drawer, Tabs, Badge } from '../components/ui'
import GisMap from '../components/GisMap'
import { devices } from '../mock/mockData'

const STATUS_LABEL = { online: '在线', offline: '离线' }
const STATUS_LEVEL = { online: 'ok', offline: 'danger' }

const TABS = [
  { key: 'list', label: '设备列表' },
  { key: 'map', label: '设备地图' },
  { key: 'log', label: '设备日志' },
]

const LOG_EVENT = (d, i) =>
  d.status === 'offline' ? '离线告警' : i % 3 === 0 ? 'AI 识别上报' : '心跳上报'

const ROUTE_TAB = { 'devices-map': 'map', 'devices-log': 'log' }
export default function Devices({ route } = {}) {
  const [tab, setTab] = useState(ROUTE_TAB[route] || 'list')
  const [selected, setSelected] = useState(null)

  const total = devices.length
  const onlineCount = devices.filter((d) => d.status === 'online').length
  const offlineCount = total - onlineCount

  const listColumns = [
    { key: 'name', title: '名称' },
    { key: 'type', title: '类型' },
    {
      key: 'status',
      title: '状态',
      render: (r) => <Badge level={STATUS_LEVEL[r.status] || 'info'}>{STATUS_LABEL[r.status] || r.status}</Badge>,
    },
    { key: 'project', title: '项目' },
    { key: 'location', title: '位置' },
    { key: 'lastActive', title: '最后活跃', render: (r) => <span className="num">{r.lastActive}</span> },
  ]

  const logRows = devices.map((d, i) => ({
    id: 'LOG-' + d.id,
    time: d.lastActive,
    device: d.name,
    project: d.project,
    event: LOG_EVENT(d, i),
    status: d.status,
  }))

  const logColumns = [
    { key: 'time', title: '时间', render: (r) => <span className="num">{r.time}</span> },
    { key: 'device', title: '设备' },
    { key: 'project', title: '项目' },
    { key: 'event', title: '事件' },
    {
      key: 'status',
      title: '状态',
      render: (r) => <Badge level={STATUS_LEVEL[r.status] || 'info'}>{STATUS_LABEL[r.status] || r.status}</Badge>,
    },
  ]

  const mapPoints = devices.map((d) => ({ lng: d.lng, lat: d.lat, name: d.name, status: d.status }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricCard title="设备总数" icon="🖥" value={total} unit="台" accent="var(--primary)" />
        <MetricCard title="在线设备" icon="✅" value={onlineCount} unit="台" accent="var(--ok)" />
        <MetricCard title="离线设备" icon="⛔" value={offlineCount} unit="台" accent="var(--danger)" />
      </div>

      <Panel>
        <Tabs items={TABS} active={tab} onChange={setTab} />

        {tab === 'list' && (
          <DataTable columns={listColumns} rows={devices} onRowClick={setSelected} />
        )}

        {tab === 'map' && <GisMap points={mapPoints} height={420} />}

        {tab === 'log' && (
          <DataTable columns={logColumns} rows={logRows} />
        )}
      </Panel>

      <Drawer open={!!selected} title={selected ? `设备详情 · ${selected.name}` : ''} onClose={() => setSelected(null)}>
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <Row label="设备编号" value={selected.id} mono />
            <Row label="设备名称" value={selected.name} />
            <Row label="设备类型" value={selected.type} />
            <Row
              label="运行状态"
              value={<Badge level={STATUS_LEVEL[selected.status] || 'info'}>{STATUS_LABEL[selected.status] || selected.status}</Badge>}
            />
            <Row label="所属项目" value={selected.project} />
            <Row label="安装位置" value={selected.location} />
            <Row label="最后活跃时间" value={selected.lastActive} mono />
            <Row label="经纬度" value={`${selected.lng}, ${selected.lat}`} mono />
          </div>
        )}
      </Drawer>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
      <span style={{ color: 'var(--text-2)' }}>{label}</span>
      <span className={mono ? 'num' : ''} style={{ color: 'var(--text)' }}>{value}</span>
    </div>
  )
}

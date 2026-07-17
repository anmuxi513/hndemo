import { useState } from 'react'
import { Tabs, DataTable, Badge, Panel } from '../components/ui'
import { devices } from '../mock/mockData'

const STATUS_LEVEL = { online: 'ok', offline: 'danger' }
const STATUS_TEXT = { online: '在线', offline: '离线' }

const TABS = [
  { key: 'inspect', label: '设备巡检' },
  { key: 'upgrade', label: '远程升级' },
  { key: 'reboot', label: '远程重启' },
  { key: 'log', label: '日志下载' },
  { key: 'network', label: '网络检测' },
  { key: 'sim', label: 'SIM管理' },
]

function notify(action) {
  // 演示原型：所有操作按钮仅弹出模拟提示，不做真实调用
  // eslint-disable-next-line no-alert
  window.alert(`演示原型：已模拟${action}`)
}

const opLinkStyle = { color: 'var(--secondary)', cursor: 'pointer' }

// 固件版本 / SIM 卡号 / 流量占比：mockData 未提供，基于设备索引做确定性推算（非 Math.random）
const fwVersion = (i) => `V${1 + (i % 4)}.${(i * 3) % 10}.${(i * 7) % 10}`
const simNo = (i) => '898604' + String(100000 + i * 733).slice(-6)
const trafficPct = (i) => 25 + ((i * 17) % 65)
const pingMs = (i) => 8 + ((i * 11) % 40)
const lossPct = (i) => i % 6

const rows = devices.map((d, i) => ({
  ...d,
  fw: fwVersion(i),
  sim: simNo(i),
  traffic: trafficPct(i),
  ping: d.status === 'offline' ? null : pingMs(i),
  loss: d.status === 'offline' ? 100 : lossPct(i),
}))

const statusCol = {
  key: 'status', title: '状态',
  render: (r) => <Badge level={STATUS_LEVEL[r.status] || 'info'}>{STATUS_TEXT[r.status] || r.status}</Badge>,
}

const baseCols = [
  { key: 'id', title: '编号' },
  { key: 'name', title: '设备名称' },
  { key: 'type', title: '类型' },
  { key: 'project', title: '所属项目' },
  statusCol,
]

function ProgressBar({ value, color = 'var(--primary)' }) {
  return (
    <div style={{ height: 8, borderRadius: 4, background: 'var(--panel-2)', overflow: 'hidden', minWidth: 90 }}>
      <div style={{ width: `${value}%`, height: '100%', borderRadius: 4, background: color }} />
    </div>
  )
}

export default function Maintenance() {
  const [tab, setTab] = useState('inspect')

  const inspectCols = [
    ...baseCols,
    { key: 'lastActive', title: '最近活跃', render: (r) => <span className="num">{r.lastActive}</span> },
    {
      key: 'op', title: '操作',
      render: (r) => <span style={opLinkStyle} onClick={() => notify(`「${r.name}」设备巡检`)}>发起巡检</span>,
    },
  ]

  const upgradeCols = [
    ...baseCols,
    { key: 'fw', title: '当前固件', render: (r) => <span className="num">{r.fw}</span> },
    {
      key: 'op', title: '操作',
      render: (r) => (
        <span style={opLinkStyle} onClick={() => notify(`「${r.name}」远程升级至最新固件`)}>
          {r.status === 'offline' ? '离线，无法升级' : '升级'}
        </span>
      ),
    },
  ]

  const rebootCols = [
    ...baseCols,
    { key: 'lastActive', title: '最近活跃', render: (r) => <span className="num">{r.lastActive}</span> },
    {
      key: 'op', title: '操作',
      render: (r) => (
        <span style={opLinkStyle} onClick={() => notify(`「${r.name}」远程重启`)}>
          {r.status === 'offline' ? '离线，无法重启' : '重启'}
        </span>
      ),
    },
  ]

  const logCols = [
    ...baseCols,
    { key: 'lastActive', title: '最近活跃', render: (r) => <span className="num">{r.lastActive}</span> },
    {
      key: 'op', title: '操作',
      render: (r) => <span style={opLinkStyle} onClick={() => notify(`「${r.name}」日志下载`)}>下载日志</span>,
    },
  ]

  const networkCols = [
    ...baseCols,
    {
      key: 'ping', title: '延迟(ms)',
      render: (r) => <span className="num">{r.ping == null ? '—' : r.ping}</span>,
    },
    {
      key: 'loss', title: '丢包率',
      render: (r) => <span className="num" style={{ color: r.loss > 10 ? 'var(--danger)' : 'var(--text)' }}>{r.loss}%</span>,
    },
    {
      key: 'op', title: '操作',
      render: (r) => <span style={opLinkStyle} onClick={() => notify(`「${r.name}」网络检测`)}>检测</span>,
    },
  ]

  const simCols = [
    { key: 'id', title: '编号' },
    { key: 'name', title: '设备名称' },
    { key: 'project', title: '所属项目' },
    { key: 'sim', title: 'SIM卡号', render: (r) => <span className="num">{r.sim}</span> },
    {
      key: 'traffic', title: '流量使用',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ProgressBar value={r.traffic} color={r.traffic > 80 ? 'var(--danger)' : 'var(--primary)'} />
          <span className="num" style={{ fontSize: 12, color: 'var(--text-2)' }}>{r.traffic}%</span>
        </div>
      ),
    },
    {
      key: 'simStatus', title: '状态',
      render: (r) => <Badge level={r.traffic > 80 ? 'warn' : 'ok'}>{r.traffic > 80 ? '需续费' : '正常'}</Badge>,
    },
    {
      key: 'op', title: '操作',
      render: (r) => (
        <span style={{ display: 'flex', gap: 12 }}>
          <span style={opLinkStyle} onClick={() => notify(`「${r.name}」SIM卡续费`)}>续费</span>
          <span style={opLinkStyle} onClick={() => notify(`「${r.name}」SIM卡查询`)}>查询</span>
        </span>
      ),
    },
  ]

  const TAB_CONFIG = {
    inspect: { title: '设备巡检', extra: `共 ${rows.length} 台设备`, cols: inspectCols },
    upgrade: { title: '远程升级', extra: '固件版本管理', cols: upgradeCols },
    reboot: { title: '远程重启', extra: '远程运维操作', cols: rebootCols },
    log: { title: '日志下载', extra: '设备运行日志', cols: logCols },
    network: { title: '网络检测', extra: '链路质量监测', cols: networkCols },
    sim: { title: 'SIM管理', extra: '流量卡台账', cols: simCols },
  }
  const cfg = TAB_CONFIG[tab]

  return (
    <div style={{
      height: '100%', width: '100%', overflow: 'auto', padding: '12px 18px',
      display: 'flex', flexDirection: 'column', gap: 12,
      background: 'radial-gradient(circle at 50% 0%, #0f2743 0%, #0a1a2f 60%)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: 'var(--text)' }}>运维中心</span>
        <span style={{ fontSize: 12, color: 'var(--text-2)' }}>MAINTENANCE CENTER · 设备远程运维</span>
      </div>

      <Tabs items={TABS} active={tab} onChange={setTab} />

      <Panel title={cfg.title} extra={cfg.extra}>
        <DataTable columns={cfg.cols} rows={rows} />
      </Panel>
    </div>
  )
}

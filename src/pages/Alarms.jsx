import { useState } from 'react'
import { Tabs, DataTable, Badge, Panel } from '../components/ui'
import { alarms } from '../mock/mockData'

const KIND_BADGE = {
  AI报警: 'danger',
  设备报警: 'warn',
  断电: 'danger',
  离线: 'warn',
  存储异常: 'warn',
  温度过高: 'danger',
}
const LEVEL_BADGE = { 高: 'danger', 中: 'warn', 低: 'ok' }
const CHANNELS = ['短信', '微信', '电话', '推送']

// 通知方式：为每个被通知人分配一个确定性的通知渠道（无 Math.random）
const channelFor = (name, j) => {
  const hash = name.split('').reduce((s, c) => s + c.charCodeAt(0), 0)
  return CHANNELS[(hash + j) % CHANNELS.length]
}

const kinds = [...new Set(alarms.map((a) => a.kind))]
const TABS = [{ key: 'all', label: '全部' }, ...kinds.map((k) => ({ key: k, label: k }))]

export default function Alarms() {
  const [tab, setTab] = useState('all')
  const rows = tab === 'all' ? alarms : alarms.filter((a) => a.kind === tab)

  const columns = [
    { key: 'time', title: '时间' },
    { key: 'kind', title: '类型', render: (r) => <Badge level={KIND_BADGE[r.kind] || 'info'}>{r.kind}</Badge> },
    { key: 'target', title: '对象' },
    { key: 'level', title: '等级', render: (r) => <Badge level={LEVEL_BADGE[r.level] || 'info'}>{r.level}</Badge> },
    {
      key: 'notified',
      title: '通知方式',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {r.notified.map((name, j) => (
            <span
              key={name + j}
              title={name}
              style={{
                fontSize: 11, padding: '1px 6px', borderRadius: 3,
                background: 'var(--panel-2)', color: 'var(--text-2)', border: '1px solid var(--border)',
              }}
            >
              {channelFor(name, j)}·{name}
            </span>
          ))}
        </div>
      ),
    },
  ]

  return (
    <div style={{ height: '100%', width: '100%', padding: '14px 18px', overflow: 'auto' }}>
      <div style={{ marginBottom: 14 }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>告警中心</span>
        <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--text-2)' }}>AI报警 · 设备报警 · 断电 · 离线 · 存储异常 · 温度过高</span>
      </div>

      <Tabs items={TABS} active={tab} onChange={setTab} />

      <Panel title={tab === 'all' ? '全部告警' : tab} extra={`共 ${rows.length} 条`}>
        <DataTable columns={columns} rows={rows} />
      </Panel>
    </div>
  )
}

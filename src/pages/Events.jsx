// AI 事件中心 —— 状态 Tab + 类型筛选 + 事件卡片网格 + 详情抽屉。
import { useMemo, useState } from 'react'
import { Tabs, Drawer, Badge, Panel } from '../components/ui'
import EventDetail, { STATUS_LEVEL, RISK_LEVEL } from '../components/EventDetail'
import { events } from '../mock/mockData'

const STATUS_TABS = [
  { key: 'all', label: '全部' },
  { key: '未处理', label: '未处理' },
  { key: '处理中', label: '处理中' },
  { key: '已完成', label: '已完成' },
  { key: '已关闭', label: '已关闭' },
]

const TYPE_TABS = [
  { key: 'all', label: '全部类型' },
  { key: '未穿反光衣', label: '未穿反光衣' },
  { key: '未佩戴安全帽', label: '未佩戴安全帽' },
  { key: '冒烟起火', label: '冒烟起火' },
]

export default function Events() {
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (status !== 'all' && e.status !== status) return false
      if (type !== 'all' && e.type !== type) return false
      return true
    })
  }, [status, type])

  return (
    <div style={{
      height: '100%', width: '100%', display: 'flex', flexDirection: 'column',
      padding: '12px 18px', gap: 12, overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 0%, #0f2743 0%, #0a1a2f 60%)',
    }}>
      {/* 标题条 */}
      <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: 'var(--text)' }}>
          AI <span style={{ color: 'var(--primary)' }}>事件中心</span>
        </span>
        <span style={{ fontSize: 12, color: 'var(--text-2)' }}>EVENT CENTER · 共 {events.length} 条事件</span>
      </div>

      {/* 筛选区 */}
      <Panel style={{ flex: '0 0 auto' }}>
        <div style={{ marginBottom: 4 }}>
          <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 6 }}>处理状态</div>
          <Tabs items={STATUS_TABS} active={status} onChange={setStatus} />
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 6 }}>事件类型</div>
          <Tabs items={TYPE_TABS} active={type} onChange={setType} />
        </div>
      </Panel>

      {/* 事件卡片网格 */}
      <div style={{ flex: '1 1 0', minHeight: 0, overflow: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ color: 'var(--text-2)', textAlign: 'center', padding: '40px 0' }}>暂无符合条件的事件</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {filtered.map((ev) => (
              <div
                key={ev.id}
                className="glow"
                onClick={() => setSelected(ev)}
                style={{
                  background: 'var(--panel)', border: '1px solid var(--border)', borderRadius: 8,
                  overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                }}
              >
                <img src={ev.img} alt={ev.type} style={{ width: '100%', height: 100, objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Badge level={RISK_LEVEL[ev.level] || 'info'}>{ev.type}</Badge>
                    <Badge level={STATUS_LEVEL[ev.status] || 'info'}>{ev.status}</Badge>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ev.device}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: 'var(--text-2)' }}>{ev.project}</span>
                    <span className="num" style={{ color: 'var(--primary)' }}>{ev.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 详情抽屉 */}
      <Drawer open={!!selected} title={selected ? `事件详情 · ${selected.id}` : ''} onClose={() => setSelected(null)}>
        <EventDetail event={selected} />
      </Drawer>
    </div>
  )
}

import { useState } from 'react'
import { MetricCard, Panel, DataTable, Drawer, Badge } from '../components/ui'
import { staff } from '../mock/mockData'

const assessOf = (s) => {
  if (s.violations === 0 && s.attendance >= 95) return { text: '优秀', level: 'ok' }
  if (s.violations <= 2) return { text: '合格', level: 'warn' }
  return { text: '需关注', level: 'danger' }
}

export default function Staff() {
  const [selected, setSelected] = useState(null)

  const total = staff.length
  const trainedCount = staff.filter((s) => s.trained).length
  const avgAttendance = (staff.reduce((sum, s) => sum + s.attendance, 0) / total).toFixed(1)
  const totalViolations = staff.reduce((sum, s) => sum + s.violations, 0)

  const columns = [
    { key: 'name', title: '姓名' },
    { key: 'team', title: '班组' },
    { key: 'role', title: '岗位' },
    { key: 'cert', title: '证件' },
    {
      key: 'trained',
      title: '培训',
      render: (r) => <Badge level={r.trained ? 'ok' : 'danger'}>{r.trained ? '已培训' : '未培训'}</Badge>,
    },
    { key: 'attendance', title: '考勤', render: (r) => <span className="num">{r.attendance}%</span> },
    {
      key: 'violations',
      title: '违规次数',
      render: (r) => <span className="num" style={{ color: r.violations > 0 ? 'var(--warn)' : 'var(--text)' }}>{r.violations}</span>,
    },
    { key: 'aiEvents', title: 'AI事件', render: (r) => <span className="num">{r.aiEvents}</span> },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricCard title="人员总数" icon="👷" value={total} unit="人" accent="var(--primary)" />
        <MetricCard title="已培训人数" icon="🎓" value={trainedCount} unit="人" accent="var(--ok)" trend={`未培训 ${total - trainedCount} 人`} />
        <MetricCard title="平均出勤率" icon="📋" value={avgAttendance} unit="%" accent="var(--secondary)" />
        <MetricCard title="累计违规次数" icon="⚠" value={totalViolations} unit="次" accent="var(--warn)" />
      </div>

      <Panel title="人员列表" extra={`共 ${total} 人`}>
        <DataTable columns={columns} rows={staff} onRowClick={setSelected} />
      </Panel>

      <Drawer open={!!selected} title={selected ? `人员详情 · ${selected.name}` : ''} onClose={() => setSelected(null)}>
        {selected && (() => {
          const assess = assessOf(selected)
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* 电子工牌卡 */}
              <div
                className="glow num"
                style={{
                  borderRadius: 10,
                  padding: 16,
                  background: 'linear-gradient(135deg,#123253 0%,#0a1a2f 100%)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-2)', letterSpacing: 2 }}>AI 养护卫士 · 电子工牌</span>
                  <Badge level={selected.trained ? 'ok' : 'danger'}>{selected.trained ? '已培训' : '未培训'}</Badge>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 22, color: '#06222f', fontWeight: 700,
                    }}
                  >
                    {selected.name.slice(-2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 18, color: 'var(--text)', fontWeight: 700 }}>{selected.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>{selected.team} · {selected.role}</div>
                  </div>
                </div>
                <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-2)', letterSpacing: 1 }}>
                  工号 {selected.id}
                </div>
              </div>

              {/* 培训/证书/考核明细 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <Row label="持有证件" value={selected.cert} />
                <Row label="培训状态" value={<Badge level={selected.trained ? 'ok' : 'danger'}>{selected.trained ? '已完成' : '未完成'}</Badge>} />
                <Row label="出勤率" value={`${selected.attendance}%`} mono />
                <Row label="违规次数" value={selected.violations} mono />
                <Row label="AI 事件数" value={selected.aiEvents} mono />
                <Row label="综合考核" value={<Badge level={assess.level}>{assess.text}</Badge>} />
              </div>
            </div>
          )
        })()}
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

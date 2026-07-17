import { useState } from 'react'
import { Tabs, DataTable, Drawer, Badge, Timeline, Panel } from '../components/ui'
import VideoTile from '../components/VideoTile'
import { projects, devices } from '../mock/mockData'

const RISK_BADGE = { 高: 'danger', 中: 'warn', 低: 'ok' }
const STATUS_BADGE = { 进行中: 'info', 待开始: 'warn', 已完成: 'ok' }

const TABS = [
  { key: 'projects', label: '施工项目' },
  { key: 'zones', label: '作业区' },
  { key: 'logs', label: '施工日志' },
  { key: 'inspect', label: '巡查整改' },
]

const LOG_POOL = [
  '开工交底完成', '设备进场核验', '夜间施工许可核验', '安全教育培训',
  '车道封闭确认', '材料进场验收', '阶段验收合格', '完工清场',
]
const TIME_POOL = ['08:00:00', '09:30:00', '11:20:00', '14:15:00', '16:45:00', '20:10:00', '22:30:00']

// 施工日志：按项目循环生成两条记录，全部为确定性拼装（无 Math.random / new Date）
const logs = projects.flatMap((p, i) => ([
  { id: `L${i}-1`, time: TIME_POOL[(i * 2) % TIME_POOL.length], project: p.name, content: LOG_POOL[i % LOG_POOL.length], recorder: p.owner },
  { id: `L${i}-2`, time: TIME_POOL[(i * 2 + 1) % TIME_POOL.length], project: p.name, content: LOG_POOL[(i + 3) % LOG_POOL.length], recorder: p.owner },
]))

// 巡查整改闭环：巡查发现 → 整改通知 → 整改完成 → 复查关闭
const inspectItems = projects.flatMap((p, i) => {
  const t = (k) => TIME_POOL[(i + k) % TIME_POOL.length]
  return [
    { time: t(0), title: '巡查发现', desc: `${p.name}：巡查发现风险隐患，项目负责人 ${p.owner}` },
    { time: t(1), title: '整改通知', desc: `已下发整改通知单，责任人 ${p.owner} 限期整改` },
    { time: t(2), title: '整改完成', desc: `${p.owner} 完成整改，提交复查申请` },
    { time: t(3), title: '复查关闭', desc: `复查合格，闭环关闭` },
  ]
})

const logColumns = [
  { key: 'time', title: '时间' },
  { key: 'project', title: '项目' },
  { key: 'content', title: '内容' },
  { key: 'recorder', title: '记录人' },
]

export default function Ops() {
  const [tab, setTab] = useState('projects')
  const [row, setRow] = useState(null)

  const projectColumns = [
    { key: 'name', title: '项目' },
    { key: 'owner', title: '负责人' },
    { key: 'start', title: '开始时间' },
    { key: 'lanes', title: '封闭车道' },
    { key: 'risk', title: '风险', render: (r) => <Badge level={RISK_BADGE[r.risk] || 'info'}>{r.risk}</Badge> },
    { key: 'status', title: '状态', render: (r) => <Badge level={STATUS_BADGE[r.status] || 'info'}>{r.status}</Badge> },
  ]

  const projDevices = row ? devices.filter((d) => d.project === row.name).slice(0, 4) : []
  const location = row
    ? (projDevices[0] && projDevices[0].location) || `上海市浦东新区源深路 K${10 + projects.indexOf(row) * 2}`
    : ''

  return (
    <div style={{ height: '100%', width: '100%', padding: '14px 18px', overflow: 'auto' }}>
      <div style={{ marginBottom: 14 }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>作业监管</span>
        <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--text-2)' }}>施工项目 · 作业区 · 施工日志 · 巡查整改</span>
      </div>

      <Tabs items={TABS} active={tab} onChange={setTab} />

      {tab === 'projects' && (
        <Panel title="施工项目" extra={`共 ${projects.length} 个项目`}>
          <DataTable columns={projectColumns} rows={projects} onRowClick={setRow} />
        </Panel>
      )}

      {tab === 'zones' && (
        <Panel title="作业区" extra={`共 ${projects.length} 个作业区`}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {projects.map((p) => (
              <div key={p.id} style={{
                background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 8, padding: 12,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <b style={{ color: 'var(--text)' }}>{p.name}</b>
                  <Badge level={STATUS_BADGE[p.status] || 'info'}>{p.status}</Badge>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.9 }}>
                  <div>负责人：{p.owner}</div>
                  <div>封闭车道：{p.lanes}</div>
                  <div>开始时间：{p.start}</div>
                  <div>风险等级：<Badge level={RISK_BADGE[p.risk] || 'info'}>{p.risk}</Badge></div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'logs' && (
        <Panel title="施工日志" extra={`共 ${logs.length} 条记录`}>
          <DataTable columns={logColumns} rows={logs} />
        </Panel>
      )}

      {tab === 'inspect' && (
        <Panel title="巡查整改闭环" extra="巡查发现 → 整改通知 → 整改完成 → 复查关闭">
          <Timeline items={inspectItems} />
        </Panel>
      )}

      <Drawer open={!!row} title={row ? row.name : ''} onClose={() => setRow(null)}>
        {row && (
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 2.2, marginBottom: 12 }}>
              <div>施工位置：<span style={{ color: 'var(--text)' }}>{location}</span></div>
              <div>开始时间：<span style={{ color: 'var(--text)' }} className="num">{row.start}</span></div>
              <div>封闭车道：<span style={{ color: 'var(--text)' }}>{row.lanes}</span></div>
              <div>负责人：<span style={{ color: 'var(--text)' }}>{row.owner}</span></div>
              <div>风险等级：<Badge level={RISK_BADGE[row.risk] || 'info'}>{row.risk}</Badge></div>
              <div>状态：<Badge level={STATUS_BADGE[row.status] || 'info'}>{row.status}</Badge></div>
              <div>
                关联设备：
                <span style={{ color: 'var(--text)' }}>
                  {projDevices.length ? projDevices.map((d) => d.name).join('、') : '暂无关联设备'}
                </span>
              </div>
            </div>
            <div style={{ height: 160 }}>
              <VideoTile name={row.name} />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}

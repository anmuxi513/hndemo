import { useState } from 'react'
import { Tabs, DataTable, Badge, Panel } from '../components/ui'
import { models } from '../mock/mockData'

const STATUS_LEVEL = { 运行中: 'ok', 训练中: 'warn', 已停用: 'danger' }

const TABS = [
  { key: 'manage', label: '模型管理' },
  { key: 'market', label: '算法市场' },
  { key: 'version', label: '算法版本' },
  { key: 'train', label: '算法训练' },
]

function notify(action) {
  // 演示原型：所有操作按钮仅弹出模拟提示，不做真实调用
  // eslint-disable-next-line no-alert
  window.alert(`演示原型：已模拟${action}`)
}

function ProgressBar({ value, color = 'var(--primary)' }) {
  return (
    <div style={{ height: 8, borderRadius: 4, background: 'var(--panel-2)', overflow: 'hidden', minWidth: 100 }}>
      <div style={{ width: `${value}%`, height: '100%', borderRadius: 4, background: color }} />
    </div>
  )
}

const opLinkStyle = { color: 'var(--secondary)', cursor: 'pointer' }

export default function Models() {
  const [tab, setTab] = useState('manage')

  const manageCols = [
    { key: 'id', title: '编号' },
    { key: 'name', title: '模型名称' },
    { key: 'version', title: '版本' },
    { key: 'accuracy', title: '准确率', render: (r) => <span className="num">{r.accuracy}%</span> },
    { key: 'status', title: '状态', render: (r) => <Badge level={STATUS_LEVEL[r.status] || 'info'}>{r.status}</Badge> },
    {
      key: 'trainProgress',
      title: '训练进度',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ProgressBar value={r.trainProgress} color={r.status === '训练中' ? 'var(--warn)' : 'var(--ok)'} />
          <span className="num" style={{ fontSize: 12, color: 'var(--text-2)' }}>{r.trainProgress}%</span>
        </div>
      ),
    },
    {
      key: 'op',
      title: '操作',
      render: (r) => (
        <span style={opLinkStyle} onClick={() => notify(r.status === '已停用' ? '启用模型' : '停用模型')}>
          {r.status === '已停用' ? '启用' : '停用'}
        </span>
      ),
    },
  ]

  const versionCols = [
    { key: 'id', title: '编号' },
    { key: 'name', title: '模型名称' },
    { key: 'version', title: '当前版本' },
    { key: 'accuracy', title: '准确率', render: (r) => <span className="num">{r.accuracy}%</span> },
    { key: 'status', title: '状态', render: (r) => <Badge level={STATUS_LEVEL[r.status] || 'info'}>{r.status}</Badge> },
    {
      key: 'op',
      title: '操作',
      render: () => (
        <span style={{ display: 'flex', gap: 12 }}>
          <span style={opLinkStyle} onClick={() => notify('版本回滚')}>回滚</span>
          <span style={opLinkStyle} onClick={() => notify('发布新版本')}>发布新版本</span>
        </span>
      ),
    },
  ]

  const training = models.filter((m) => m.status === '训练中')
  const trainCols = [
    { key: 'id', title: '编号' },
    { key: 'name', title: '模型名称' },
    { key: 'version', title: '版本' },
    {
      key: 'trainProgress',
      title: '训练进度',
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ProgressBar value={r.trainProgress} color="var(--warn)" />
          <span className="num" style={{ fontSize: 12, color: 'var(--text-2)' }}>{r.trainProgress}%</span>
        </div>
      ),
    },
    {
      key: 'op',
      title: '操作',
      render: (r) => (
        <span style={{ display: 'flex', gap: 12 }}>
          <span style={opLinkStyle} onClick={() => notify(`「${r.name}」暂停训练`)}>暂停</span>
          <span style={opLinkStyle} onClick={() => notify(`「${r.name}」终止训练`)}>终止</span>
        </span>
      ),
    },
  ]

  return (
    <div style={{
      height: '100%', width: '100%', overflow: 'auto', padding: '12px 18px',
      display: 'flex', flexDirection: 'column', gap: 12,
      background: 'radial-gradient(circle at 50% 0%, #0f2743 0%, #0a1a2f 60%)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: 'var(--text)' }}>AI 模型中心</span>
        <span style={{ fontSize: 12, color: 'var(--text-2)' }}>MODEL CENTER · 算法模型全生命周期管理</span>
      </div>

      <Tabs items={TABS} active={tab} onChange={setTab} />

      {tab === 'manage' && (
        <Panel title="模型管理" extra={`共 ${models.length} 个模型`}>
          <DataTable columns={manageCols} rows={models} />
        </Panel>
      )}

      {tab === 'market' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {models.map((m) => (
            <div key={m.id} className="glow" style={{ background: 'var(--panel)', borderRadius: 8, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <b style={{ color: 'var(--text)' }}>{m.name}</b>
                <Badge level={STATUS_LEVEL[m.status] || 'info'}>{m.status}</Badge>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 10 }}>版本 {m.version} · 编号 {m.id}</div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-2)' }}>准确率</span>
                <span className="num" style={{ color: 'var(--primary)' }}>{m.accuracy}%</span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: 'var(--panel-2)', overflow: 'hidden', marginBottom: 10 }}>
                <div style={{
                  width: `${m.accuracy}%`, height: '100%',
                  background: 'linear-gradient(90deg, var(--secondary), var(--primary))',
                }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-2)' }}>训练进度</span>
                <span className="num" style={{ color: 'var(--text-2)' }}>{m.trainProgress}%</span>
              </div>
              <ProgressBar value={m.trainProgress} color={m.status === '训练中' ? 'var(--warn)' : 'var(--ok)'} />

              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <div
                  style={{ flex: 1, textAlign: 'center', padding: '6px 0', borderRadius: 4, background: 'var(--panel-2)', border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, color: 'var(--text)' }}
                  onClick={() => notify(`「${m.name}」部署`)}
                >部署</div>
                <div
                  style={{ flex: 1, textAlign: 'center', padding: '6px 0', borderRadius: 4, background: 'var(--panel-2)', border: '1px solid var(--border)', cursor: 'pointer', fontSize: 12, color: 'var(--text)' }}
                  onClick={() => notify(`「${m.name}」订阅`)}
                >订阅</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'version' && (
        <Panel title="算法版本" extra="版本发布与回滚">
          <DataTable columns={versionCols} rows={models} />
        </Panel>
      )}

      {tab === 'train' && (
        <Panel title="算法训练" extra={`训练中 ${training.length} 个`}>
          {training.length > 0
            ? <DataTable columns={trainCols} rows={training} />
            : <div style={{ color: 'var(--text-2)', fontSize: 13, padding: '20px 0', textAlign: 'center' }}>当前无训练中的任务</div>}
        </Panel>
      )}
    </div>
  )
}

import { Panel, DataTable, Badge } from '../components/ui'
import GisMap from '../components/GisMap'
import { fences, alarms } from '../mock/mockData'

const CAT_BADGE = { 危险区域: 'danger', 安全区域: 'ok', 施工区域: 'warn' }

// 确定性伪随机（与 mockData 同样的 sine 散列手法），围绕上海 lng≈121.5 lat≈31.2 抖动
const rnd = (seed) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}
const jitter = (seed, salt) => (rnd(seed * 3 + salt * 7 + 1) - 0.5) * 0.3

const mapPoints = fences.map((f, i) => ({
  lng: +(121.5 + jitter(i, 0)).toFixed(4),
  lat: +(31.2 + jitter(i, 1)).toFixed(4),
  name: f.name,
  status: f.category === '危险区域' ? 'offline' : 'online',
}))

function ShapeIcon({ shape }) {
  const base = { display: 'inline-block', width: 11, height: 11, marginRight: 6, verticalAlign: 'middle', border: '1.5px solid var(--secondary)', flexShrink: 0 }
  if (shape === '圆形') return <span style={{ ...base, borderRadius: '50%' }} />
  if (shape === '多边形') return <span style={{ ...base, border: 'none', background: 'var(--secondary)', opacity: 0.55, clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
  return <span style={base} />
}

const fenceColumns = [
  { key: 'name', title: '名称' },
  { key: 'shape', title: '形状', render: (r) => <span style={{ display: 'flex', alignItems: 'center' }}><ShapeIcon shape={r.shape} />{r.shape}</span> },
  { key: 'category', title: '类别', render: (r) => <Badge level={CAT_BADGE[r.category] || 'info'}>{r.category}</Badge> },
  { key: 'alarmCount', title: '报警数', render: (r) => <span className="num">{r.alarmCount}</span> },
]

// 报警记录：由围栏 alarmCount 派生，触发时间取自 alarms 池循环（确定性，无 new Date）
const alarmRecords = fences
  .filter((f) => f.alarmCount > 0)
  .map((f, i) => ({
    id: f.id,
    name: f.name,
    category: f.category,
    time: alarms[i % alarms.length].time,
    count: f.alarmCount,
  }))
  .sort((a, b) => b.count - a.count)

const recordColumns = [
  { key: 'name', title: '围栏' },
  { key: 'category', title: '类别', render: (r) => <Badge level={CAT_BADGE[r.category] || 'info'}>{r.category}</Badge> },
  { key: 'time', title: '最近触发时间' },
  { key: 'count', title: '累计报警数', render: (r) => <span className="num">{r.count}</span> },
]

export default function Fence() {
  return (
    <div style={{ height: '100%', width: '100%', padding: '14px 18px', overflow: 'auto' }}>
      <div style={{ marginBottom: 14 }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>电子围栏</span>
        <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--text-2)' }}>危险区域 · 安全区域 · 施工区域</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 12, alignItems: 'start' }}>
        <Panel title="围栏分布" extra={`共 ${fences.length} 处围栏`}>
          <GisMap points={mapPoints} height={420} />
        </Panel>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Panel title="围栏列表" extra={`共 ${fences.length} 条`}>
            <DataTable columns={fenceColumns} rows={fences} />
          </Panel>

          <Panel title="报警记录" extra={`共 ${alarmRecords.length} 条`}>
            {alarmRecords.length
              ? <DataTable columns={recordColumns} rows={alarmRecords} />
              : <div style={{ color: 'var(--text-2)', fontSize: 12 }}>暂无报警记录</div>}
          </Panel>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { MetricCard, Panel, DataTable, Drawer, Badge } from '../components/ui'
import VideoTile from '../components/VideoTile'
import { vehicles } from '../mock/mockData'

const COMPASS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
const compassOf = (dir) => COMPASS[Math.round((dir % 360) / 45) % 8]

const onOff = (v) => (v ? '开启' : '关闭')
const onOffLevel = (v) => (v ? 'ok' : 'info')

export default function Vehicles() {
  const [selected, setSelected] = useState(null)

  const total = vehicles.length
  const movingCount = vehicles.filter((v) => v.speed > 0).length
  const antiCrashOn = vehicles.filter((v) => v.antiCrash).length

  const columns = [
    { key: 'plate', title: '车牌' },
    { key: 'type', title: '类型' },
    { key: 'driver', title: '司机' },
    { key: 'speed', title: '速度', render: (r) => <span className="num">{r.speed} km/h</span> },
    { key: 'dir', title: '方向', render: (r) => <span className="num">{r.dir}° {compassOf(r.dir)}</span> },
    { key: 'project', title: '项目' },
    {
      key: 'antiCrash',
      title: '防撞车',
      render: (r) => <Badge level={r.antiCrash ? 'ok' : 'danger'}>{r.antiCrash ? '正常' : '异常'}</Badge>,
    },
    {
      key: 'arrowLight',
      title: '箭头灯',
      render: (r) => <Badge level={onOffLevel(r.arrowLight)}>{onOff(r.arrowLight)}</Badge>,
    },
    {
      key: 'flashLight',
      title: '爆闪灯',
      render: (r) => <Badge level={onOffLevel(r.flashLight)}>{onOff(r.flashLight)}</Badge>,
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricCard title="车辆总数" icon="🚚" value={total} unit="辆" accent="var(--primary)" />
        <MetricCard title="行驶中" icon="🛣" value={movingCount} unit="辆" accent="var(--ok)" />
        <MetricCard title="防撞车正常" icon="🛡" value={antiCrashOn} unit="辆" accent="var(--secondary)" trend={`异常 ${total - antiCrashOn} 辆`} />
      </div>

      <Panel title="车辆列表" extra={`共 ${total} 辆`}>
        <DataTable columns={columns} rows={vehicles} onRowClick={setSelected} />
      </Panel>

      <Drawer open={!!selected} title={selected ? `车辆详情 · ${selected.plate}` : ''} onClose={() => setSelected(null)}>
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ height: 140 }}>
              <VideoTile name={selected.plate} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <Row label="车辆编号" value={selected.id} mono />
              <Row label="车辆类型" value={selected.type} />
              <Row label="司机" value={selected.driver} />
              <Row label="所属项目" value={selected.project} />
              <Row label="当前速度" value={`${selected.speed} km/h`} mono />
              <Row label="行驶方向" value={`${selected.dir}° ${compassOf(selected.dir)}`} mono />
              <Row label="GPS 坐标" value={`${selected.lng}, ${selected.lat}`} mono />
            </div>

            <div>
              <div style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 8 }}>AI 安全设备状态</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Badge level={selected.antiCrash ? 'ok' : 'danger'}>防撞车 {selected.antiCrash ? '正常' : '异常'}</Badge>
                <Badge level={onOffLevel(selected.arrowLight)}>箭头灯 {onOff(selected.arrowLight)}</Badge>
                <Badge level={onOffLevel(selected.flashLight)}>爆闪灯 {onOff(selected.flashLight)}</Badge>
              </div>
            </div>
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

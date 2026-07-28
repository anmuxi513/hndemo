import { useEffect, useMemo, useState } from 'react'
import { MetricCard, Panel, Chart, Badge } from '../components/ui'
import GisMap from '../components/GisMap'
import VideoTile from '../components/VideoTile'
import { overview, trend24h, typeDist, cameraTop, events, projects, devices } from '../mock/mockData'

const TYPE_COLORS = ['#00e5ff', '#2a7fff', '#22c55e', '#f59e0b', '#ef4444', '#a78bfa', '#f472b6', '#facc15', '#34d399']
const RISK_LEVEL = { 高: 'danger', 中: 'warn', 低: 'ok' }
const EVENT_LEVEL = { 高: 'danger', 中: 'warn', 低: 'ok' }
const pad2 = (n) => String(n).padStart(2, '0')

// 顶部时钟：本页唯一允许使用 new Date() 的位置（原型级实时感）。
function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function Dashboard({ navigate }) {
  const now = useClock()
  const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`
  const dateStr = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`

  const mapPoints = useMemo(
    () => devices.map((d) => ({ lng: d.lng, lat: d.lat, name: d.name, status: d.status })),
    [],
  )
  const camTiles = cameraTop.slice(0, 4)
  const rankEvents = events.slice(0, 8)
  const isUp = overview.dodPct >= 0

  const onPointClick = (row) => {
    // 原型级：仅打印，不做实际跳转
    // eslint-disable-next-line no-console
    console.log('[Dashboard] item click:', row)
  }

  const lineOption = {
    backgroundColor: 'transparent',
    grid: { left: 34, right: 12, top: 16, bottom: 24 },
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(10,26,47,.92)', borderColor: '#1c3a5e', textStyle: { color: '#e6f2ff' } },
    xAxis: {
      type: 'category',
      data: trend24h.map((_, i) => `${i}时`),
      axisLine: { lineStyle: { color: '#1c3a5e' } },
      axisLabel: { color: '#8aa4c0', fontSize: 10, interval: 3 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#1c3a5e', type: 'dashed' } },
      axisLabel: { color: '#8aa4c0', fontSize: 10 },
    },
    series: [{
      type: 'line',
      data: trend24h,
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      itemStyle: { color: '#00e5ff' },
      lineStyle: { color: '#00e5ff', width: 2 },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
          { offset: 0, color: 'rgba(0,229,255,.35)' },
          { offset: 1, color: 'rgba(0,229,255,0)' },
        ] },
      },
    }],
  }

  const pieOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item', backgroundColor: 'rgba(10,26,47,.92)', borderColor: '#1c3a5e', textStyle: { color: '#e6f2ff' } },
    legend: {
      orient: 'vertical', right: 4, top: 'middle', itemWidth: 8, itemHeight: 8,
      textStyle: { color: '#8aa4c0', fontSize: 11 }, formatter: (n) => (n.length > 5 ? n.slice(0, 5) + '…' : n),
    },
    series: [{
      type: 'pie',
      radius: ['42%', '68%'],
      center: ['36%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: 'var(--panel)', borderWidth: 2 },
      label: { show: false },
      labelLine: { show: false },
      data: typeDist.map((d, i) => ({ name: d.name, value: d.value, itemStyle: { color: TYPE_COLORS[i % TYPE_COLORS.length] } })),
    }],
  }

  const barOption = {
    backgroundColor: 'transparent',
    grid: { left: 70, right: 16, top: 8, bottom: 8 },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: 'rgba(10,26,47,.92)', borderColor: '#1c3a5e', textStyle: { color: '#e6f2ff' } },
    xAxis: { type: 'value', axisLabel: { color: '#8aa4c0', fontSize: 10 }, splitLine: { lineStyle: { color: '#1c3a5e', type: 'dashed' } } },
    yAxis: {
      type: 'category', inverse: true,
      data: cameraTop.map((d) => d.name),
      axisLine: { lineStyle: { color: '#1c3a5e' } },
      axisLabel: { color: '#8aa4c0', fontSize: 10 },
    },
    series: [{
      type: 'bar',
      data: cameraTop.map((d) => d.value),
      barWidth: 10,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [
          { offset: 0, color: '#2a7fff' },
          { offset: 1, color: '#00e5ff' },
        ] },
      },
    }],
  }

  return (
    <div style={{
      height: '100%', width: '100%', display: 'flex', flexDirection: 'column',
      padding: '12px 18px', gap: 12, overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 0%, #0f2743 0%, #0a1a2f 60%)',
    }}>
      {/* 顶部标题条 */}
      <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, color: 'var(--text)' }}>
            AI 养护卫士 <span style={{ color: 'var(--primary)' }}>驾驶舱</span>
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>DRIVING COCKPIT · 智能监管指挥大屏</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            onClick={() => navigate && navigate('events')}
            style={{ fontSize: 12, color: 'var(--text-2)', cursor: 'pointer', border: '1px solid var(--border)', borderRadius: 4, padding: '3px 10px' }}
          >
            进入工作台 →
          </span>
          <span className="num" style={{ fontSize: 12, color: 'var(--text-2)' }}>{dateStr}</span>
          <span className="num" style={{ fontSize: 20, color: 'var(--primary)', minWidth: 78, textAlign: 'right' }}>{timeStr}</span>
        </div>
      </div>

      {/* 6 张指标卡 */}
      <div style={{ flex: '0 0 auto', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricCard title="今日总预警" icon="⚠" value={overview.totalAlerts} unit="条" accent="var(--primary)" />
        <MetricCard title="待处置预警" icon="⏳" value={overview.pending} unit="条" accent="var(--warn)" />
        <MetricCard title="在线摄像头" icon="📷" value={overview.onlineCameras} unit="路" accent="var(--secondary)" />
        <MetricCard title="在线设备" icon="🖥" value={overview.onlineDevices} unit="台" accent="var(--ok)"
          trend={`离线 ${overview.offline} 台`} />
        <MetricCard title="全域安全评级" icon="🛡" value={overview.safetyLevel} unit="" accent="var(--ok)" />
        <MetricCard title="同比昨日" icon={isUp ? '📈' : '📉'} value={Math.abs(overview.dodPct).toFixed(2)} unit="%"
          accent={isUp ? 'var(--danger)' : 'var(--ok)'} trend={isUp ? '↑ 较昨日上升' : '↓ 较昨日下降'} />
      </div>

      {/* 中排：监控 / GIS地图 / 报警排行+项目 */}
      <div style={{ flex: '1 1 0', minHeight: 0, display: 'grid', gridTemplateColumns: '300px 1fr 320px', gap: 12 }}>
        <Panel title="监控实时画面" extra={`${camTiles.length}路在线`} style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 8 }}>
            {camTiles.map((c, i) => (
              <VideoTile key={c.name} name={c.name} ts={`14:2${i}:0${i}`} />
            ))}
          </div>
        </Panel>

        <Panel title="GIS 地图" extra="设备分布 · 实时" style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <GisMap points={mapPoints} height="100%" />
          </div>
        </Panel>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          <Panel title="今日报警排行" style={{ flex: '1 1 50%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
              {rankEvents.map((e, i) => (
                <div key={e.id} onClick={() => onPointClick(e)} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px',
                  borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: 12,
                }}>
                  <span className="num" style={{
                    width: 18, height: 18, lineHeight: '18px', textAlign: 'center', borderRadius: 3, flexShrink: 0,
                    background: i < 3 ? 'var(--danger)' : 'var(--panel-2)', color: i < 3 ? '#fff' : 'var(--text-2)', fontSize: 11,
                  }}>{i + 1}</span>
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text)' }}>{e.type}</span>
                  <Badge level={EVENT_LEVEL[e.level] || 'info'}>{e.level}</Badge>
                  <span className="num" style={{ color: 'var(--text-2)', flexShrink: 0 }}>{e.time}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="今日施工项目" style={{ flex: '1 1 50%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
              {projects.map((p) => (
                <div key={p.id} onClick={() => onPointClick(p)} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px',
                  borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: 12,
                }}>
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text)' }}>{p.name}</span>
                  <Badge level={RISK_LEVEL[p.risk] || 'info'}>{p.risk}风险</Badge>
                  <span style={{ color: 'var(--text-2)', flexShrink: 0 }}>{p.status}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* 下排：3 张图表 */}
      <div style={{ flex: '0 0 230px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        <Panel title="今日预警趋势" extra="近24小时">
          <Chart option={lineOption} height={178} />
        </Panel>
        <Panel title="预警类型分布" extra={`共${typeDist.reduce((s, d) => s + d.value, 0)}条`}>
          <Chart option={pieOption} height={178} />
        </Panel>
        <Panel title="摄像头预警 TOP10" extra="按预警数排序">
          <Chart option={barOption} height={178} />
        </Panel>
      </div>
    </div>
  )
}

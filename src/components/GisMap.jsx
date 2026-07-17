import Chart from './ui/Chart'

// 离线散点地图（无外网地图瓦片/无 geojson）：在归一化经纬度坐标系上绘制点位，
// 用径向渐变容器 + 网格背景模拟“大屏 GIS”观感。
// points: Array<{lng:number, lat:number, name:string, status:'online'|'offline'|string}>
export default function GisMap({ points = [], height = 360 }) {
  const data = points.map((p) => ({
    name: p.name,
    value: [p.lng, p.lat],
    status: p.status,
  }))
  const onlineCount = points.filter((p) => p.status !== 'offline').length
  const offlineCount = points.length - onlineCount

  const option = {
    backgroundColor: 'transparent',
    grid: { left: 6, right: 6, top: 6, bottom: 6 },
    xAxis: {
      min: 121.35, max: 121.75, show: false, type: 'value',
      splitLine: { show: false },
    },
    yAxis: {
      min: 31.05, max: 31.35, show: false, type: 'value',
      splitLine: { show: false },
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,26,47,.92)',
      borderColor: '#1c3a5e',
      textStyle: { color: '#e6f2ff', fontSize: 12 },
      formatter: (o) =>
        `${o.data.name}<br/>状态：${o.data.status === 'offline' ? '离线' : '在线'}<br/>坐标：${o.data.value[0].toFixed(3)}, ${o.data.value[1].toFixed(3)}`,
    },
    series: [
      // 静态底点（无光圈），加强分布密度感
      {
        type: 'scatter',
        coordinateSystem: 'cartesian2d',
        data,
        symbolSize: 6,
        itemStyle: {
          color: (p) => (p.data.status === 'offline' ? '#ef4444' : '#00e5ff'),
          opacity: 0.35,
        },
        silent: true,
        z: 1,
      },
      // 呼吸光圈点位（可交互）
      {
        type: 'effectScatter',
        coordinateSystem: 'cartesian2d',
        data,
        symbolSize: 10,
        rippleEffect: { scale: 3, brushType: 'stroke' },
        itemStyle: {
          color: (p) => (p.data.status === 'offline' ? '#ef4444' : '#00e5ff'),
          shadowBlur: 8,
          shadowColor: 'rgba(0,229,255,.6)',
        },
        label: { show: false },
        z: 2,
      },
    ],
  }

  const onEvents = {
    click: (params) => {
      // 原型级：仅打印，不做实际跳转
      // eslint-disable-next-line no-console
      console.log('[GisMap] click point:', params && params.data)
    },
  }

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 8,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 40%, #123253, #0a1a2f)',
        backgroundImage:
          'radial-gradient(circle at 50% 40%, #123253, #0a1a2f), ' +
          'repeating-linear-gradient(0deg, rgba(0,229,255,.06) 0, rgba(0,229,255,.06) 1px, transparent 1px, transparent 40px), ' +
          'repeating-linear-gradient(90deg, rgba(0,229,255,.06) 0, rgba(0,229,255,.06) 1px, transparent 1px, transparent 40px)',
        border: '1px solid var(--border)',
      }}
    >
      <div
        style={{
          position: 'absolute', top: 8, left: 10, fontSize: 12, color: 'var(--text-2)',
          display: 'flex', gap: 12, zIndex: 2,
        }}
        className="num"
      >
        <span><span style={{ color: 'var(--primary)' }}>●</span> 在线 {onlineCount}</span>
        <span><span style={{ color: 'var(--danger)' }}>●</span> 离线 {offlineCount}</span>
      </div>
      <Chart option={option} height={height} onEvents={onEvents} />
    </div>
  )
}

import { useMemo } from 'react'
import { MetricCard, Panel, Chart } from '../components/ui'
import { trend24h, typeDist, events, projects, staff, models, devices, overview } from '../mock/mockData'

const PALETTE = ['#00e5ff', '#2a7fff', '#22c55e', '#f59e0b', '#ef4444']
const TYPE_COLORS = ['#00e5ff', '#2a7fff', '#22c55e', '#f59e0b', '#ef4444', '#a78bfa', '#f472b6', '#facc15', '#34d399']

const TOOLTIP_STYLE = { backgroundColor: 'rgba(10,26,47,.92)', borderColor: '#1c3a5e', textStyle: { color: '#e6f2ff' } }
const AXIS_LABEL = { color: '#8aa4c0', fontSize: 10 }
const SPLIT_LINE = { lineStyle: { color: '#1c3a5e', type: 'dashed' } }
const AXIS_LINE = { lineStyle: { color: '#1c3a5e' } }

export default function Analytics() {
  // ---------- 违规趋势（近24小时）----------
  const lineOption = useMemo(() => ({
    backgroundColor: 'transparent',
    grid: { left: 36, right: 16, top: 20, bottom: 26 },
    tooltip: { trigger: 'axis', ...TOOLTIP_STYLE },
    xAxis: {
      type: 'category',
      data: trend24h.map((_, i) => `${i}时`),
      axisLine: AXIS_LINE,
      axisLabel: { ...AXIS_LABEL, interval: 1 },
      axisTick: { show: false },
    },
    yAxis: { type: 'value', splitLine: SPLIT_LINE, axisLabel: AXIS_LABEL },
    series: [{
      type: 'line',
      data: trend24h,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      itemStyle: { color: '#00e5ff' },
      lineStyle: { color: '#00e5ff', width: 2 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(0,229,255,.35)' },
            { offset: 1, color: 'rgba(0,229,255,0)' },
          ],
        },
      },
    }],
  }), [])

  // ---------- 预警类型分布 ----------
  const pieOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item', ...TOOLTIP_STYLE },
    legend: {
      orient: 'vertical', right: 4, top: 'middle', itemWidth: 8, itemHeight: 8,
      textStyle: { color: '#8aa4c0', fontSize: 11 },
    },
    series: [{
      type: 'pie',
      radius: ['42%', '68%'],
      center: ['38%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: 'var(--panel)', borderWidth: 2 },
      label: { show: false },
      labelLine: { show: false },
      data: typeDist.map((d, i) => ({ name: d.name, value: d.value, itemStyle: { color: TYPE_COLORS[i % TYPE_COLORS.length] } })),
    }],
  }), [])

  // ---------- 项目排行（按预警事件数）----------
  const projectRank = useMemo(() => {
    const counts = projects.map((p) => ({
      name: p.name,
      value: events.filter((e) => e.project === p.name).length,
    }))
    return counts.sort((a, b) => b.value - a.value)
  }, [])

  const projectBarOption = useMemo(() => ({
    backgroundColor: 'transparent',
    grid: { left: 96, right: 20, top: 8, bottom: 8 },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, ...TOOLTIP_STYLE },
    xAxis: { type: 'value', axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE },
    yAxis: {
      type: 'category', inverse: true,
      data: projectRank.map((d) => d.name),
      axisLine: AXIS_LINE,
      axisLabel: { ...AXIS_LABEL, fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: projectRank.map((d) => d.value),
      barWidth: 12,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [
          { offset: 0, color: '#2a7fff' },
          { offset: 1, color: '#00e5ff' },
        ] },
      },
    }],
  }), [projectRank])

  // ---------- 人员/班组排行（违规+AI事件综合分）----------
  const staffRank = useMemo(() => {
    return staff
      .map((s) => ({ label: `${s.name}·${s.team}`, score: s.violations * 2 + s.aiEvents, violations: s.violations, aiEvents: s.aiEvents }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
  }, [])

  const staffBarOption = useMemo(() => ({
    backgroundColor: 'transparent',
    grid: { left: 118, right: 20, top: 8, bottom: 8 },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' }, ...TOOLTIP_STYLE,
      formatter: (params) => {
        const d = staffRank[params[0].dataIndex]
        return `${d.label}<br/>违规 ${d.violations} 次 · AI事件 ${d.aiEvents} 次`
      },
    },
    xAxis: { type: 'value', axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE },
    yAxis: {
      type: 'category', inverse: true,
      data: staffRank.map((d) => d.label),
      axisLine: AXIS_LINE,
      axisLabel: { ...AXIS_LABEL, fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: staffRank.map((d) => d.score),
      barWidth: 12,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [
          { offset: 0, color: '#f59e0b' },
          { offset: 1, color: '#facc15' },
        ] },
      },
    }],
  }), [staffRank])

  // ---------- 设备在线率 ----------
  const deviceStats = useMemo(() => {
    const total = devices.length
    const online = devices.filter((d) => d.status === 'online').length
    const rate = total ? +((online / total) * 100).toFixed(1) : 0
    return { total, online, offline: total - online, rate }
  }, [])

  const gaugeOption = useMemo(() => ({
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge',
      min: 0,
      max: 100,
      radius: '92%',
      startAngle: 220,
      endAngle: -40,
      axisLine: { lineStyle: { width: 14, color: [[deviceStats.rate / 100, '#00e5ff'], [1, '#1c3a5e']] } },
      pointer: { show: false },
      progress: { show: true, width: 14, itemStyle: { color: '#00e5ff' } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: false },
      detail: {
        valueAnimation: true,
        formatter: '{value}%',
        color: '#e6f2ff',
        fontSize: 26,
        fontWeight: 700,
        offsetCenter: [0, 4],
      },
      title: { show: false },
      data: [{ value: deviceStats.rate }],
    }],
  }), [deviceStats])

  // ---------- AI 指标卡组 ----------
  const aiMetrics = useMemo(() => {
    const avgAccuracy = models.length ? models.reduce((s, m) => s + m.accuracy, 0) / models.length : 0
    const errorRate = 100 - avgAccuracy
    const falsePositive = +(errorRate * 0.55).toFixed(2)
    const missRate = +(errorRate * 0.45).toFixed(2)
    return {
      aiCount: overview.aiCount,
      accuracy: +avgAccuracy.toFixed(2),
      falsePositive,
      missRate,
    }
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>数据分析</div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>ANALYTICS · AI 识别与预警趋势统计</div>
      </div>

      {/* AI 指标卡组 */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricCard title="AI 识别次数" icon="🎯" value={aiMetrics.aiCount.toLocaleString()} unit="次" accent="var(--primary)" />
        <MetricCard title="识别准确率" icon="✅" value={aiMetrics.accuracy} unit="%" accent="var(--ok)" />
        <MetricCard title="误报率" icon="⚠" value={aiMetrics.falsePositive} unit="%" accent="var(--warn)" />
        <MetricCard title="漏报率" icon="⛔" value={aiMetrics.missRate} unit="%" accent="var(--danger)" />
      </div>

      {/* 图表网格 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <Panel title="违规趋势" extra="近24小时" style={{ gridColumn: 'span 2', minWidth: 0 }}>
          <Chart option={lineOption} height={260} />
        </Panel>
        <Panel title="预警类型分布" extra={`共${typeDist.reduce((s, d) => s + d.value, 0)}条`}>
          <Chart option={pieOption} height={260} />
        </Panel>
        <Panel title="项目排行" extra="按预警事件数">
          <Chart option={projectBarOption} height={260} />
        </Panel>
        <Panel title="人员/班组排行" extra="违规+AI事件综合分">
          <Chart option={staffBarOption} height={260} />
        </Panel>
        <Panel title="设备在线率" extra={`在线 ${deviceStats.online} / 共 ${deviceStats.total} 台`}>
          <Chart option={gaugeOption} height={260} />
        </Panel>
      </div>
    </div>
  )
}

import { Panel, DataTable, Chart, Badge } from '../components/ui'
import { projects, staff, trend24h } from '../mock/mockData'

// 说明：本页为二期能力示意（风险预测中心），全部指标基于现有 mock 数据
// 通过确定性函数（索引 + 三角函数散列）派生，禁止 Math.random()/new Date()。

const RISK_BASE = { 高: 78, 中: 52, 低: 24 }
const riskIndexOf = (p, i) =>
  Math.min(97, Math.round(RISK_BASE[p.risk] + Math.abs(Math.sin(i * 1.73 + p.name.length * 0.6)) * 20))
const levelOfIndex = (v) => (v >= 70 ? 'danger' : v >= 45 ? 'warn' : 'ok')
const labelOfIndex = (v) => (v >= 70 ? '高风险' : v >= 45 ? '中风险' : '低风险')

const rankedProjects = projects
  .map((p, i) => ({ ...p, riskIndex: riskIndexOf(p, i) }))
  .sort((a, b) => b.riskIndex - a.riskIndex)

// ---------- 高风险班组排名（按 team 聚合 staff 的违规/AI事件数） ----------
const TEAM_ORDER = []
const teamAgg = {}
staff.forEach((s) => {
  if (!teamAgg[s.team]) {
    teamAgg[s.team] = { team: s.team, violations: 0, aiEvents: 0, count: 0 }
    TEAM_ORDER.push(s.team)
  }
  teamAgg[s.team].violations += s.violations
  teamAgg[s.team].aiEvents += s.aiEvents
  teamAgg[s.team].count += 1
})
const teamRanking = TEAM_ORDER.map((t) => teamAgg[t])
  .map((t) => ({ ...t, score: t.violations * 3 + t.aiEvents * 2 }))
  .sort((a, b) => b.score - a.score)

// ---------- 高风险时段（trend24h 均值以上标红） ----------
const avgTrend = trend24h.reduce((s, v) => s + v, 0) / trend24h.length
const peakHour = trend24h.reduce((maxI, v, i, arr) => (v > arr[maxI] ? i : maxI), 0)
const highHours = trend24h.filter((v) => v > avgTrend).length

// ---------- 风险指数热力图（7×24，确定性生成） ----------
const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const heatVal = (d, h) =>
  Math.min(99, Math.round(Math.abs(Math.sin((d * 7 + h * 1.3) * 0.5)) * 58 + Math.abs(Math.cos(h * 0.4 + d)) * 40))
const heatData = []
for (let d = 0; d < 7; d++) {
  for (let h = 0; h < 24; h++) heatData.push([h, d, heatVal(d, h)])
}

const topProject = rankedProjects[0]
const topTeam = teamRanking[0]

export default function Risk() {
  const tableColumns = [
    { key: 'name', title: '施工点名称' },
    { key: 'owner', title: '负责人' },
    { key: 'lanes', title: '车道' },
    { key: 'status', title: '状态' },
    {
      key: 'riskIndex',
      title: '风险指数',
      render: (r) => (
        <span className="num" style={{ color: `var(--${levelOfIndex(r.riskIndex)})`, fontWeight: 700 }}>
          {r.riskIndex}
        </span>
      ),
    },
    {
      key: 'level',
      title: '预测风险等级',
      render: (r) => <Badge level={levelOfIndex(r.riskIndex)}>{labelOfIndex(r.riskIndex)}</Badge>,
    },
  ]

  const teamBarOption = {
    backgroundColor: 'transparent',
    grid: { left: 90, right: 24, top: 8, bottom: 8 },
    tooltip: {
      trigger: 'axis', axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10,26,47,.92)', borderColor: '#1c3a5e', textStyle: { color: '#e6f2ff' },
      formatter: (ps) => {
        const p = ps[0]
        const t = teamRanking[p.dataIndex]
        return `${t.team}<br/>风险分 ${t.score}<br/>违规 ${t.violations} · AI事件 ${t.aiEvents}`
      },
    },
    xAxis: { type: 'value', axisLabel: { color: '#8aa4c0', fontSize: 10 }, splitLine: { lineStyle: { color: '#1c3a5e', type: 'dashed' } } },
    yAxis: {
      type: 'category', inverse: true,
      data: teamRanking.map((t) => t.team),
      axisLine: { lineStyle: { color: '#1c3a5e' } },
      axisLabel: { color: '#8aa4c0', fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: teamRanking.map((t) => t.score),
      barWidth: 14,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [{ offset: 0, color: '#f59e0b' }, { offset: 1, color: '#ef4444' }],
        },
      },
      label: { show: true, position: 'right', color: '#e6f2ff', fontSize: 11 },
    }],
  }

  const hourLineOption = {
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
      symbolSize: 6,
      itemStyle: { color: (p) => (p.data > avgTrend ? '#ef4444' : '#00e5ff') },
      lineStyle: { color: '#00e5ff', width: 2 },
      markLine: {
        symbol: 'none',
        label: { color: '#8aa4c0', fontSize: 10, formatter: '均值' },
        lineStyle: { color: '#f59e0b', type: 'dashed' },
        data: [{ yAxis: +avgTrend.toFixed(1) }],
      },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(0,229,255,.32)' }, { offset: 1, color: 'rgba(0,229,255,0)' }],
        },
      },
    }],
  }

  const heatOption = {
    backgroundColor: 'transparent',
    grid: { left: 54, right: 16, top: 10, bottom: 30 },
    tooltip: {
      backgroundColor: 'rgba(10,26,47,.92)', borderColor: '#1c3a5e', textStyle: { color: '#e6f2ff' },
      formatter: (p) => `${DAYS[p.data[1]]} ${p.data[0]}时<br/>风险指数：${p.data[2]}`,
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 24 }, (_, i) => `${i}`),
      splitArea: { show: true },
      axisLine: { lineStyle: { color: '#1c3a5e' } },
      axisLabel: { color: '#8aa4c0', fontSize: 9, interval: 1 },
    },
    yAxis: {
      type: 'category',
      data: DAYS,
      splitArea: { show: true },
      axisLine: { lineStyle: { color: '#1c3a5e' } },
      axisLabel: { color: '#8aa4c0', fontSize: 11 },
    },
    visualMap: {
      min: 0, max: 100, show: true, orient: 'horizontal',
      right: 0, top: -2, itemWidth: 10, itemHeight: 100,
      textStyle: { color: '#8aa4c0', fontSize: 10 },
      inRange: { color: ['#123253', '#2a7fff', '#f59e0b', '#ef4444'] },
    },
    series: [{
      type: 'heatmap',
      data: heatData,
      itemStyle: { borderColor: 'var(--bg, #0a1a2f)', borderWidth: 1 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,229,255,.5)' } },
    }],
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 头部标题条 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: 'var(--text)' }}>风险预测中心</span>
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>RISK PREDICTION CENTER</span>
        </div>
        <span
          className="glow"
          style={{
            fontSize: 12, color: 'var(--primary)', border: '1px solid var(--primary)',
            borderRadius: 999, padding: '3px 12px', background: 'rgba(0,229,255,.08)',
          }}
        >
          ◆ 二期能力 · 预测型 AI 能力示意
        </span>
      </div>

      {/* 高风险施工点预测 */}
      <Panel title="高风险施工点预测" extra={`共 ${rankedProjects.length} 个施工点 · 按风险指数排序`}>
        <DataTable columns={tableColumns} rows={rankedProjects} />
      </Panel>

      {/* 高风险班组排名 + 高风险时段 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Panel title="高风险班组排名" extra="违规×3 + AI事件×2">
          <Chart option={teamBarOption} height={220} />
        </Panel>
        <Panel title="高风险时段分析" extra={`峰值 ${peakHour}时 · 共${highHours}个高风险时段`}>
          <Chart option={hourLineOption} height={220} />
        </Panel>
      </div>

      {/* 风险指数热力图 */}
      <Panel title="风险指数热力图" extra="近7日 × 24小时（预测）">
        <Chart option={heatOption} height={280} />
      </Panel>

      {/* AI 风险研判报告 */}
      <Panel title="AI 风险研判报告" extra="模型自动生成 · 仅供参考">
        <div style={{ fontSize: 13, lineHeight: 1.9, color: 'var(--text)' }}>
          <p>
            综合近期施工作业、班组行为及环境时段数据研判：当前风险等级最高的施工点为
            <b style={{ color: 'var(--danger)' }}> {topProject.name}</b>（负责人 {topProject.owner}），
            预测风险指数 <span className="num" style={{ color: 'var(--danger)' }}>{topProject.riskIndex}</span>，
            建议加强现场巡查频次及安全交底。
          </p>
          <p>
            班组维度中，<b style={{ color: 'var(--warn)' }}>{topTeam.team}</b> 违规与 AI 识别事件综合风险分最高
            （<span className="num">{topTeam.score}</span> 分，累计违规 {topTeam.violations} 次、AI 事件 {topTeam.aiEvents} 起），
            建议纳入重点管控名单并开展专项安全培训。
          </p>
          <p>
            时段分布上，<span className="num" style={{ color: 'var(--primary)' }}>{peakHour}时</span> 前后为预警高发时段，
            全天共有 <span className="num">{highHours}</span> 个时段风险指数高于均值，建议在高风险时段提升人员在岗密度与设备巡检等级。
          </p>
          <p style={{ color: 'var(--text-2)' }}>
            * 以上研判结论由风险预测模型基于历史数据自动生成，为二期能力规划示意内容，暂未接入真实预测引擎。
          </p>
        </div>
      </Panel>
    </div>
  )
}

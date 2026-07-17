// AI 事件详情 —— 供 Events.jsx 在 <Drawer> 内渲染的内容组件。
import { Timeline, Badge } from './ui'

const STATUS_LEVEL = { 未处理: 'danger', 处理中: 'warn', 已完成: 'ok', 已关闭: 'info' }
const RISK_LEVEL = { 高: 'danger', 中: 'warn', 低: 'ok' }

// 纯字符串/数字运算的时间偏移（不使用 Date），用于生成处理流程时间线的确定性时间戳。
function addMinutes(timeStr, min) {
  const [h, m, s] = timeStr.split(':').map(Number)
  let total = h * 60 + m + min
  total = ((total % 1440) + 1440) % 1440
  const hh = Math.floor(total / 60)
  const mm = total % 60
  const pad2 = (n) => String(n).padStart(2, '0')
  return `${pad2(hh)}:${pad2(mm)}:${pad2(s)}`
}

function buildTimeline(ev) {
  const steps = [
    { offset: 0, title: 'AI 检测发现', desc: `AI 算法自动识别「${ev.type}」，置信度 ${ev.aiConfidence}%` },
  ]
  if (ev.status === '处理中' || ev.status === '已完成' || ev.status === '已关闭') {
    steps.push({ offset: 4, title: '人工介入核实', desc: `值班人员已确认告警，事件转入处理中` })
  }
  if (ev.status === '已完成') {
    steps.push({ offset: 22, title: '现场处置完成', desc: `已派单处理并完成整改，事件闭环` })
  }
  if (ev.status === '已关闭') {
    steps.push({ offset: 22, title: '现场处置完成', desc: `已派单处理并完成整改` })
    steps.push({ offset: 40, title: '事件已关闭', desc: `经复核确认无风险，事件关闭归档` })
  }
  if (ev.status === '未处理') {
    steps.push({ offset: 6, title: '待人工确认', desc: `事件尚未处理，请及时派单处置` })
  }
  return steps.map((s) => ({ time: addMinutes(ev.time, s.offset), title: s.title, desc: s.desc }))
}

const btnStyle = {
  flex: 1, textAlign: 'center', padding: '8px 0', borderRadius: 4, cursor: 'pointer',
  background: 'var(--panel-2)', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13,
}

const rowStyle = {
  display: 'flex', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13,
}
const labelStyle = { width: 70, color: 'var(--text-2)', flexShrink: 0 }

export default function EventDetail({ event }) {
  if (!event) return null

  const timeline = buildTimeline(event)
  const notify = (action) => {
    // eslint-disable-next-line no-alert
    window.alert(`演示原型：已模拟${action}`)
  }

  return (
    <div>
      {/* 大图占位 */}
      <img
        src={event.img}
        alt={event.type}
        style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 6, display: 'block' }}
      />

      {/* AI 分析 */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <b style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 8 }}>AI 分析</b>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
          <span style={{ color: 'var(--text)' }}>识别类型：{event.type}</span>
          <span className="num" style={{ color: 'var(--primary)' }}>置信度 {event.aiConfidence}%</span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'var(--panel-2)', overflow: 'hidden' }}>
          <div style={{
            width: `${event.aiConfidence}%`, height: '100%', borderRadius: 4,
            background: 'linear-gradient(90deg, var(--secondary), var(--primary))',
          }} />
        </div>
      </div>

      {/* 事件信息表 */}
      <div style={{ marginTop: 18 }}>
        <b style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 8, display: 'block', marginBottom: 8 }}>事件信息</b>
        <div style={rowStyle}><span style={labelStyle}>时间</span><span className="num" style={{ color: 'var(--text)' }}>{event.time}</span></div>
        <div style={rowStyle}><span style={labelStyle}>项目</span><span style={{ color: 'var(--text)' }}>{event.project}</span></div>
        <div style={rowStyle}><span style={labelStyle}>设备</span><span style={{ color: 'var(--text)' }}>{event.device}</span></div>
        <div style={rowStyle}><span style={labelStyle}>位置</span><span style={{ color: 'var(--text)' }}>{event.location}</span></div>
        <div style={{ ...rowStyle, borderBottom: 'none' }}>
          <span style={labelStyle}>等级</span>
          <Badge level={RISK_LEVEL[event.level] || 'info'}>{event.level}</Badge>
        </div>
      </div>

      {/* 处理流程时间线 */}
      <div style={{ marginTop: 18 }}>
        <b style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 8, display: 'block', marginBottom: 8 }}>处理流程</b>
        <Timeline items={timeline} />
      </div>

      {/* 底部操作按钮 */}
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <div style={btnStyle} onClick={() => notify('派单')}>一键派单</div>
        <div style={btnStyle} onClick={() => notify('通知')}>一键通知</div>
        <div style={btnStyle} onClick={() => notify('导出')}>导出</div>
      </div>
    </div>
  )
}

export { STATUS_LEVEL, RISK_LEVEL }

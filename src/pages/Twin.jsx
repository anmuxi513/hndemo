import { Panel, MetricCard } from '../components/ui'

// 数字孪生 · 二期能力示意页
// 说明：使用纯 SVG 等距（isometric）投影模拟施工现场三维场景，
// 不依赖任何 3D 引擎或外部素材；坐标全部由网格坐标 (gx,gy,gz) 通过
// 固定公式确定性投影得到，不使用 Math.random()/new Date()。

const TILE_W = 64
const TILE_H = 32
const Z_UNIT = 26
const GX = 9 // 横向格数
const GY = 6 // 纵向格数

// 等距投影：网格坐标 -> 屏幕坐标
const proj = (gx, gy, gz = 0) => [
  (gx - gy) * (TILE_W / 2),
  (gx + gy) * (TILE_H / 2) - gz * Z_UNIT,
]
const pts = (arr) => arr.map((p) => p.join(',')).join(' ')

// ---------- 建筑 / 堆场（简单立方体） ----------
const BUILDINGS = [
  { x: 1, y: 1, w: 2, d: 1.4, h: 1.8, top: '#2c4a70', left: '#16324f', right: '#0d2036', label: '现场指挥棚' },
  { x: 6.4, y: 3.2, w: 1.2, d: 1.2, h: 1.1, top: '#3a5a82', left: '#1c3a5e', right: '#12283f', label: '物料堆场' },
]

function buildingFaces(b) {
  const { x, y, w, d, h } = b
  const top = pts([proj(x, y, h), proj(x + w, y, h), proj(x + w, y + d, h), proj(x, y + d, h)])
  const left = pts([proj(x, y + d, 0), proj(x + w, y + d, 0), proj(x + w, y + d, h), proj(x, y + d, h)])
  const right = pts([proj(x + w, y, 0), proj(x + w, y + d, 0), proj(x + w, y + d, h), proj(x + w, y, h)])
  const labelPos = proj(x + w / 2, y + d / 2, h)
  return { top, left, right, labelPos }
}

// ---------- 摄像机（含视场角扇形） ----------
const CAMERAS = [
  { x: 2, y: 0.2, dir: 130, label: '摄像机-01' },
  { x: 7.6, y: 5.2, dir: -50, label: '摄像机-02' },
]
const CAM_H = 2.6
const CAM_RADIUS = 2.1
const CAM_SPREAD = 26 // 度

function camFov(c) {
  const rad = (deg) => (deg * Math.PI) / 180
  const a1 = rad(c.dir - CAM_SPREAD)
  const a2 = rad(c.dir + CAM_SPREAD)
  const g1 = [c.x + CAM_RADIUS * Math.cos(a1), c.y + CAM_RADIUS * Math.sin(a1) * 0.6]
  const g2 = [c.x + CAM_RADIUS * Math.cos(a2), c.y + CAM_RADIUS * Math.sin(a2) * 0.6]
  return pts([proj(c.x, c.y, 0), proj(g1[0], g1[1], 0), proj(g2[0], g2[1], 0)])
}

// ---------- 人员 ----------
const PEOPLE = [
  { x: 2.4, y: 3.1, name: '张伟', alert: true, event: '未佩戴安全帽' },
  { x: 5.2, y: 1.6, name: '王建国', alert: false },
  { x: 4, y: 4.6, name: '刘洋', alert: false },
]

// ---------- 防撞车 ----------
const VEHICLES = [{ x: 3.9, y: 3.8, w: 0.9, d: 0.6, h: 0.7, label: '防撞车-01' }]

// ---------- 电子围栏（危险区域，多边形） ----------
const FENCE = [
  [0.4, 3.8], [3.4, 3.8], [3.4, 5.6], [0.4, 5.6],
]
const fencePoints = pts(FENCE.map(([gx, gy]) => proj(gx, gy, 0.02)))

// ---------- 地面网格（棋盘格铺装） ----------
const groundTiles = []
for (let gx = 0; gx < GX; gx++) {
  for (let gy = 0; gy < GY; gy++) {
    groundTiles.push({
      key: `t${gx}-${gy}`,
      points: pts([proj(gx, gy), proj(gx + 1, gy), proj(gx + 1, gy + 1), proj(gx, gy + 1)]),
      fill: (gx + gy) % 2 === 0 ? '#123253' : '#0f2743',
    })
  }
}

const LEGEND = [
  { color: '#22c55e', label: '人员（在岗正常）' },
  { color: '#ef4444', label: '人员（AI 预警）' },
  { color: '#f59e0b', label: '防撞车 / 防撞设备' },
  { color: '#00e5ff', label: '摄像机及监控视场' },
  { color: '#facc15', label: '电子围栏（危险区域）' },
  { color: '#2c4a70', label: '现场建筑 / 物料堆场' },
]

export default function Twin() {
  const alertPerson = PEOPLE.find((p) => p.alert)
  const popupAnchor = alertPerson ? proj(alertPerson.x, alertPerson.y, 0.9) : [0, 0]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 头部标题条 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: 'var(--text)' }}>数字孪生</span>
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>DIGITAL TWIN · 施工现场三维示意</span>
        </div>
        <span
          className="glow"
          style={{
            fontSize: 12, color: 'var(--primary)', border: '1px solid var(--primary)',
            borderRadius: 999, padding: '3px 12px', background: 'rgba(0,229,255,.08)',
          }}
        >
          ◆ 数字孪生 · 二期能力示意（非真实三维引擎渲染）
        </span>
      </div>

      {/* 概览指标 */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <MetricCard title="在场人员" icon="🧍" value={PEOPLE.length} unit="人" accent="var(--ok)" />
        <MetricCard title="AI 预警人员" icon="⚠" value={PEOPLE.filter((p) => p.alert).length} unit="人" accent="var(--danger)" />
        <MetricCard title="布防摄像机" icon="📷" value={CAMERAS.length} unit="路" accent="var(--primary)" />
        <MetricCard title="防撞车辆" icon="🚧" value={VEHICLES.length} unit="辆" accent="var(--warn)" />
        <MetricCard title="电子围栏" icon="🛑" value={FENCE.length ? 1 : 0} unit="个" accent="var(--secondary)" />
      </div>

      <Panel title="施工现场数字孪生场景" extra="伪三维等距投影 · 非真实建模">
        <div
          className="glow"
          style={{
            borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)',
            background: 'radial-gradient(circle at 50% 20%, #123253 0%, #0a1a2f 70%)',
          }}
        >
          <svg viewBox="-230 -160 540 440" width="100%" height={520} preserveAspectRatio="xMidYMid meet">
            {/* 地面棋盘格 */}
            <g>
              {groundTiles.map((t) => (
                <polygon key={t.key} points={t.points} fill={t.fill} stroke="#1c3a5e" strokeWidth={0.6} />
              ))}
            </g>

            {/* 电子围栏 */}
            <g>
              <polygon points={fencePoints} fill="#facc15" fillOpacity={0.14} stroke="#facc15" strokeWidth={1.6} strokeDasharray="6 5" />
              <text
                x={proj(1.9, 4.7, 0.02)[0]}
                y={proj(1.9, 4.7, 0.02)[1]}
                fill="#facc15" fontSize={11} textAnchor="middle"
              >
                电子围栏 · 危险区域
              </text>
            </g>

            {/* 建筑 / 堆场 */}
            {BUILDINGS.map((b, i) => {
              const f = buildingFaces(b)
              return (
                <g key={`b${i}`}>
                  <polygon points={f.left} fill={b.left} stroke="#0a1a2f" strokeWidth={0.6} />
                  <polygon points={f.right} fill={b.right} stroke="#0a1a2f" strokeWidth={0.6} />
                  <polygon points={f.top} fill={b.top} stroke="#0a1a2f" strokeWidth={0.6} />
                  <text x={f.labelPos[0]} y={f.labelPos[1] - 4} fill="#8aa4c0" fontSize={10} textAnchor="middle">
                    {b.label}
                  </text>
                </g>
              )
            })}

            {/* 摄像机 + 视场角 */}
            {CAMERAS.map((c, i) => {
              const base = proj(c.x, c.y, 0)
              const top = proj(c.x, c.y, CAM_H)
              return (
                <g key={`c${i}`}>
                  <polygon points={camFov(c)} fill="#00e5ff" fillOpacity={0.1} stroke="#00e5ff" strokeOpacity={0.35} strokeWidth={1} />
                  <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke="#1c3a5e" strokeWidth={2} />
                  <circle cx={top[0]} cy={top[1]} r={6} fill="#0f2743" stroke="#00e5ff" strokeWidth={1.5} />
                  <text x={top[0]} y={top[1] + 3.5} fontSize={8} textAnchor="middle">📷</text>
                  <text x={top[0]} y={top[1] - 10} fill="#8aa4c0" fontSize={9} textAnchor="middle">{c.label}</text>
                </g>
              )
            })}

            {/* 防撞车 */}
            {VEHICLES.map((v, i) => {
              const f = buildingFaces(v)
              return (
                <g key={`v${i}`}>
                  <polygon points={f.left} fill="#b45309" stroke="#0a1a2f" strokeWidth={0.6} />
                  <polygon points={f.right} fill="#7c3810" stroke="#0a1a2f" strokeWidth={0.6} />
                  <polygon points={f.top} fill="#f59e0b" stroke="#0a1a2f" strokeWidth={0.6} />
                  <text x={f.labelPos[0]} y={f.labelPos[1] - 4} fill="#f59e0b" fontSize={10} textAnchor="middle">
                    🚧 {v.label}
                  </text>
                </g>
              )
            })}

            {/* 人员 */}
            {PEOPLE.map((p, i) => {
              const g = proj(p.x, p.y, 0)
              const head = proj(p.x, p.y, 0.9)
              const color = p.alert ? '#ef4444' : '#22c55e'
              return (
                <g key={`p${i}`}>
                  <ellipse cx={g[0]} cy={g[1]} rx={9} ry={4} fill="#000" opacity={0.35} />
                  {p.alert && (
                    <circle cx={g[0]} cy={g[1]} r={12} fill="none" stroke="#ef4444" strokeWidth={2} className="blink-dot" />
                  )}
                  <line x1={g[0]} y1={g[1]} x2={head[0]} y2={head[1]} stroke={color} strokeWidth={2.2} />
                  <circle cx={head[0]} cy={head[1] - 6} r={5} fill={color} />
                  <text x={g[0]} y={g[1] + 16} fill="#8aa4c0" fontSize={9} textAnchor="middle">{p.name}</text>
                </g>
              )
            })}

            {/* AI 事件弹窗示意 */}
            {alertPerson && (
              <g>
                <rect
                  x={popupAnchor[0] - 58} y={popupAnchor[1] - 62} width={116} height={42} rx={6}
                  fill="rgba(10,26,47,.94)" stroke="#ef4444" strokeWidth={1.4}
                />
                <polygon
                  points={pts([[popupAnchor[0] - 6, popupAnchor[1] - 20], [popupAnchor[0] + 6, popupAnchor[1] - 20], [popupAnchor[0], popupAnchor[1] - 10]])}
                  fill="rgba(10,26,47,.94)" stroke="#ef4444" strokeWidth={1.4}
                />
                <text x={popupAnchor[0]} y={popupAnchor[1] - 45} fill="#ef4444" fontSize={11} fontWeight="700" textAnchor="middle">
                  ⚠ AI 事件预警
                </text>
                <text x={popupAnchor[0]} y={popupAnchor[1] - 30} fill="#e6f2ff" fontSize={10} textAnchor="middle">
                  {alertPerson.name} · {alertPerson.event}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* 图例 */}
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12, fontSize: 12, color: 'var(--text-2)' }}>
          {LEGEND.map((l) => (
            <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: l.color, display: 'inline-block' }} />
              {l.label}
            </span>
          ))}
        </div>
      </Panel>

      <Panel title="数字孪生能力说明" extra="二期规划">
        <div style={{ fontSize: 13, lineHeight: 1.9, color: 'var(--text-2)' }}>
          <p>
            数字孪生模块计划在二期基于真实三维建模（BIM/点云）与实时感知数据融合，
            实现施工现场人员、车辆、设备、围栏区域的三维可视化联动，并支持 AI 事件在孪生场景中的实时弹窗提示与轨迹回放。
          </p>
          <p>当前页面为能力示意原型，场景、坐标与事件均为静态示例数据，用于呈现产品最终形态与交互思路。</p>
        </div>
      </Panel>
    </div>
  )
}

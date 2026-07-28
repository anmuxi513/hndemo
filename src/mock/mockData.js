// 集中 mock 数据模块 —— 全部页面共用的数据源
// 说明：为保证构建可复现，禁止使用 Math.random() / new Date()，
// 一律使用基于索引的确定性伪随机（sine 散列）与静态时间字符串。

import shot550 from '../images/20260728-140550.jpg'
import shot558 from '../images/20260728-140558.jpg'
import shot601 from '../images/20260728-140601.jpg'
import shot604 from '../images/20260728-140604.jpg'
import shot607 from '../images/20260728-140607.jpg'
import shot610 from '../images/20260728-140610.jpg'
import shot613 from '../images/20260728-140613.jpg'
import shotYanhuo from '../images/img_v3_02141_bbca0ca4-04a2-4a27-b441-bb62dac8bb6g.jpg'

// 确定性伪随机 [0,1)
const rnd = (seed) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}
const rndInt = (seed, a, b) => a + Math.floor(rnd(seed) * (b - a + 1))
// 经纬度抖动，围绕上海 lng≈121.5 lat≈31.2
const jitter = (seed, salt) => (rnd(seed * 3 + salt * 7 + 1) - 0.5) * 0.3

// AI 事件真实抓拍（type 与图中识别标签一致，循环复用为假数据）
const EVENT_SHOTS = [
  { img: shot550, type: '未穿反光衣', time: '14:05:50' },
  { img: shot558, type: '未穿反光衣', time: '14:05:58' },
  { img: shot601, type: '未穿反光衣', time: '14:06:01' },
  { img: shot604, type: '未佩戴安全帽', time: '14:06:04' },
  { img: shot607, type: '未佩戴安全帽', time: '14:06:07' },
  { img: shot610, type: '未佩戴安全帽', time: '14:06:10' },
  { img: shot613, type: '未佩戴安全帽', time: '14:06:13' },
  { img: shotYanhuo, type: '冒烟起火', time: '14:06:20', location: '水库大桥养护段' },
]

const pad2 = (n) => String(n).padStart(2, '0')
const timeStr = (h, m, s) => `${pad2(h)}:${pad2(m)}:${pad2(s)}`

// ---------- overview ----------
export const overview = {
  totalAlerts: 61,
  pending: 2,
  onlineCameras: 2,
  onlineDevices: 865,
  offline: 0,
  aiCount: 26783,
  safetyLevel: '低风险',
  dodPct: -78.21,
}

// ---------- 基础字典 ----------
export const eventTypes = [
  '未穿反光衣', '未佩戴安全帽', '冒烟起火',
]
const LEVELS = ['高', '中', '低']
const EVENT_STATUS = ['未处理', '处理中', '已完成', '已关闭']
const DEVICE_TYPES = ['枪机', '球机', '雷达', '气象站', '广播', '边缘一体机']
const VEHICLE_TYPES = ['养护车', '洒水车', '巡查车', '应急抢险车', '运输车', '扫路车']
const PERSON_NAMES = [
  '王建国', '李明', '张伟', '刘洋', '陈晨', '赵磊', '孙丽', '周涛',
  '吴刚', '郑重', '冯芳', '蒋勇', '沈斌', '韩雪', '杨帆',
]
const TEAMS = ['养护一队', '养护二队', '应急队', '安全监督队', '机电队']
const ROLES = ['班组长', '安全员', '养护工', '监理', '技术员']
const CERTS = ['安全员证A', '特种作业证', '养护工程师证', '监理工程师证']
const ALARM_KINDS = ['AI报警', '设备报警', '断电', '离线', '存储异常', '温度过高']
const FENCE_SHAPES = ['矩形', '圆形', '多边形']
const FENCE_CATS = ['危险区域', '安全区域', '施工区域']
const MODEL_NAMES = [
  '安全帽识别', '反光衣识别', '越界检测', '跌倒检测', '烟火检测', '聚集检测', '车辆超速检测', '逆行检测',
]
const MODEL_STATUS = ['运行中', '训练中', '已停用']

// ---------- projects ----------
const PROJECTS_META = [
  { name: '沪深高速养护', owner: '王建国', start: '2026-01-12', risk: '中', status: '进行中', lanes: '双向8车道' },
  { name: 'G60大修', owner: '李明', start: '2026-02-03', risk: '高', status: '进行中', lanes: '双向6车道' },
  { name: '绕城中修', owner: '张伟', start: '2025-11-20', risk: '低', status: '已完成', lanes: '双向4车道' },
  { name: '沿江通道维护', owner: '刘洋', start: '2026-03-15', risk: '中', status: '进行中', lanes: '双向6车道' },
  { name: '外环达标提升', owner: '陈晨', start: '2026-04-01', risk: '高', status: '待开始', lanes: '双向8车道' },
  { name: '嘉闵高架大修', owner: '赵磊', start: '2025-12-08', risk: '中', status: '进行中', lanes: '双向4车道' },
  { name: '延安路高架维护', owner: '孙丽', start: '2026-05-06', risk: '低', status: '待开始', lanes: '双向6车道' },
]
export const projects = PROJECTS_META.map((p, i) => ({ id: 'P' + (100 + i), ...p }))

// ---------- devices ----------
export const devices = Array.from({ length: 16 }, (_, i) => {
  const proj = projects[i % projects.length]
  const type = DEVICE_TYPES[i % DEVICE_TYPES.length]
  return {
    id: 'D' + (2000 + i),
    name: type + '-' + pad2(i + 1),
    type,
    status: i % 9 === 0 ? 'offline' : 'online',
    project: proj.name,
    location: '上海市浦东新区源深路 K' + (10 + i * 2),
    lastActive: timeStr(14 + (i % 3), 10 + ((i * 7) % 50), (i * 13) % 60),
    lng: +(121.5 + jitter(i, 0)).toFixed(4),
    lat: +(31.2 + jitter(i, 1)).toFixed(4),
  }
})

// ---------- events ----------
export const events = Array.from({ length: 26 }, (_, i) => {
  const shot = EVENT_SHOTS[i % EVENT_SHOTS.length]
  const cycle = Math.floor(i / EVENT_SHOTS.length)
  const [h, m, s] = shot.time.split(':').map(Number)
  const proj = projects[i % projects.length]
  const dev = devices[i % devices.length]
  return {
    id: 'E' + (1000 + i),
    time: timeStr((h - cycle + 24) % 24, m, s),
    type: shot.type,
    project: proj.name,
    device: dev.name,
    location: shot.location || ('上海市浦东新区源深路 K' + (10 + i)),
    level: LEVELS[i % 3],
    status: EVENT_STATUS[i % 4],
    img: shot.img,
    aiConfidence: 90 + (i % 10),
  }
})

// ---------- vehicles ----------
export const vehicles = Array.from({ length: 10 }, (_, i) => {
  const proj = projects[i % projects.length]
  return {
    id: 'V' + (3000 + i),
    plate: '沪A' + String(10000 + ((i * 937) % 90000)).padStart(5, '0'),
    type: VEHICLE_TYPES[i % VEHICLE_TYPES.length],
    driver: PERSON_NAMES[i % PERSON_NAMES.length],
    speed: 20 + ((i * 7) % 60),
    dir: (i * 37) % 360,
    project: proj.name,
    antiCrash: i % 3 !== 0,
    arrowLight: i % 2 === 0,
    flashLight: i % 4 !== 0,
    lng: +(121.5 + jitter(i, 2)).toFixed(4),
    lat: +(31.2 + jitter(i, 3)).toFixed(4),
  }
})

// ---------- staff ----------
export const staff = Array.from({ length: 12 }, (_, i) => ({
  id: 'S' + (4000 + i),
  name: PERSON_NAMES[i % PERSON_NAMES.length],
  team: TEAMS[i % TEAMS.length],
  role: ROLES[i % ROLES.length],
  cert: CERTS[i % CERTS.length],
  trained: i % 5 !== 0,
  attendance: 90 + ((i * 3) % 10),
  violations: i % 4,
  aiEvents: i % 6,
}))

// ---------- alarms ----------
const NOTIFY_POOL = ['王建国', '李明', '张伟', '刘洋', '陈晨']
export const alarms = Array.from({ length: 14 }, (_, i) => ({
  id: 'A' + (5000 + i),
  time: timeStr(13 + (i % 4), (5 + i * 9) % 60, (i * 17) % 60),
  kind: ALARM_KINDS[i % ALARM_KINDS.length],
  target: devices[i % devices.length].name,
  level: LEVELS[i % 3],
  notified: [NOTIFY_POOL[i % NOTIFY_POOL.length], NOTIFY_POOL[(i + 1) % NOTIFY_POOL.length]],
}))

// ---------- fences ----------
export const fences = Array.from({ length: 8 }, (_, i) => ({
  id: 'F' + (6000 + i),
  name: FENCE_CATS[i % 3] + '-' + (i + 1),
  shape: FENCE_SHAPES[i % 3],
  category: FENCE_CATS[i % 3],
  alarmCount: i % 3 === 0 ? 0 : (i * 3) % 20,
}))

// ---------- models ----------
export const models = Array.from({ length: 8 }, (_, i) => ({
  id: 'M' + (7000 + i),
  name: MODEL_NAMES[i % MODEL_NAMES.length],
  version: 'v' + (1 + (i % 3)) + '.' + (i % 5),
  accuracy: +(90 + ((i * 1.3) % 9)).toFixed(2),
  status: MODEL_STATUS[i % 3],
  trainProgress: MODEL_STATUS[i % 3] === '训练中' ? 40 + ((i * 7) % 55) : 100,
}))

// ---------- trend24h / typeDist / cameraTop ----------
export const trend24h = Array.from({ length: 24 }, (_, i) =>
  2 + Math.round((Math.sin(i / 3) + 1) * 5) + (i % 7)
)

export const typeDist = eventTypes.map((t) => ({
  name: t,
  value: events.filter((e) => e.type === t).length,
}))

export const cameraTop = devices
  .map((d, i) => ({ name: d.name, value: 5 + ((i * 13) % 80) }))
  .sort((a, b) => b.value - a.value)
  .slice(0, 10)

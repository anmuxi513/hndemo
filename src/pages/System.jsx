import { useState } from 'react'
import { Tabs, DataTable, Badge, Panel } from '../components/ui'
import { staff, eventTypes, alarms } from '../mock/mockData'

const TABS = [
  { key: 'org', label: '组织架构' },
  { key: 'role', label: '角色权限' },
  { key: 'menu', label: '菜单管理' },
  { key: 'dict', label: '字典' },
  { key: 'param', label: '参数' },
  { key: 'msg', label: '消息中心' },
]

const LEVEL_MAP = { 高: 'danger', 中: 'warn', 低: 'ok' }

// ---------- 组织架构：由 staff 的 team 字段聚合成三层树 ----------
const teamNames = [...new Set(staff.map((s) => s.team))]
const orgTree = {
  name: 'AI 养护卫士运营中心',
  count: staff.length,
  children: teamNames.map((t) => {
    const members = staff.filter((s) => s.team === t)
    return {
      name: t,
      count: members.length,
      children: members.map((s) => ({ name: `${s.name} · ${s.role}`, leaf: true })),
    }
  }),
}

function OrgNode({ node, depth = 0 }) {
  return (
    <div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px',
        paddingLeft: depth * 22 + 4, borderBottom: '1px solid var(--border)', fontSize: 13,
      }}>
        <span style={{ color: 'var(--text-2)' }}>{node.leaf ? '·' : depth === 0 ? '▣' : '▸'}</span>
        <span style={{ color: node.leaf ? 'var(--text-2)' : 'var(--text)' }}>{node.name}</span>
        {node.count != null && <span className="num" style={{ color: 'var(--text-2)', fontSize: 12 }}>（{node.count}人）</span>}
      </div>
      {node.children && node.children.map((c) => <OrgNode key={c.name} node={c} depth={depth + 1} />)}
    </div>
  )
}

// ---------- 角色权限：系统级 RBAC 角色（静态只读示例） ----------
const ROLE_PERMS = [
  { id: 'R01', name: '超级管理员', desc: '系统最高权限，可管理所有模块', users: 2, perms: ['数据查看', '事件处置', '设备管理', '模型管理', '系统配置', '用户管理'] },
  { id: 'R02', name: '区域管理员', desc: '负责所辖区域的项目与设备管理', users: 5, perms: ['数据查看', '事件处置', '设备管理'] },
  { id: 'R03', name: '安全监督员', desc: '负责安全事件处置与现场巡检', users: 12, perms: ['数据查看', '事件处置'] },
  { id: 'R04', name: '设备运维员', desc: '负责设备巡检、升级与维护', users: 8, perms: ['数据查看', '设备管理'] },
  { id: 'R05', name: '访客', desc: '仅可查看公开数据看板', users: 20, perms: ['数据查看'] },
]
const roleCols = [
  { key: 'id', title: '角色编号' },
  { key: 'name', title: '角色名称' },
  { key: 'desc', title: '说明' },
  { key: 'users', title: '用户数', render: (r) => <span className="num">{r.users}</span> },
  {
    key: 'perms', title: '权限范围',
    render: (r) => (
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {r.perms.map((p) => <Badge key={p} level="info">{p}</Badge>)}
      </div>
    ),
  },
]

// ---------- 菜单管理：与本系统模块一一对应的静态菜单表 ----------
const MENUS = [
  { id: 'MN01', name: '驾驶舱', path: '/dashboard', icon: '📊', sort: 1, status: '启用' },
  { id: 'MN02', name: '事件工作台', path: '/events', icon: '⚠', sort: 2, status: '启用' },
  { id: 'MN03', name: '设备管理', path: '/devices', icon: '🖥', sort: 3, status: '启用' },
  { id: 'MN04', name: '车辆管理', path: '/vehicles', icon: '🚗', sort: 4, status: '启用' },
  { id: 'MN05', name: '人员管理', path: '/staff', icon: '👷', sort: 5, status: '启用' },
  { id: 'MN06', name: '项目管理', path: '/projects', icon: '🏗', sort: 6, status: '启用' },
  { id: 'MN07', name: 'AI模型中心', path: '/models', icon: '🧠', sort: 7, status: '启用' },
  { id: 'MN08', name: '地图中心', path: '/map', icon: '🗺', sort: 8, status: '启用' },
  { id: 'MN09', name: '运维中心', path: '/maintenance', icon: '🔧', sort: 9, status: '启用' },
  { id: 'MN10', name: '系统管理', path: '/system', icon: '⚙', sort: 10, status: '启用' },
]
const menuCols = [
  { key: 'id', title: '菜单编号' },
  { key: 'icon', title: '图标' },
  { key: 'name', title: '菜单名称' },
  { key: 'path', title: '路由路径', render: (r) => <span className="num" style={{ color: 'var(--text-2)' }}>{r.path}</span> },
  { key: 'sort', title: '排序', render: (r) => <span className="num">{r.sort}</span> },
  { key: 'status', title: '状态', render: (r) => <Badge level="ok">{r.status}</Badge> },
]

// ---------- 字典：复用 mockData 已有的枚举字段 ----------
const DICTS = [
  { code: 'event_type', name: '事件类型', values: eventTypes.join(' / ') },
  { code: 'device_status', name: '设备状态', values: '在线 / 离线' },
  { code: 'alarm_level', name: '预警等级', values: '高 / 中 / 低' },
  { code: 'model_status', name: '模型状态', values: '运行中 / 训练中 / 已停用' },
  { code: 'fence_shape', name: '围栏形状', values: '矩形 / 圆形 / 多边形' },
]
const dictCols = [
  { key: 'code', title: '字典编码', render: (r) => <span className="num" style={{ color: 'var(--text-2)' }}>{r.code}</span> },
  { key: 'name', title: '字典名称' },
  { key: 'values', title: '字典值' },
]

// ---------- 参数：静态只读系统参数 ----------
const PARAMS = [
  { key: 'data_retain_days', name: '数据保留天数', value: '90', desc: '事件与日志数据的默认保留周期' },
  { key: 'ai_confidence_threshold', name: 'AI 置信度阈值', value: '85%', desc: '低于该置信度的识别结果不触发告警' },
  { key: 'auto_dispatch', name: '报警自动派单', value: '开启', desc: '高等级事件自动派单至值班人员' },
  { key: 'map_default_center', name: '地图默认中心', value: '121.50, 31.20', desc: 'GIS 地图初始视图中心坐标' },
  { key: 'offline_alert_minutes', name: '离线告警阈值', value: '15 分钟', desc: '设备离线超过该时长触发告警' },
]
const paramCols = [
  { key: 'key', title: '参数键', render: (r) => <span className="num" style={{ color: 'var(--text-2)' }}>{r.key}</span> },
  { key: 'name', title: '参数名' },
  { key: 'value', title: '参数值', render: (r) => <span className="num" style={{ color: 'var(--primary)' }}>{r.value}</span> },
  { key: 'desc', title: '说明' },
]

// ---------- 消息中心：复用 alarms 数据作为系统消息列表 ----------
const msgCols = [
  { key: 'id', title: '消息编号' },
  { key: 'time', title: '时间', render: (r) => <span className="num">{r.time}</span> },
  { key: 'kind', title: '类型' },
  { key: 'target', title: '对象' },
  { key: 'level', title: '级别', render: (r) => <Badge level={LEVEL_MAP[r.level] || 'info'}>{r.level}</Badge> },
  { key: 'notified', title: '已通知人', render: (r) => r.notified.join('、') },
  { key: 'status', title: '状态', render: () => <Badge level="ok">已读</Badge> },
]

export default function System() {
  const [tab, setTab] = useState('org')

  return (
    <div style={{
      height: '100%', width: '100%', overflow: 'auto', padding: '12px 18px',
      display: 'flex', flexDirection: 'column', gap: 12,
      background: 'radial-gradient(circle at 50% 0%, #0f2743 0%, #0a1a2f 60%)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1, color: 'var(--text)' }}>系统管理</span>
        <span style={{ fontSize: 12, color: 'var(--text-2)' }}>SYSTEM CENTER · 组织、权限与基础配置</span>
      </div>

      <Tabs items={TABS} active={tab} onChange={setTab} />

      {tab === 'org' && (
        <Panel title="组织架构" extra={`共 ${staff.length} 人 · ${teamNames.length} 个班组`}>
          <OrgNode node={orgTree} />
        </Panel>
      )}

      {tab === 'role' && (
        <Panel title="角色权限" extra={`共 ${ROLE_PERMS.length} 个角色`}>
          <DataTable columns={roleCols} rows={ROLE_PERMS} />
        </Panel>
      )}

      {tab === 'menu' && (
        <Panel title="菜单管理" extra={`共 ${MENUS.length} 项`}>
          <DataTable columns={menuCols} rows={MENUS} />
        </Panel>
      )}

      {tab === 'dict' && (
        <Panel title="字典" extra={`共 ${DICTS.length} 类`}>
          <DataTable columns={dictCols} rows={DICTS.map((d) => ({ id: d.code, ...d }))} />
        </Panel>
      )}

      {tab === 'param' && (
        <Panel title="参数" extra={`共 ${PARAMS.length} 项`}>
          <DataTable columns={paramCols} rows={PARAMS.map((p) => ({ id: p.key, ...p }))} />
        </Panel>
      )}

      {tab === 'msg' && (
        <Panel title="消息中心" extra={`共 ${alarms.length} 条`}>
          <DataTable columns={msgCols} rows={alarms} />
        </Panel>
      )}
    </div>
  )
}

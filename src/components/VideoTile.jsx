// 纯 CSS 伪监控画面：无真实视频/摄像头流，仅用渐变+HUD 叠层模拟“现场直播”观感。
export default function VideoTile({ name = 'Camera 01', label = '施工现场实时画面', ts = '14:22:0' }) {
  return (
    <div
      style={{
        position: 'relative',
        height: '100%',
        minHeight: 90,
        borderRadius: 6,
        overflow: 'hidden',
        background:
          'linear-gradient(135deg,#132a20 0%,#0f2038 55%,#0a1a2f 100%)',
        border: '1px solid var(--border)',
      }}
    >
      {/* 扫描线纹理 */}
      <div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0px, rgba(255,255,255,.035) 1px, transparent 1px, transparent 3px)',
          pointerEvents: 'none',
        }}
      />
      {/* 四角 HUD 取景框 */}
      {[
        { top: 4, left: 4, borderWidth: '2px 0 0 2px' },
        { top: 4, right: 4, borderWidth: '2px 2px 0 0' },
        { bottom: 4, left: 4, borderWidth: '0 0 2px 2px' },
        { bottom: 4, right: 4, borderWidth: '0 2px 2px 0' },
      ].map((s, i) => (
        <div key={i} style={{
          position: 'absolute', width: 12, height: 12,
          borderStyle: 'solid', borderColor: 'rgba(0,229,255,.55)',
          ...s,
        }} />
      ))}
      <div style={{ position: 'absolute', top: 6, left: 8, fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }} className="num">
        <span className="blink-dot" style={{ color: 'var(--danger)' }}>●</span>
        <span style={{ color: 'var(--danger)' }}>REC</span>
      </div>
      <div style={{ position: 'absolute', top: 6, right: 8, fontSize: 11, color: 'var(--text-2)' }} className="num">{ts}</div>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-2)', fontSize: 12, textAlign: 'center', padding: '0 8px',
      }}>
        {label}
      </div>
      <div style={{
        position: 'absolute', bottom: 6, left: 8, right: 8, fontSize: 12, color: 'var(--text)',
        display: 'flex', justifyContent: 'space-between',
      }} className="num">
        <span>{name}</span>
        <span style={{ color: 'var(--ok)' }}>LIVE</span>
      </div>
    </div>
  )
}

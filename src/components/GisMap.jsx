import { useEffect, useRef, useCallback } from 'react'
import AMapLoader from '@amap/amap-jsapi-loader'

const AMAP_KEY = 'c101163cec6d255684964bf060f08b87'
const AMAP_STYLE = 'amap://styles/61fc6460c639c3efdf7c5926c8c21be8'
const FALLBACK_BG = '#0a1a2f'

const C = { online: '#00e5ff', offline: '#ef4444' }

function centerOf(points) {
  if (!points.length) return [121.55, 31.2]
  const s = points.reduce((a, p) => [a[0] + p.lng, a[1] + p.lat], [0, 0])
  return [s[0] / points.length, s[1] / points.length]
}

export default function GisMap({ points = [], height = 360 }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const AMapRef = useRef(null)
  const markersRef = useRef([])
  const infoWindowRef = useRef(null)
  const animFrameRef = useRef(null)
  const fitDoneRef = useRef(false)
  const pointsRef = useRef(points)
  pointsRef.current = points

  const h = typeof height === 'number' ? `${height}px` : height || '360px'

  // ---------- 初始化地图（仅一次） ----------
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let cancelled = false

    AMapLoader.load({
      key: AMAP_KEY,
      version: '2.0',
      plugins: ['AMap.InfoWindow'],
    })
      .then((AMap) => {
        if (cancelled) return
        AMapRef.current = AMap

        const map = new AMap.Map(el, {
          center: centerOf(pointsRef.current),
          zoom: 12,
          zooms: [2, 19],
          viewMode: '2D',
          mapStyle: AMAP_STYLE,
          showLabel: true,
          rotateEnable: false,
          defaultCursor: 'pointer',
          resizeEnable: true,
          zoomEnable: true,
          dragEnable: true,
          scrollWheel: true,
          doubleClickZoom: true,
          keyboardEnable: false,
          isHotspot: false,
        })
        mapRef.current = map

        // 创建信息窗
        const infoWindow = new AMap.InfoWindow({
          offset: new AMap.Pixel(0, -35),
          closeWhenClickMap: true,
        })
        infoWindowRef.current = infoWindow

        // 点击空白处关闭信息窗
        map.on('click', () => {
          infoWindow.close()
        })

        // 地图就绪后同步标记（父组件 points 引用稳定时不会再触发下方 effect）
        syncMarkersRef.current?.()
      })
      .catch((err) => {
        console.warn('[GisMap] 高德地图加载失败', err)
      })

    return () => {
      cancelled = true
      if (mapRef.current) {
        mapRef.current.destroy()
        mapRef.current = null
      }
      fitDoneRef.current = false
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [])

  // ---------- 创建 / 更新标记 ----------
  const syncMarkers = useCallback(() => {
    const map = mapRef.current
    const AMap = AMapRef.current
    const pts = pointsRef.current
    if (!map || !AMap) return

    // 清除旧标记
    markersRef.current.forEach((m) => {
      if (m && m.setMap) m.setMap(null)
    })
    markersRef.current = []

    // 添加新标记
    pts.forEach((p, i) => {
      const color = p.status === 'offline' ? C.offline : C.online
      const content = `
        <div class="gis-marker" style="
          position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;
        ">
          <span class="gis-pulse" style="
            position:absolute;width:28px;height:28px;border-radius:50%;
            background:${color}33;animation:gis-pulse 1.6s ease-out infinite;
            animation-delay:${i * 0.12}s;
          "></span>
          <span style="
            position:relative;display:block;width:10px;height:10px;border-radius:50%;
            background:${color};border:2px solid #fff;box-shadow:0 0 8px ${color};
          "></span>
        </div>`

      const marker = new AMap.Marker({
        position: [p.lng, p.lat],
        content,
        anchor: 'center',
        offset: new AMap.Pixel(0, 0),
        cursor: 'pointer',
      })

      // 点击标记
      marker.on('click', () => {
        const infoWin = infoWindowRef.current
        if (!infoWin) return
        infoWin.setContent(`
          <div style="
            padding:10px 16px;color:#e6f2ff;font-size:13px;white-space:nowrap;min-width:160px;
          ">
            <div style="font-weight:700;margin-bottom:4px;color:${color}">
              ● ${p.name}
            </div>
            <div style="display:flex;gap:12px;font-size:12px;color:#8aa4c0">
              <span>${p.status === 'offline' ? '离线' : '在线'}</span>
              <span>${Number(p.lng).toFixed(3)}, ${Number(p.lat).toFixed(3)}</span>
            </div>
          </div>`)
        infoWin.open(map, [p.lng, p.lat])
        // eslint-disable-next-line no-console
        console.log('[GisMap] click point:', p)
      })

      marker.setMap(map)
      markersRef.current.push(marker)
    })

    // 仅首次适配视图，避免后续同步把用户拖动/缩放拉回
    if (pts.length && !fitDoneRef.current) {
      map.setFitView(null, false, [60, 60, 60, 60])
      fitDoneRef.current = true
    }
  }, [])

  const syncMarkersRef = useRef(syncMarkers)
  syncMarkersRef.current = syncMarkers

  useEffect(() => {
    syncMarkers()
  }, [points, syncMarkers])

  // ---------- 容器尺寸变化 ----------
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const t = setTimeout(() => {
      // AMap v2 自动 resize，但尺寸变化后手动触发一下更稳定
      if (typeof map.resize === 'function') map.resize()
    }, 200)
    return () => clearTimeout(t)
  }, [height])

  // ---------- 注入 CSS 动画 + 信息窗样式覆盖 ----------
  useEffect(() => {
    if (document.getElementById('gis-marker-style')) return
    const style = document.createElement('style')
    style.id = 'gis-marker-style'
    style.textContent = `
      @keyframes gis-pulse {
        0%   { transform:scale(0.4); opacity:1; }
        100% { transform:scale(2.2); opacity:0; }
      }
      /* 高德信息窗：统一暗色背景 */
      .amap-info-content {
        background: #0f2743 !important;
        box-shadow: 0 0 16px rgba(0,0,0,.5) !important;
        border: 1px solid #1c3a5e !important;
        border-radius: 6px !important;
      }
      .amap-info-sharp {
        border-top-color: #0f2743 !important;
      }
      .amap-info-contentContainer {
        background: transparent !important;
      }
      .amap-info-outer {
        box-shadow: none !important;
        border: none !important;
      }
    `
    document.head.appendChild(style)
    return () => {}
  }, [])

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: h,
        minHeight: 200,
        borderRadius: 8,
        overflow: 'hidden',
        border: '1px solid var(--border)',
        background: FALLBACK_BG,
      }}
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  )
}

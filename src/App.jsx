// 3단계: 자음을 누르면 맞는 바구니로 날아가고, 아래 깔린 자음이 드러남
// 색 모드: 같게(모양으로만 구별) / 다르게(자음마다 다른 색)
import { useLayoutEffect, useRef, useState } from 'react'
import { LEVELS, COLORS } from './levels.js'
import { makeTiles } from './scatter.js'
import { isCovered } from './cover.js'

const BASKET_SIZE = 5 // 바구니 하나에 담는 개수
const FLY_MS = 550 // 날아가는 시간(밀리초)

function Basket({ letter, color, items, basketRef }) {
  return (
    <div className="basket">
      <div className="basket-letter" style={color ? { color: color.text } : undefined}>
        {letter}
      </div>
      <div className="basket-body" ref={basketRef}>
        {/* 담긴 자음을 작게 쌓아 보여 줌 */}
        <div className="basket-items">
          {items.map((t) => (
            <div
              key={t.id}
              className="mini-tile"
              style={color ? { color: color.text, background: color.bg, borderColor: color.text } : undefined}
            >
              {t.letter}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// 바닥 크기 재기
function useSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    const observer = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

export default function App() {
  const level = 1
  const baskets = ['ㄱ', 'ㄴ']
  const [tiles, setTiles] = useState(() => makeTiles(LEVELS[level]))
  const [flying, setFlying] = useState({}) // 날아가는 중인 조각: id -> 목표 위치
  const [inBasket, setInBasket] = useState({ ㄱ: [], ㄴ: [] })
  const [colorMode, setColorMode] = useState(false)

  const floorRef = useRef(null)
  const basketRefs = { ㄱ: useRef(null), ㄴ: useRef(null) }
  const { w, h } = useSize(floorRef)

  const colorOf = (letter) => (colorMode ? COLORS[LEVELS[level].indexOf(letter)] : null)

  // 조각 크기와 실제 위치(픽셀)
  const tileSize = Math.max(56, Math.min(w / 9, h / 4.2))
  const pad = tileSize * 0.15
  const placed = tiles.map((t) => ({
    ...t,
    left: pad + t.x * (w - tileSize - pad * 2),
    top: pad + t.y * (h - tileSize - pad * 2),
  }))

  function handleTap(tile) {
    if (flying[tile.id]) return
    // 위에 다른 조각이 반 넘게 덮고 있으면 누를 수 없음
    if (isCovered(tile, placed.filter((t) => !flying[t.id]), tileSize)) return
    // 지금 바구니에 없는 자음이면 아직은 아무 일도 없음 (5단계에서 띵 소리와 흔들기)
    if (!baskets.includes(tile.letter)) return
    // 바구니가 꽉 찼으면 담지 않음 (4단계에서 새 바구니로 바뀜)
    if (inBasket[tile.letter].length >= BASKET_SIZE) return

    // 바구니 위치를 바닥 기준 좌표로 계산
    const floorBox = floorRef.current.getBoundingClientRect()
    const basketBox = basketRefs[tile.letter].current.getBoundingClientRect()
    const target = {
      left: basketBox.left - floorBox.left + basketBox.width / 2 - tileSize / 2,
      top: basketBox.top - floorBox.top + basketBox.height / 2 - tileSize / 2,
    }
    setFlying((f) => ({ ...f, [tile.id]: target }))

    // 다 날아가면 바닥에서 빼고 바구니에 넣기
    setTimeout(() => {
      setTiles((list) => list.filter((t) => t.id !== tile.id))
      setInBasket((b) => ({ ...b, [tile.letter]: [...b[tile.letter], tile] }))
      setFlying((f) => {
        const next = { ...f }
        delete next[tile.id]
        return next
      })
    }, FLY_MS)
  }

  return (
    <div className="game">
      <button className="color-toggle" onClick={() => setColorMode(!colorMode)}>
        {colorMode ? '색 다르게' : '색 같게'}
      </button>
      <section className="basket-area">
        {baskets.map((letter) => (
          <Basket
            key={letter}
            letter={letter}
            color={colorOf(letter)}
            items={inBasket[letter]}
            basketRef={basketRefs[letter]}
          />
        ))}
      </section>
      <section className="floor" ref={floorRef}>
        {w > 0 &&
          placed.map((t) => {
            const color = colorOf(t.letter)
            const fly = flying[t.id]
            return (
              <div
                key={t.id}
                className={'tile' + (fly ? ' flying' : '')}
                onPointerDown={() => handleTap(t)}
                style={{
                  width: tileSize,
                  height: tileSize,
                  fontSize: tileSize * 0.62,
                  left: fly ? fly.left : t.left,
                  top: fly ? fly.top : t.top,
                  zIndex: fly ? 999 : t.layer,
                  transform: fly ? 'rotate(0deg) scale(0.5)' : `rotate(${t.rotate}deg)`,
                  transitionDuration: `${FLY_MS}ms`,
                  ...(color && { color: color.text, background: color.bg, borderColor: color.text }),
                }}
              >
                {t.letter}
              </div>
            )
          })}
      </section>
    </div>
  )
}

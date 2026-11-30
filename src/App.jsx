// 2단계: 바구니 2개 + 바닥에 자음 50개를 겹쳐 흩어 놓기 (아직 누를 수 없음)
// 색 모드: 같게(모양으로만 구별) / 다르게(자음마다 다른 색)
import { useLayoutEffect, useRef, useState } from 'react'
import { LEVELS, COLORS } from './levels.js'
import { makeTiles } from './scatter.js'

function Basket({ letter, color }) {
  return (
    <div className="basket">
      <div className="basket-letter" style={color ? { color: color.text } : undefined}>
        {letter}
      </div>
      <div className="basket-body" />
    </div>
  )
}

// 바닥 크기를 재서 조각 크기와 위치를 계산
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

function Floor({ tiles, colorOf }) {
  const ref = useRef(null)
  const { w, h } = useSize(ref)
  // 조각 크기: 바닥이 작으면 작게, 크면 크게 (너무 작아지지 않게 최소 56px)
  const tileSize = Math.max(56, Math.min(w / 9, h / 4.2))
  const pad = tileSize * 0.15

  return (
    <section className="floor" ref={ref}>
      {w > 0 &&
        tiles.map((t) => {
          const color = colorOf(t.letter)
          return (
          <div
            key={t.id}
            className="tile"
            style={{
              width: tileSize,
              height: tileSize,
              fontSize: tileSize * 0.62,
              left: pad + t.x * (w - tileSize - pad * 2),
              top: pad + t.y * (h - tileSize - pad * 2),
              zIndex: t.layer,
              transform: `rotate(${t.rotate}deg)`,
              ...(color && { color: color.text, background: color.bg, borderColor: color.text }),
            }}
          >
            {t.letter}
          </div>
          )
        })}
    </section>
  )
}

export default function App() {
  const level = 1
  const baskets = ['ㄱ', 'ㄴ']
  // 처음 한 번만 흩어 놓기
  const [tiles] = useState(() => makeTiles(LEVELS[level]))
  // 색 모드 (임시로 화면 왼쪽 위 버튼으로 바꿈, 나중에 시작 화면으로 옮김)
  const [colorMode, setColorMode] = useState(false)
  const colorOf = (letter) =>
    colorMode ? COLORS[LEVELS[level].indexOf(letter)] : null

  return (
    <div className="game">
      <button className="color-toggle" onClick={() => setColorMode(!colorMode)}>
        {colorMode ? '색 다르게' : '색 같게'}
      </button>
      <section className="basket-area">
        {baskets.map((letter) => (
          <Basket key={letter} letter={letter} color={colorOf(letter)} />
        ))}
      </section>
      <Floor tiles={tiles} colorOf={colorOf} />
    </div>
  )
}

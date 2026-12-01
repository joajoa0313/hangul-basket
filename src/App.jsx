// 4단계: 바구니가 5개로 차면 새 자음 바구니로 바뀌고, 50개를 다 담으면 끝
// 5단계: 틀리면 띵 소리와 흔들기, 2번 틀리면 정답만 반짝(나머지 흐리게), 5초 가만히 있으면 손 힌트
// 6단계: 누르기 말고 끌어서 바구니에 놓기도 됨
// 7단계: 위쪽 큰 지시문 + 음성 + 다시 듣기 버튼, 담을 때 자음 이름 읽기
// 8단계: 바구니가 차면 꽉 찬 바구니와 별, 다 끝나면 축하 화면(토끼, 색종이, 다시 하기 / 다음 단계)
// 9단계: 시작 화면에서 단계(1~4)와 색 모드를 고르고 시작, 게임 중 '처음으로' 버튼
// 색 모드: 같게(모양으로만 구별) / 다르게(자음마다 다른 색)
// 교사 설정: 톱니바퀴를 누르면 열림. 길이(짧게·보통·길게), 색, 음악, 단계, 넘기기
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LEVELS, COLORS, LENGTHS } from './levels.js'
import { makeTiles } from './scatter.js'
import { isCovered, isClear } from './cover.js'
import { playDing, playCheer } from './sound.js'
import Hand from './Hand.jsx'
import Start from './Start.jsx'
import TeacherPanel from './TeacherPanel.jsx'
import Sheets from './Sheets.jsx'
import { startMusic, stopMusic } from './music.js'
import { speak, instruction, NAMES } from './speech.js'

const IMG = import.meta.env.BASE_URL + 'images/' // 선생님이 만든 그림이 있는 곳
const FLY_MS = 550 // 날아가는 시간(밀리초)
const SWAP_MS = 700 // 바구니가 찬 뒤 새 바구니로 바뀌기까지 기다리는 시간
const IDLE_MS = 5000 // 이만큼 가만히 있으면 손 힌트
const WRONG_LIMIT = 2 // 이만큼 틀리면 정답 반짝
const DRAG_START = 12 // 손가락이 이만큼(픽셀) 움직이면 '끌기'로 봄 (그보다 적으면 '누르기')

// 바구니 순서 만들기: 자음마다 (개수 / 바구니 크기)번씩. 길게면 2번, 짧게·보통은 1번
function makeQueue(letters, length) {
  const { count, basket } = LENGTHS[length]
  const times = Math.ceil(count / basket)
  const queue = []
  for (let i = 0; i < times; i++) queue.push(...letters)
  return queue
}

// 처음 시작 상태
function newGame(level, length) {
  const letters = LEVELS[level]
  const queue = makeQueue(letters, length)
  const first = queue.shift()
  const second = queue.shift()
  return {
    tiles: makeTiles(letters, LENGTHS[length].count),
    slots: [
      { key: 0, letter: first, items: [] },
      { key: 1, letter: second, items: [] },
    ],
    queue,
  }
}

// 다른 바구니와 겹치지 않는 다음 자음 꺼내기 (없으면 빈 자리)
function takeNext(queue, otherLetter) {
  const i = queue.findIndex((l) => l !== otherLetter)
  if (i === -1) return { letter: null, queue }
  const rest = [...queue]
  const [letter] = rest.splice(i, 1)
  return { letter, queue: rest }
}

function Basket({ slot, color, basketRef, size }) {
  const full = slot.items.length >= size
  // 바구니가 차는 순간 짧은 칭찬 소리
  useEffect(() => {
    if (full) playCheer()
  }, [full])
  if (!slot.letter) return <div className="basket empty" />
  return (
    <div className={'basket' + (full ? ' full' : '')}>
      <div className="basket-letter" style={color ? { color: color.text } : undefined}>
        {slot.letter}
      </div>
      <div className="basket-body" ref={basketRef}>
        {/* 바구니 뒷부분 -> 담긴 자음 -> 바구니 앞부분 순서로 겹쳐서, 자음이 바구니 안에 들어간 것처럼 보이게 */}
        {full ? (
          <>
            {/* 꽉 찬 바구니 그림과 반짝이는 별 */}
            <img className="basket-full-img" src={IMG + 'basket-full.webp'} alt="" draggable="false" />
            <img className="pop-star s1" src={IMG + 'star.png'} alt="" draggable="false" />
            <img className="pop-star s2" src={IMG + 'star.png'} alt="" draggable="false" />
            <img className="pop-star s3" src={IMG + 'star.png'} alt="" draggable="false" />
          </>
        ) : (
          <>
        <img className="basket-back" src={IMG + 'basket-back.png'} alt="" draggable="false" />
        <div className="basket-items">
          {slot.items.map((t) => (
            <div
              key={t.id}
              className="mini-tile"
              style={color ? { color: color.text } : undefined}
            >
              {t.letter}
            </div>
          ))}
        </div>
        <img className="basket-front" src={IMG + 'basket-front.png'} alt="" draggable="false" />
          </>
        )}
      </div>
    </div>
  )
}

// 바닥 크기 재기
function useSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

// 선생님이 고른 것을 이 브라우저에만 기억 (학생 정보는 저장하지 않음)
function loadSetting(key, fallback) {
  try {
    const v = localStorage.getItem('hangul-basket-' + key)
    return v === null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}
function saveSetting(key, value) {
  try {
    localStorage.setItem('hangul-basket-' + key, JSON.stringify(value))
  } catch {
    // 저장할 수 없는 환경이면 넘어감
  }
}

// 맨 바깥: 시작 화면 <-> 게임 화면
export default function App() {
  const [screen, setScreen] = useState('start')
  const [level, setLevel] = useState(() => loadSetting('level', 1))
  const [colorMode, setColorMode] = useState(() => loadSetting('color', false))
  const [musicOn, setMusicOn] = useState(() => loadSetting('music', true))

  // 홈 화면부터 음악. 브라우저는 화면을 한 번 누르기 전에는 소리를 막을 수 있어서,
  // 열자마자 틀어 보고, 막히면 화면 어디든 처음 누르는 순간 시작
  useEffect(() => {
    if (!musicOn) return
    startMusic()
    const first = () => startMusic()
    window.addEventListener('pointerdown', first, { once: true })
    return () => window.removeEventListener('pointerdown', first)
  }, [musicOn])
  const [length, setLength] = useState(() => {
    const v = loadSetting('length', 'long')
    return LENGTHS[v] ? v : 'long'
  })

  function start(lv) {
    setLevel(lv)
    saveSetting('level', lv)
    setScreen('game')
  }
  function goHome() {
    setScreen('start')
  }
  function changeMusic(v) {
    setMusicOn(v)
    saveSetting('music', v)
    if (v) startMusic()
    else stopMusic()
  }
  function changeColor(v) {
    setColorMode(v)
    saveSetting('color', v)
  }
  function changeLength(v) {
    setLength(v)
    saveSetting('length', v)
  }
  function changeLevel(v) {
    setLevel(v)
    saveSetting('level', v)
  }

  if (screen === 'start') {
    return (
      <Start
        level={level}
        colorMode={colorMode}
        length={length}
        onColor={changeColor}
        onLength={changeLength}
        musicOn={musicOn}
        onMusic={changeMusic}
        onStart={start}
        onSheets={() => setScreen('sheets')}
      />
    )
  }
  if (screen === 'sheets') {
    return <Sheets startLevel={level} onBack={() => setScreen('start')} />
  }
  return (
    <Game
      startLevel={level}
      colorMode={colorMode}
      length={length}
      onColor={changeColor}
      onLength={changeLength}
      onLevel={changeLevel}
      musicOn={musicOn}
      onMusic={changeMusic}
      onHome={goHome}
    />
  )
}

function Game({ startLevel, colorMode, length, onColor, onLength, onLevel, musicOn, onMusic, onHome }) {
  const [level, setLevel] = useState(startLevel)
  const [game, setGame] = useState(() => newGame(startLevel, length))
  const [panelOpen, setPanelOpen] = useState(false) // 교사 설정 창이 열렸는지
  const BASKET_SIZE = LENGTHS[length].basket // 바구니 하나에 담는 개수
  const [flying, setFlying] = useState({}) // 날아가는 중인 조각: id -> { 목표 위치, 바구니 번호 }
  const [wrong, setWrong] = useState(0) // 연속으로 틀린 횟수
  const [shakeId, setShakeId] = useState(null) // 흔들리는 조각
  const [idle, setIdle] = useState(false) // 5초 동안 가만히 있었는지
  const [lastAction, setLastAction] = useState(() => Date.now())
  const [drag, setDrag] = useState(null) // 끌고 있는 조각: { id, startX, startY, dx, dy, moved }
  const { tiles, slots } = game

  const floorRef = useRef(null)
  const basketRefs = [useRef(null), useRef(null)]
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

  // 바구니가 꽉 차면 잠시 뒤 새 바구니로 바꾸기
  useEffect(() => {
    const fullIndex = slots.findIndex((s) => s.letter && s.items.length >= BASKET_SIZE)
    // 빈 자리가 있고, 이제 넣을 수 있는 자음이 생겼으면 채우기
    const emptyIndex = slots.findIndex((s) => !s.letter)
    if (fullIndex === -1 && emptyIndex === -1) return
    const timer = setTimeout(() => {
      setGame((g) => {
        const i = g.slots.findIndex((s) => (s.letter && s.items.length >= BASKET_SIZE) || !s.letter)
        if (i === -1) return g
        const other = g.slots[1 - i]
        const otherBusy = other.letter && other.items.length < BASKET_SIZE ? other.letter : null
        const { letter, queue } = takeNext(g.queue, otherBusy)
        if (!letter && !g.slots[i].letter) return g // 아직 넣을 게 없음
        const slotsNext = [...g.slots]
        slotsNext[i] = { key: g.slots[i].key + 2, letter, items: [] }
        return { ...g, slots: slotsNext, queue }
      })
    }, fullIndex !== -1 ? SWAP_MS : 50)
    return () => clearTimeout(timer)
  }, [slots])

  // 게임이 막히지 않게: 바구니 자음 중 완전히 드러난 것이 하나도 없으면 하나를 맨 위로 올림
  useEffect(() => {
    if (w === 0) return
    const wanted = slots.filter((s) => s.letter && s.items.length < BASKET_SIZE).map((s) => s.letter)
    if (wanted.length === 0) return
    const free = placed.filter((t) => !flying[t.id])
    const candidates = free.filter((t) => wanted.includes(t.letter))
    if (candidates.length === 0) return
    const anyVisible = candidates.some((t) => isClear(t, free, tileSize))
    if (anyVisible) return
    const pick = candidates.reduce((a, b) => (a.layer > b.layer ? a : b))
    const top = Math.max(...tiles.map((t) => t.layer)) + 1
    setGame((g) => ({
      ...g,
      tiles: g.tiles.map((t) => (t.id === pick.id ? { ...t, layer: top } : t)),
    }))
  })

  // 힌트로 가리킬 조각: 지금 담을 수 있고 가려지지 않은 조각 중 맨 위
  const free = placed.filter((t) => !flying[t.id])
  const wantedLetters = slots.filter((s) => s.letter && s.items.length < BASKET_SIZE).map((s) => s.letter)
  const hintTile =
    free
      .filter((t) => wantedLetters.includes(t.letter) && !isCovered(t, free, tileSize))
      .sort((a, b) => b.layer - a.layer)[0] || null
  const showGlow = wrong >= WRONG_LIMIT && hintTile
  const showHand = idle && hintTile && !showGlow

  // 5초 동안 아무것도 안 누르면 손 힌트
  useEffect(() => {
    setIdle(false)
    const timer = setTimeout(() => setIdle(true), IDLE_MS)
    return () => clearTimeout(timer)
  }, [lastAction])

  // 틀렸을 때: 띵 소리, 흔들기, 틀린 횟수 더하기
  function wrongAnswer(tile) {
    playDing()
    setShakeId(null)
    requestAnimationFrame(() => setShakeId(tile.id))
    setWrong((n) => n + 1)
  }

  // 이 바구니에 아직 자리가 있는지 (날아가는 중인 것까지 셈)
  function hasRoom(slot) {
    const coming = Object.values(flying).filter((f) => f.slotKey === slot.key).length
    return slot.items.length + coming < BASKET_SIZE
  }

  // 조각을 바구니로 보내기. dropSlot 이 있으면 학생이 끌어다 놓은 바구니, 없으면(누르기) 맞는 바구니를 찾아 줌
  function putTile(tile, dropSlot = null) {
    setLastAction(Date.now())
    if (flying[tile.id]) return
    // 위에 다른 조각이 반 넘게 덮고 있으면 움직일 수 없음
    if (isCovered(tile, placed.filter((t) => !flying[t.id]), tileSize)) return

    let slotIndex
    if (dropSlot === null) {
      slotIndex = slots.findIndex((s) => s.letter === tile.letter && hasRoom(s))
      if (slotIndex === -1) {
        if (wantedLetters.includes(tile.letter)) return // 맞는 자음인데 바구니가 막 차는 중이면 그냥 넘어감
        wrongAnswer(tile)
        return
      }
    } else {
      const s = slots[dropSlot]
      if (s.letter !== tile.letter) {
        wrongAnswer(tile) // 다른 바구니에 놓았으면 띵 소리와 함께 제자리로
        return
      }
      if (!hasRoom(s)) return
      slotIndex = dropSlot
    }
    setWrong(0)
    speak(NAMES[tile.letter]) // 담을 때 자음 이름 읽기
    const slotKey = slots[slotIndex].key

    // 바구니 위치를 바닥 기준 좌표로 계산
    const floorBox = floorRef.current.getBoundingClientRect()
    const basketBox = basketRefs[slotIndex].current.getBoundingClientRect()
    const target = {
      left: basketBox.left - floorBox.left + basketBox.width / 2 - tileSize / 2,
      top: basketBox.top - floorBox.top + basketBox.height * 0.25 - tileSize / 2,
      slotKey,
    }
    setFlying((f) => ({ ...f, [tile.id]: target }))

    // 다 날아가면 바닥에서 빼고 바구니에 넣기
    setTimeout(() => {
      setGame((g) => ({
        ...g,
        tiles: g.tiles.filter((t) => t.id !== tile.id),
        slots: g.slots.map((s) => (s.key === slotKey ? { ...s, items: [...s.items, tile] } : s)),
      }))
      setFlying((f) => {
        const next = { ...f }
        delete next[tile.id]
        return next
      })
    }, FLY_MS)
  }

  // ---- 끌어 놓기 ----
  function onDown(e, tile) {
    setLastAction(Date.now())
    if (flying[tile.id] || drag) return
    // 가려진 조각은 끌 수 없음
    if (isCovered(tile, placed.filter((t) => !flying[t.id]), tileSize)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ id: tile.id, startX: e.clientX, startY: e.clientY, dx: 0, dy: 0, moved: false })
  }

  function onMove(e) {
    if (!drag) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    const moved = drag.moved || Math.hypot(dx, dy) > DRAG_START
    setDrag({ ...drag, dx, dy, moved })
  }

  function onUp(e, tile) {
    if (!drag || drag.id !== tile.id) return
    const wasMoved = drag.moved
    setDrag(null)
    if (!wasMoved) {
      putTile(tile) // 거의 안 움직였으면 "누르기"
      return
    }
    // 손을 뗀 곳이 어느 바구니 위인지 찾기 (바구니 둘레를 조금 넓게 봐 줌)
    const dropSlot = basketRefs.findIndex((ref, i) => {
      if (!ref.current || !slots[i].letter) return false
      const r = ref.current.getBoundingClientRect()
      const m = r.width * 0.15
      return (
        e.clientX >= r.left - m && e.clientX <= r.right + m &&
        e.clientY >= r.top - r.height * 0.5 && e.clientY <= r.bottom + m
      )
    })
    if (dropSlot === -1) return // 바구니 밖에 놓으면 그냥 제자리로 (틀린 것 아님)
    putTile(tile, dropSlot)
  }

  // 새 판 시작 (같은 단계 또는 다음 단계)
  function restart(nextLevel = level, nextLength = length) {
    setFlying({})
    setWrong(0)
    setDrag(null)
    setLastAction(Date.now())
    setLevel(nextLevel)
    onLevel(nextLevel)
    setGame(newGame(nextLevel, nextLength))
  }

  // 교사 설정에서 바꾸기
  function pickLevel(lv) {
    setPanelOpen(false)
    restart(lv)
  }
  function pickLength(v) {
    onLength(v)
    setPanelOpen(false)
    restart(level, v)
  }
  // 넘기기: 남은 자음을 치우고 바로 축하 화면
  function skip() {
    setPanelOpen(false)
    setFlying({})
    setDrag(null)
    setGame((g) => ({ ...g, tiles: [] }))
  }

  const finished = tiles.length === 0

  // 다 끝나면 축하 소리와 음성
  useEffect(() => {
    if (!finished) return
    playCheer(true)
    const timer = setTimeout(() => speak('다 정리했어요! 참 잘했어요!'), 500)
    return () => clearTimeout(timer)
  }, [finished])

  // 지시문: 지금 나와 있는 바구니 자음으로 만듦
  const activeLetters = slots.map((s) => s.letter)
  const guide = instruction(activeLetters)
  // 바구니가 바뀌면 지시문을 새로 읽어 줌 (자음 이름을 읽는 중이면 그 뒤에 이어서)
  useEffect(() => {
    if (!guide.say || finished) return
    const timer = setTimeout(() => speak(guide.say, { interrupt: false }), 300)
    return () => clearTimeout(timer)
  }, [guide.say])

  return (
    <div className="game">
      <button className="home-button" onClick={onHome} aria-label="처음으로" title="처음으로">
        <img src={IMG + 'icon-home.png'} alt="" draggable="false" />
      </button>
      <header className="guide">
        <div className="guide-text">{finished ? '' : guide.text}</div>
        <button
          className="listen"
          onClick={() => speak(guide.say)}
          aria-label="다시 듣기"
          title="다시 듣기"
        >
          <img src={IMG + 'icon-listen.png'} alt="" draggable="false" />
          <span>다시 듣기</span>
        </button>
      </header>
      <section className="basket-area">
        {slots.map((slot, i) => (
          <Basket
            key={slot.key}
            slot={slot}
            color={colorOf(slot.letter)}
            basketRef={basketRefs[i]}
            size={BASKET_SIZE}
          />
        ))}
      </section>
      <section className={'floor' + (showGlow ? ' dim-others' : '')} ref={floorRef}>
        {w > 0 &&
          placed.map((t) => {
            const color = colorOf(t.letter)
            const fly = flying[t.id]
            const dragging = drag && drag.id === t.id && drag.moved
            return (
              <div
                key={t.id}
                className={
                  'tile' +
                  (fly ? ' flying' : '') +
                  (shakeId === t.id ? ' shake' : '') +
                  (dragging ? ' dragging' : '') +
                  (showGlow && hintTile.id === t.id ? ' glow' : '')
                }
                onAnimationEnd={() => shakeId === t.id && setShakeId(null)}
                onPointerDown={(e) => onDown(e, t)}
                onPointerMove={onMove}
                onPointerUp={(e) => onUp(e, t)}
                onPointerCancel={() => setDrag(null)}
                style={{
                  width: tileSize,
                  height: tileSize,
                  fontSize: tileSize * 0.62,
                  left: fly ? fly.left : t.left + (dragging ? drag.dx : 0),
                  top: fly ? fly.top : t.top + (dragging ? drag.dy : 0),
                  zIndex: fly || dragging ? 999 : t.layer,
                  transform: fly ? 'rotate(0deg) scale(0.5)' : `rotate(${t.rotate}deg)`,
                  '--rot': `${t.rotate}deg`,
                  transitionDuration: dragging ? '0ms' : `${FLY_MS}ms`,
                  ...(color && { color: color.text }),
                }}
              >
                {t.letter}
              </div>
            )
          })}
        {showHand && (
          <Hand
            left={hintTile.left + tileSize * 0.45}
            top={hintTile.top + tileSize * 0.45}
            size={tileSize * 0.9}
          />
        )}
      </section>

      {/* 교사 설정: 톱니바퀴 누르기 */}
      <TeacherPanel
        open={panelOpen}
        onOpen={() => setPanelOpen(true)}
        onClose={() => setPanelOpen(false)}
        level={level}
        colorMode={colorMode}
        length={length}
        finished={finished}
        onLevel={pickLevel}
        onColor={onColor}
        musicOn={musicOn}
        onMusic={onMusic}
        onLength={pickLength}
        onSkip={skip}
      />

      {/* 끝났을 때: 축하 화면 */}
      {finished && (
        <div className="finish">
          {/* 떨어지는 색종이 */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <img
              key={i}
              className="confetti"
              src={IMG + 'confetti.png'}
              style={{ left: `${i * 17 - 5}%`, animationDelay: `${(i % 3) * 0.6}s` }}
              alt=""
              draggable="false"
            />
          ))}
          <div className="finish-stage">
            <img className="finish-star left" src={IMG + 'star.png'} alt="" draggable="false" />
            <img className="finish-rabbit" src={IMG + 'character.webp'} alt="" draggable="false" />
            <img className="finish-star right" src={IMG + 'star.png'} alt="" draggable="false" />
          </div>
          <div className="finish-text">다 정리했어요!</div>
          <div className="finish-buttons">
            <button className="finish-button" onClick={() => restart(level)}>
              <img src={IMG + 'icon-replay.png'} alt="" draggable="false" />
              <span>다시 하기</span>
            </button>
            {level < 4 && (
              <button className="finish-button" onClick={() => restart(level + 1)}>
                <img src={IMG + 'icon-next.png'} alt="" draggable="false" />
                <span>다음 단계</span>
              </button>
            )}
            <button className="finish-button" onClick={onHome}>
              <img src={IMG + 'icon-home.png'} alt="" draggable="false" />
              <span>처음으로</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

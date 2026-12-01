// 활동지 화면: 단계와 종류를 고르면 미리보기, "인쇄하기"로 A4 인쇄
// 기본 3종(오려 붙이기, 동그라미 치기, 선 잇기)은 한 장에 바구니 2개(자음 2개)씩, 단계마다 3장
// 심화(자음 알아보기)는 선생님이 만든 PDF에서 그 단계 자음 쪽만 모은 파일을 엶
// 이름 칸은 종이에 쓰는 칸일 뿐, 아무것도 저장하지 않음
import { useMemo, useState } from 'react'
import { LEVELS } from './levels.js'

const IMG = import.meta.env.BASE_URL + 'images/'
const PDF = import.meta.env.BASE_URL + 'worksheets/'

const KINDS = [
  { key: 'cut', label: '오려 붙이기' },
  { key: 'circle', label: '동그라미 치기' },
  { key: 'line', label: '선 잇기' },
  { key: 'deep', label: '심화 (자음 알아보기)' },
]

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 단계 자음 5개를 2개씩 짝지어 3장: (1,2) (3,4) (5,1)
function pairsOf(level) {
  const l = LEVELS[level]
  return [[l[0], l[1]], [l[2], l[3]], [l[4], l[0]]]
}

// 오려 붙이기: 자음마다 4개씩, 모두 8조각
function makeCut(pair) {
  return { tiles: shuffle([...Array(4).fill(pair[0]), ...Array(4).fill(pair[1])]) }
}

// 동그라미 치기: 자음마다 15칸 중 정답 6개, 나머지는 같은 단계의 다른 자음
function makeCircle(pair, level) {
  return {
    rows: pair.map((target) => {
      const others = LEVELS[level].filter((l) => l !== target)
      const cells = [...Array(6).fill(target)]
      while (cells.length < 15) cells.push(others[Math.floor(Math.random() * others.length)])
      return { target, cells: shuffle(cells) }
    }),
  }
}

// 선 잇기: 왼쪽에 자음 6개(자음마다 3개), 오른쪽에 바구니 2개
function makeLine(pair) {
  return { items: shuffle([...Array(3).fill(pair[0]), ...Array(3).fill(pair[1])]) }
}

function Head({ title, level, n }) {
  return (
    <div className="sh-head">
      <div className="sh-top">
        <span className="sh-brand">자음 바구니 활동지 · {level}단계 ({n}/3)</span>
        <span className="sh-name">이름: ______________</span>
      </div>
      <div className="sh-title">{title}</div>
      <img className="sh-rabbit" src={IMG + 'character-small.png'} alt="" />
    </div>
  )
}

function Basket({ letter }) {
  return (
    <div className="sh-basket">
      <div className="sh-basket-letter">{letter}</div>
      {/* 게임처럼 바구니 뒷부분과 앞부분을 겹쳐서 온전한 바구니로 */}
      <div className="sh-basket-img">
        <img src={IMG + 'basket-back.png'} alt="" />
        <img src={IMG + 'basket-front.png'} alt="" />
      </div>
    </div>
  )
}

function CutSheet({ pair, data, level, n }) {
  return (
    <div className="sheet">
      <Head title={`${pair[0]}과 ${pair[1]}을 오려서 바구니에 붙여요.`} level={level} n={n} />
      <div className="sh-cut-top">
        {pair.map((l) => (
          <div key={l} className="sh-cut-col">
            <Basket letter={l} />
            <div className="sh-slots">
              {[0, 1, 2, 3].map((i) => <div key={i} className="sh-slot" />)}
            </div>
          </div>
        ))}
      </div>
      <div className="sh-cutline">가위로 아래 조각을 오려요</div>
      <div className="sh-pieces">
        {data.tiles.map((l, i) => <div key={i} className="sh-piece">{l}</div>)}
      </div>
      <div className="sh-foot">오늘도 참 잘했어요!</div>
    </div>
  )
}

function CircleSheet({ pair, data, level, n }) {
  return (
    <div className="sheet">
      <Head title={`${pair[0]}과 ${pair[1]}을 찾아 동그라미 해요.`} level={level} n={n} />
      {data.rows.map((row) => (
        <div key={row.target} className="sh-circle-block">
          <div className="sh-circle-ask">
            <span className="sh-circle-target">{row.target}</span>
            <span>을 모두 찾아 동그라미 해요.</span>
          </div>
          <div className="sh-grid">
            {row.cells.map((l, i) => <div key={i} className="sh-cell">{l}</div>)}
          </div>
        </div>
      ))}
      <div className="sh-foot">오늘도 참 잘했어요!</div>
    </div>
  )
}

function LineSheet({ pair, data, level, n }) {
  return (
    <div className="sheet">
      <Head title={`자음을 맞는 바구니에 선으로 이어요.`} level={level} n={n} />
      <div className="sh-line">
        <div className="sh-line-left">
          {data.items.map((l, i) => (
            <div key={i} className="sh-line-item">
              <div className="sh-piece">{l}</div>
              <span className="sh-dot" />
            </div>
          ))}
        </div>
        <div className="sh-line-right">
          {pair.map((l) => (
            <div key={l} className="sh-line-basket">
              <span className="sh-dot" />
              <Basket letter={l} />
            </div>
          ))}
        </div>
      </div>
      <div className="sh-foot">오늘도 참 잘했어요!</div>
    </div>
  )
}

export default function Sheets({ startLevel, onBack }) {
  const [level, setLevel] = useState(startLevel)
  const [kind, setKind] = useState('cut')
  const [seed, setSeed] = useState(0) // "다시 섞기"를 누를 때마다 바뀜

  const pairs = pairsOf(level)
  const sheets = useMemo(
    () =>
      pairs.map((pair) => ({
        pair,
        cut: makeCut(pair),
        circle: makeCircle(pair, level),
        line: makeLine(pair),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [level, seed],
  )
  const pdfUrl = `${PDF}level-${level}.pdf`

  return (
    <div className="sheets">
      <div className="sheets-bar">
        <button className="sheets-back" onClick={onBack}>처음으로</button>
        <div className="sheets-group">
          {[1, 2, 3, 4].map((lv) => (
            <button key={lv} className={'panel-choice' + (lv === level ? ' on' : '')} onClick={() => setLevel(lv)}>
              {lv}단계
              <small>{LEVELS[lv].join(' ')}</small>
            </button>
          ))}
        </div>
        <div className="sheets-group">
          {KINDS.map((k) => (
            <button key={k.key} className={'panel-choice' + (k.key === kind ? ' on' : '')} onClick={() => setKind(k.key)}>
              {k.label}
            </button>
          ))}
        </div>
        <div className="sheets-group">
          {kind === 'deep' ? (
            <a className="sheets-print" href={pdfUrl} target="_blank" rel="noreferrer">
              PDF 열기 (인쇄는 PDF 화면에서)
            </a>
          ) : (
            <>
              <button className="panel-choice" onClick={() => setSeed((s) => s + 1)}>다시 섞기</button>
              <button className="sheets-print" onClick={() => window.print()}>인쇄하기 (3장)</button>
            </>
          )}
        </div>
      </div>

      {kind === 'deep' ? (
        <div className="sheets-deep">
          <p>
            {level}단계 자음 {LEVELS[level].join(' ')}의 "자음 알아보기" 활동지예요. 자음마다 2쪽, 모두 10쪽이에요.
          </p>
          <iframe title="심화 활동지" src={pdfUrl} />
        </div>
      ) : (
        <div className="sheets-pages">
          {sheets.map((s, i) => {
            const props = { pair: s.pair, level, n: i + 1 }
            if (kind === 'cut') return <CutSheet key={i} {...props} data={s.cut} />
            if (kind === 'circle') return <CircleSheet key={i} {...props} data={s.circle} />
            return <LineSheet key={i} {...props} data={s.line} />
          })}
        </div>
      )}
    </div>
  )
}

// 9단계: 시작 화면 - 단계(1~4)와 색 모드를 고르고 시작
import { LEVELS, COLORS, LENGTHS, LENGTH_KEYS } from './levels.js'

const IMG = import.meta.env.BASE_URL + 'images/'

export default function Start({ level, colorMode, length, onColor, onLength, onStart }) {
  return (
    <div className="start">
      <h1 className="start-title">자음 바구니</h1>
      <img className="start-art" src={IMG + 'start-bg.webp'} alt="" draggable="false" />

      {/* 단계 고르기: 누르면 바로 시작 */}
      <div className="level-row">
        {[1, 2, 3, 4].map((lv) => (
          <button
            key={lv}
            className={'level-button' + (lv === level ? ' last' : '')}
            onClick={() => onStart(lv)}
          >
            <img src={IMG + `level-${lv}.png`} alt="" draggable="false" />
            <span className="level-name">{lv}단계</span>
            <span className="level-letters">
              {LEVELS[lv].map((l, i) => (
                <span key={l} style={colorMode ? { color: COLORS[i].text } : undefined}>
                  {l}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>

      {/* 색 모드 고르기 */}
      <div className="color-row">
        <button className={'color-choice' + (!colorMode ? ' on' : '')} onClick={() => onColor(false)}>
          <img src={IMG + 'icon-color-same.png'} alt="" draggable="false" />
          <span>색 같게</span>
        </button>
        <button className={'color-choice' + (colorMode ? ' on' : '')} onClick={() => onColor(true)}>
          <img src={IMG + 'icon-color-diff.png'} alt="" draggable="false" />
          <span>색 다르게</span>
        </button>
      </div>

      {/* 한 판 길이 고르기 */}
      <div className="length-row">
        {LENGTH_KEYS.map((k) => (
          <button
            key={k}
            className={'length-choice' + (k === length ? ' on' : '')}
            onClick={() => onLength(k)}
          >
            {LENGTHS[k].label}
            <small>{LENGTHS[k].count * 5}개</small>
          </button>
        ))}
      </div>
    </div>
  )
}

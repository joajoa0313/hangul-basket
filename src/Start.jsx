// 9단계: 시작 화면 - 단계(1~4)를 누르면 시작. 길이·색·음악은 오른쪽 위 톱니바퀴(교사 설정)에서
import { useState } from 'react'
import { LEVELS, COLORS } from './levels.js'
import TeacherPanel from './TeacherPanel.jsx'

const IMG = import.meta.env.BASE_URL + 'images/'

export default function Start({ level, colorMode, length, musicOn, onColor, onLength, onMusic, onStart, onSheets }) {
  const [panelOpen, setPanelOpen] = useState(false) // 교사 설정 창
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

      {/* 교사 설정: 톱니바퀴 누르기 (길이, 색, 음악) */}
      <TeacherPanel
        open={panelOpen}
        onOpen={() => setPanelOpen(true)}
        onClose={() => setPanelOpen(false)}
        level={level}
        colorMode={colorMode}
        length={length}
        musicOn={musicOn}
        onColor={onColor}
        onLength={onLength}
        onMusic={onMusic}
        showLevel={false}
        onSheets={onSheets}
      />
    </div>
  )
}

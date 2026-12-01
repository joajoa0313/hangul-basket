// 교사 설정: 오른쪽 위 톱니바퀴를 1초 동안 꾹 누르면 열림 (학생이 실수로 열지 않게)
// 길이(짧게·보통·길게), 색 같게/다르게, 음악 켜기/끄기, 단계, 넘기기
import { useRef, useState } from 'react'
import { LEVELS, LENGTHS, LENGTH_KEYS } from './levels.js'

const HOLD_MS = 1000 // 꾹 누르는 시간

export default function TeacherPanel({
  open, onOpen, onClose, level, colorMode, length, finished,
  onLevel, onColor, onLength, onSkip, musicOn, onMusic,
  showLevel = true, // 홈 화면에서는 단계 버튼이 이미 있어서 뺌
}) {
  const [holding, setHolding] = useState(false)
  const [tip, setTip] = useState(false) // 짧게 눌렀을 때 "꾹 눌러요" 안내
  const timer = useRef(null)
  const tipTimer = useRef(null)
  const opened = useRef(false)

  function startHold(e) {
    e.preventDefault()
    setHolding(true)
    setTip(false)
    opened.current = false
    timer.current = setTimeout(() => {
      opened.current = true
      setHolding(false)
      onOpen()
    }, HOLD_MS)
  }
  function stopHold() {
    clearTimeout(timer.current)
    setHolding(false)
  }
  // 손을 뗐는데 아직 안 열렸으면: 꾹 눌러야 한다고 잠깐 알려 줌
  function release() {
    const wasHolding = holding
    stopHold()
    if (wasHolding && !opened.current) {
      setTip(true)
      clearTimeout(tipTimer.current)
      tipTimer.current = setTimeout(() => setTip(false), 2500)
    }
  }

  return (
    <>
      <button
        className={'gear-button' + (holding ? ' holding' : '')}
        onPointerDown={startHold}
        onPointerUp={release}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="교사 설정 (1초 꾹 누르기)"
        title="교사 설정 (1초 꾹 누르기)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)" />
        </svg>
        <span className="gear-ring" />
      </button>
      {tip && <div className="gear-tip">1초 동안 꾹 눌러 주세요</div>}

      {open && (
        <div className="panel-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
          <div className="panel" role="dialog" aria-label="교사 설정">
            <div className="panel-head">
              <h2>교사 설정</h2>
              <button className="panel-close" onClick={onClose}>닫기</button>
            </div>

            <div className="panel-row">
              <div className="panel-label">길이</div>
              <div className="panel-choices">
                {LENGTH_KEYS.map((k) => (
                  <button
                    key={k}
                    className={'panel-choice' + (k === length ? ' on' : '')}
                    onClick={() => onLength(k)}
                  >
                    {LENGTHS[k].label}
                    <small>자음마다 {LENGTHS[k].count}개</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-row">
              <div className="panel-label">색</div>
              <div className="panel-choices">
                <button className={'panel-choice' + (!colorMode ? ' on' : '')} onClick={() => onColor(false)}>
                  색 같게
                </button>
                <button className={'panel-choice' + (colorMode ? ' on' : '')} onClick={() => onColor(true)}>
                  색 다르게
                </button>
              </div>
            </div>

            <div className="panel-row">
              <div className="panel-label">음악</div>
              <div className="panel-choices">
                <button className={'panel-choice' + (musicOn ? ' on' : '')} onClick={() => onMusic(true)}>
                  켜기
                </button>
                <button className={'panel-choice' + (!musicOn ? ' on' : '')} onClick={() => onMusic(false)}>
                  끄기
                </button>
              </div>
            </div>

            {showLevel && (
            <div className="panel-row">
              <div className="panel-label">단계</div>
              <div className="panel-choices">
                {[1, 2, 3, 4].map((lv) => (
                  <button
                    key={lv}
                    className={'panel-choice' + (lv === level ? ' on' : '')}
                    onClick={() => onLevel(lv)}
                  >
                    {lv}단계
                    <small>{LEVELS[lv].join(' ')}</small>
                  </button>
                ))}
              </div>
            </div>
            )}

            {showLevel && <p className="panel-note">길이나 단계를 바꾸면 새 판으로 다시 시작해요.</p>}

            {onSkip && !finished && (
              <button className="panel-skip" onClick={onSkip}>
                넘기기 (바로 축하 화면으로)
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )
}

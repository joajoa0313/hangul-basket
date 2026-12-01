// 배경 음악 (선생님이 준 음악: public/bgm.mp3, 반복 재생)
// 음성으로 읽어 줄 때는 소리를 작게 줄여서 말소리가 잘 들리게 함
const SRC = import.meta.env.BASE_URL + 'bgm.mp3'
const VOLUME = 0.3 // 보통 소리 크기 (0~1)
const QUIET = 0.08 // 읽어 줄 때 소리 크기

let audio = null
let timer = null

function follow() {
  // 0.1초마다 지금 읽고 있는지 보고 소리 크기를 천천히 맞춤
  const speaking = window.speechSynthesis?.speaking
  const target = speaking ? QUIET : VOLUME
  const v = audio.volume
  audio.volume = Math.abs(target - v) < 0.03 ? target : v + (target - v) * 0.35
}

// 화면을 누른 순간에 불러야 함 (브라우저는 누르기 전에는 소리를 못 냄)
export function startMusic() {
  try {
    if (!audio) {
      audio = new Audio(SRC)
      audio.loop = true
      audio.volume = VOLUME
    }
    audio.play().catch(() => {})
    if (!timer) timer = setInterval(follow, 100)
  } catch {
    // 소리를 낼 수 없는 환경이면 넘어감
  }
}

export function stopMusic() {
  if (audio) audio.pause()
  clearInterval(timer)
  timer = null
}

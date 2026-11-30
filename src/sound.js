// 소리 만들기 (파일 없이 브라우저에서 직접 만듦)
let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// 틀렸을 때: 부드러운 "띵" 한 번 (버저음이 아닌 맑은 소리, 작은 소리)
export function playDing() {
  try {
    const c = getCtx()
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.value = 784 // 솔 음
    gain.gain.setValueAtTime(0.0001, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.18, c.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.6)
    osc.connect(gain).connect(c.destination)
    osc.start()
    osc.stop(c.currentTime + 0.65)
  } catch {
    // 소리를 낼 수 없는 환경이면 조용히 넘어감
  }
}

// 잘했을 때: 도-미-솔 맑은 소리 (작은 소리)
export function playCheer(big = false) {
  try {
    const c = getCtx()
    const notes = big ? [523, 659, 784, 1047] : [523, 659, 784]
    notes.forEach((f, i) => {
      const t = c.currentTime + i * 0.12
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'triangle'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
      osc.connect(gain).connect(c.destination)
      osc.start(t)
      osc.stop(t + 0.5)
    })
  } catch {
    // 소리를 낼 수 없는 환경이면 조용히 넘어감
  }
}

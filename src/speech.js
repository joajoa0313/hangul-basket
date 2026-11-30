// 음성으로 읽어 주기 (브라우저에 들어 있는 읽기 기능 사용)

// 자음 이름
export const NAMES = {
  ㄱ: '기역', ㄴ: '니은', ㄷ: '디귿', ㄹ: '리을', ㅁ: '미음', ㅂ: '비읍', ㅅ: '시옷',
  ㅇ: '이응', ㅈ: '지읒', ㅊ: '치읓', ㅋ: '키읔', ㅌ: '티읕', ㅍ: '피읖', ㅎ: '히읗',
}

function koreanVoice() {
  const voices = window.speechSynthesis?.getVoices() || []
  return voices.find((v) => v.lang === 'ko-KR') || voices.find((v) => v.lang?.startsWith('ko'))
}

// 문장 읽기. 앞에 읽던 것은 멈추고 새로 읽음
export function speak(text, { interrupt = true } = {}) {
  try {
    const synth = window.speechSynthesis
    if (!synth) return
    if (interrupt) synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ko-KR'
    const v = koreanVoice()
    if (v) u.voice = v
    u.rate = 0.9 // 조금 천천히
    synth.speak(u)
  } catch {
    // 읽기 기능이 없는 브라우저면 조용히 넘어감
  }
}

// 지시문 만들기. 자음 이름이 모두 받침으로 끝나서 "과", "을"을 씀
// 화면용: "ㄱ과 ㄴ을 담아요", 읽기용: "기역과 니은을 담아요"
export function instruction(letters) {
  const ls = letters.filter(Boolean)
  if (ls.length === 0) return { text: '', say: '' }
  if (ls.length === 1) return { text: `${ls[0]}을 담아요`, say: `${NAMES[ls[0]]}을 담아요` }
  return {
    text: `${ls[0]}과 ${ls[1]}을 담아요`,
    say: `${NAMES[ls[0]]}과 ${NAMES[ls[1]]}을 담아요`,
  }
}

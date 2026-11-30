// 바닥에 자음 조각을 흩어 놓는 위치 만들기
import { COUNT_PER_LETTER } from './levels.js'

// 0~1 사이 값. 두 번 뽑아 평균을 내서 가운데에 조금 더 몰리게 함 (수북이 쌓인 느낌)
function softRandom() {
  return (Math.random() + Math.random()) / 2
}

// 배열 순서를 무작위로 섞기
function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 조각 목록 만들기: 자음 5종류 x 10개 = 50개
// x, y 는 바닥 안에서의 위치(0~1), 나중에 나온 조각일수록 위에 놓임
export function makeTiles(letters) {
  const all = []
  letters.forEach((letter) => {
    for (let i = 0; i < COUNT_PER_LETTER; i++) all.push(letter)
  })
  return shuffle(all).map((letter, index) => ({
    id: index,
    letter,
    x: softRandom(),
    y: softRandom(),
    rotate: Math.round((Math.random() - 0.5) * 40), // -20도 ~ 20도 기울기
    layer: index, // 클수록 위
  }))
}

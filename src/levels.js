// 단계별로 섞이는 자음 5종류 (DESIGN.md 6. 레벨)
export const LEVELS = {
  1: ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ'],
  2: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'],
  3: ['ㄱ', 'ㅋ', 'ㄷ', 'ㅌ', 'ㅈ'],
  4: ['ㅂ', 'ㅊ', 'ㅍ', 'ㅎ', 'ㅁ'],
}

// 한 판 길이 (교사 설정): 자음 하나당 개수, 바구니 하나에 담는 개수
export const LENGTHS = {
  short: { label: '짧게', count: 3, basket: 3 }, // 총 15개
  normal: { label: '보통', count: 5, basket: 5 }, // 총 25개
  long: { label: '길게', count: 10, basket: 5 }, // 총 50개
}
export const LENGTH_KEYS = ['short', 'normal', 'long']

// "색 다르게" 모드에서 쓰는 색 (단계마다 자음 순서대로 하나씩)
// 글자색 / 조각 바탕색
export const COLORS = [
  { text: '#d1453b', bg: '#fdeceb' }, // 빨강
  { text: '#2f6fd1', bg: '#e9f0fd' }, // 파랑
  { text: '#2e9a4f', bg: '#e8f6ec' }, // 초록
  { text: '#e08a12', bg: '#fdf2e1' }, // 주황
  { text: '#8a46c9', bg: '#f3eafb' }, // 보라
]

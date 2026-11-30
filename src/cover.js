// 조각이 위의 다른 조각에 얼마나 가려졌는지 계산
// 조각 안에 점 25개(5x5)를 찍어서, 위 조각에 덮인 점의 비율을 셈

const GRID = 5

export function coverRatio(tile, tiles, size) {
  const above = tiles.filter((t) => t.layer > tile.layer)
  if (above.length === 0) return 0
  let hidden = 0
  for (let i = 0; i < GRID; i++) {
    for (let j = 0; j < GRID; j++) {
      const px = tile.left + ((i + 0.5) / GRID) * size
      const py = tile.top + ((j + 0.5) / GRID) * size
      const covered = above.some(
        (t) => px >= t.left && px <= t.left + size && py >= t.top && py <= t.top + size
      )
      if (covered) hidden++
    }
  }
  return hidden / (GRID * GRID)
}

// 반 넘게 가려졌으면 누를 수 없음
export function isCovered(tile, tiles, size) {
  return coverRatio(tile, tiles, size) > 0.5
}

// 아무것에도 가려지지 않은 조각 (막힘 방지에서 씀)
export function isClear(tile, tiles, size) {
  return coverRatio(tile, tiles, size) === 0
}

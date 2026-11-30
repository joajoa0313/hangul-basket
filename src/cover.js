// 조각이 위의 다른 조각에 얼마나 가려졌는지 계산
// 조각 안에 점 25개(5x5)를 찍어서, 위 조각에 덮인 점이 반을 넘으면 "가려짐"

const GRID = 5

export function isCovered(tile, tiles, size) {
  const above = tiles.filter((t) => t.layer > tile.layer)
  if (above.length === 0) return false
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
  return hidden > (GRID * GRID) / 2
}

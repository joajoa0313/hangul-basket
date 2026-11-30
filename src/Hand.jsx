// 힌트 손가락 (선생님이 만든 hand.png, 손끝이 왼쪽 위)
const IMG = import.meta.env.BASE_URL + 'images/'

export default function Hand({ left, top, size }) {
  return (
    <img
      className="hand"
      src={IMG + 'hand.png'}
      style={{ left, top, width: size, height: size }}
      alt=""
      draggable="false"
    />
  )
}

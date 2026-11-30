// 힌트 손가락 (선생님이 hand.png를 만들면 바꿔 끼울 임시 그림)
export default function Hand({ left, top, size }) {
  return (
    <svg
      className="hand"
      style={{ left, top, width: size, height: size }}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {/* 손끝이 왼쪽 위를 가리키는 손 */}
      <g fill="#ffd9b3" stroke="#8a5a3c" strokeWidth="3" strokeLinejoin="round">
        <rect x="14" y="6" width="16" height="50" rx="8" transform="rotate(-30 22 31)" />
        <path d="M30 48 Q34 38 46 40 L80 52 Q92 58 88 72 L80 90 Q74 98 62 96 L40 90 Q28 86 28 72 Z" />
      </g>
    </svg>
  )
}

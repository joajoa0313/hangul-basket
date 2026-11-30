// 1단계: 위쪽 바구니 2개, 아래쪽 바닥 영역만 보여 주는 화면

function Basket({ letter }) {
  return (
    <div className="basket">
      <div className="basket-letter">{letter}</div>
      <div className="basket-body" />
    </div>
  )
}

export default function App() {
  // 지금 나와 있는 바구니 2개 (나중에 단계마다 바뀜)
  const baskets = ['ㄱ', 'ㄴ']

  return (
    <div className="game">
      <section className="basket-area">
        {baskets.map((letter) => (
          <Basket key={letter} letter={letter} />
        ))}
      </section>
      <section className="floor" />
    </div>
  )
}

// 시안(폭 430)을 휴대폰 폭에 맞춰 통째로 줄여서, 어떤 휴대폰에서도 시안과 같은 비율로 보이게 해요
import { useLayoutEffect, useRef, useState } from 'react'

export default function Fit({ children }) {
  const box = useRef(null)
  const [size, setSize] = useState(null)
  useLayoutEffect(() => {
    const fit = () => {
      const scale = box.current.clientWidth / 430
      setSize({ height: box.current.clientHeight / scale, transform: `scale(${scale})` })
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return <div className="onb-fit" ref={box}>{size && <div style={size}>{children}</div>}</div>
}

import { useRef, useEffect } from 'react'

export default function ParallaxHero({ children }) {
  const layer1Ref = useRef(null)
  const layer2Ref = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY
      if (layer1Ref.current) layer1Ref.current.style.transform = `translateY(${y * 0.2}px)`
      if (layer2Ref.current) layer2Ref.current.style.transform = `translateY(${y * 0.5}px)`
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="parallax-container">
      <div className="parallax-bg" />
      <div className="parallax-layer-1" ref={layer1Ref} />
      <div className="parallax-layer-2" ref={layer2Ref} />
      <div className="parallax-layer-3">
        {[
          { top: '15%', left: '8%', w: 180, h: 180, delay: '0s' },
          { top: '60%', left: '85%', w: 140, h: 140, delay: '2s' },
          { top: '80%', left: '20%', w: 100, h: 100, delay: '4s' },
        ].map((orb, i) => (
          <div
            key={i}
            className="float-orb"
            style={{
              top: orb.top, left: orb.left,
              width: orb.w, height: orb.h,
              animationDelay: orb.delay,
            }}
          />
        ))}
      </div>
      <div className="parallax-content">{children}</div>
    </div>
  )
}

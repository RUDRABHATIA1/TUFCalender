import React, { useEffect, useMemo, useState } from 'react'

const Clock = () => {
  const [now, setNow] = useState(new Date())
  const romanNumerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  const numeralRadiusFactor = 0.355
  const textOutlineStyle = { WebkitTextStroke: '0.8px black' }
  const dialStyle = { '--dial-size': 'min(76vw, 20rem)' }

  useEffect(() => {
    let animationFrameId = 0

    const updateClock = () => {
      setNow(new Date())
      animationFrameId = window.requestAnimationFrame(updateClock)
    }

    animationFrameId = window.requestAnimationFrame(updateClock)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [])

  const clockAngles = useMemo(() => {
    const hours12 = now.getHours() % 12
    const minutes = now.getMinutes()
    const seconds = now.getSeconds()
    const milliseconds = now.getMilliseconds()
    const secondProgress = seconds + milliseconds / 1000
    const minuteProgress = minutes + secondProgress / 60
    const hourProgress = hours12 + minuteProgress / 60

    return {
      hour: hourProgress * 30,
      minute: minuteProgress * 6,
      second: secondProgress * 6
    }
  }, [now])

  const formattedTime = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now),
    [now]
  )

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now),
    [now]
  )

  return (
    <>
      <div data-disable-wheel-toggle='true' className='pointer-events-none relative mx-auto h-(--dial-size) w-(--dial-size) select-none rounded-full border-[min(3vw,1.25rem)] border-black bg-transparent shadow-[inset_0_-10px_20px_rgba(255,255,255,0.14),0_20px_45px_rgba(0,0,0,0.28)]' style={dialStyle}>
        <span className='pointer-events-none absolute rounded-full border-2 border-white' style={{ inset: '1px' }} />
        <span className='pointer-events-none absolute inset-[-6%] rounded-full border-2 border-white' />

        {romanNumerals.map((numeral, index) => {
          const angle = index * 30

          return (
            <span
              key={`number-${numeral}`}
              className='absolute left-1/2 top-1/2 text-[1.05rem] font-black tracking-[0.18em] text-white'
              style={{
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(var(--dial-size) * -${numeralRadiusFactor})) rotate(${-angle}deg)`,
                transformOrigin: 'center center',
                WebkitTextStroke: '0.8px black'
              }}
            >
              {numeral}
            </span>
          )
        })}

        <span
          className='absolute left-1/2 top-1/2 h-[24%] w-[3.2%] rounded-full border border-white bg-black shadow-[0_3px_10px_rgba(255,255,255,0.35)]'
          style={{
            transform: `translate(-50%, -100%) rotate(${clockAngles.hour}deg)`,
            transformOrigin: '50% 100%'
          }}
        />

        <span
          className='absolute left-1/2 top-1/2 h-[36%] w-[1.8%] rounded-full border border-white bg-black shadow-[0_3px_10px_rgba(255,255,255,0.3)]'
          style={{
            transform: `translate(-50%, -100%) rotate(${clockAngles.minute}deg)`,
            transformOrigin: '50% 100%'
          }}
        />

        <span
          className='absolute left-1/2 top-1/2 h-[38%] w-[0.8%] rounded-full bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.55)]'
          style={{
            transform: `translate(-50%, -100%) rotate(${clockAngles.second}deg)`,
            transformOrigin: '50% 100%'
          }}
        />

        <span className='absolute left-1/2 top-1/2 h-[6%] w-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-transparent shadow-[0_0_0_3px_rgba(255,255,255,0.9),0_2px_8px_rgba(255,255,255,0.2)]' />
      </div>

      <p className='mt-5 text-center text-xl font-black tracking-[0.28em] text-white' style={textOutlineStyle}>
        CLOCK
      </p>
      <p className='mt-3 text-center text-6xl font-black text-white' style={textOutlineStyle}>
        {formattedTime}
      </p>
      <p className='mt-2 text-center text-sm font-semibold tracking-wide text-white' style={textOutlineStyle}>{formattedDate}</p>
    </>
  )
}

export default Clock
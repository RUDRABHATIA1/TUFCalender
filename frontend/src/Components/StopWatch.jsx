import React, { useMemo, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

const pad2 = (value) => String(value).padStart(2, '0')

const formatElapsed = (milliseconds) => {
  const totalSeconds = Math.floor(milliseconds / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const centiseconds = Math.floor((milliseconds % 1000) / 10)

  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`
}

const StopWatch = () => {
  const [elapsedMs, setElapsedMs] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState([])
  const textOutlineStyle = { WebkitTextStroke: '0.8px black' }

  React.useEffect(() => {
    if (!running) {
      return
    }

    const startedAt = performance.now() - elapsedMs
    let frameId = 0

    const tick = (now) => {
      setElapsedMs(now - startedAt)
      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(frameId)
    }
  }, [running, elapsedMs])

  const formattedElapsed = useMemo(() => formatElapsed(elapsedMs), [elapsedMs])

  const handleReset = () => {
    setRunning(false)
    setElapsedMs(0)
    setLaps([])
  }

  const handleAddLap = () => {
    if (elapsedMs === 0) {
      return
    }

    setLaps((prev) => [formatElapsed(elapsedMs), ...prev].slice(0, 8))
  }

  return (
    <>
      <div data-disable-wheel-toggle='true' className='relative mx-auto flex h-[min(84vw,24rem)] w-[min(84vw,24rem)] flex-col items-center justify-center rounded-full border-[min(3vw,1.25rem)] border-black bg-transparent p-[4vw] text-center'>
        <span className='pointer-events-none absolute inset-[-5%] rounded-full border-2 border-white' />
        <span className='pointer-events-none absolute inset-0 rounded-full border-2 border-white' />

        <p className='relative z-10 text-3xl font-black tracking-[0.28em] text-white' style={textOutlineStyle}>
          STOPWATCH
        </p>
        <p className='relative z-10 mt-3 font-mono text-5xl font-black text-white' style={textOutlineStyle}>
          {formattedElapsed}
        </p>

        <div className='relative z-10 mt-5 flex items-center justify-center gap-2'>
          <button
            type='button'
            onClick={() => setRunning((prev) => !prev)}
            className='flex h-[11%] w-[11%] min-h-9 min-w-9 items-center justify-center rounded-md border border-black bg-black text-white hover:bg-black/90'
            style={textOutlineStyle}
            aria-label={running ? 'Pause stopwatch' : 'Start stopwatch'}
          >
            {running ? <Pause className='h-6 w-6' /> : <Play className='h-6 w-6' />}
          </button>
          <button
            type='button'
            onClick={handleAddLap}
            className='rounded-md border border-black bg-black px-3 py-2 text-sm font-black tracking-[0.16em] text-white hover:bg-black/90'
            style={textOutlineStyle}
            aria-label='Add lap'
          >
            LAP
          </button>
          <button
            type='button'
            onClick={handleReset}
            className='flex h-[11%] w-[11%] min-h-9 min-w-9 items-center justify-center rounded-md border border-black bg-black text-white hover:bg-black/90'
            style={textOutlineStyle}
            aria-label='Reset stopwatch'
          >
            <RotateCcw className='h-6 w-6' />
          </button>
        </div>
      </div>

      <div className='notes-scrollbar-hide mx-auto mt-3 h-[16vh] max-h-[16vh] w-[min(80vw,22rem)] overflow-y-auto rounded-xl bg-transparent! p-[1.6vw] text-left max-[430px]:h-[12vh] max-[430px]:max-h-[12vh] max-[430px]:w-[min(82vw,20rem)] max-[430px]:p-[2vw]'>
        <div className='space-y-1'>
          {laps.map((lap, index) => (
            <div key={`${lap}-${index}`} className='flex items-center justify-between text-sm font-semibold text-white' style={textOutlineStyle}>
              <span>{`Lap ${laps.length - index}`}</span>
              <span className='font-bold tracking-wider text-white' style={textOutlineStyle}>{lap}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default StopWatch
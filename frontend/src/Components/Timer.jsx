import React, { useEffect, useMemo, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

const pad2 = (value) => String(value).padStart(2, '0')

const formatTime = (milliseconds) => {
	const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000))
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	const seconds = totalSeconds % 60

	return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
}

const Timer = () => {
	const [hours, setHours] = useState(0)
	const [minutes, setMinutes] = useState(5)
	const [seconds, setSeconds] = useState(0)
	const [remainingMs, setRemainingMs] = useState(5 * 60 * 1000)
	const [running, setRunning] = useState(false)
	const ringRadius = 182
	const ringCircumference = 2 * Math.PI * ringRadius
	const textOutlineStyle = { WebkitTextStroke: '0.8px black' }
	const inputBorderStyle = {
		...textOutlineStyle,
		boxShadow: '0 0 0 1px #fff, inset 0 0 0 1px #fff'
	}

	const totalMs = (hours * 3600 + minutes * 60 + seconds) * 1000

	useEffect(() => {
		if (running) {
			return
		}

		setRemainingMs(totalMs)
	}, [hours, minutes, seconds, totalMs])

	useEffect(() => {
		if (!running) {
			return
		}

		const endTime = performance.now() + remainingMs
		let frameId = 0

		const tick = (now) => {
			const next = Math.max(0, endTime - now)
			setRemainingMs(next)

			if (next <= 0) {
				setRunning(false)
				return
			}

			frameId = window.requestAnimationFrame(tick)
		}

		frameId = window.requestAnimationFrame(tick)

		return () => {
			window.cancelAnimationFrame(frameId)
		}
	}, [running])

	const display = useMemo(() => formatTime(remainingMs), [remainingMs])
	const progressRatio = useMemo(() => {
		if (totalMs <= 0) {
			return 0
		}

		return Math.min(1, Math.max(0, remainingMs / totalMs))
	}, [remainingMs, totalMs])
	const ringOffset = ringCircumference * (1 - progressRatio)

	const handleStartPause = () => {
		if (remainingMs <= 0) {
			setRemainingMs(totalMs)
		}

		setRunning((prev) => !prev)
	}

	const handleReset = () => {
		setRunning(false)
		setRemainingMs(totalMs)
	}

	return (
		<div data-disable-wheel-toggle='true' className='relative mx-auto flex h-[min(84vw,24rem)] w-[min(84vw,24rem)] flex-col items-center justify-center rounded-full border-[min(3vw,1.25rem)] border-black bg-transparent p-[4vw] text-center'>
			<svg className='pointer-events-none absolute inset-[-5%] -rotate-90' viewBox='0 0 384 384' aria-hidden='true'>
				<circle
					cx='192'
					cy='192'
					r={ringRadius}
					fill='none'
					stroke='rgb(203 213 225)'
					strokeWidth='20'
					strokeLinecap='butt'
				/>

				<circle
					cx='192'
					cy='192'
					r={ringRadius}
					fill='none'
					stroke='rgb(0 0 0)'
					strokeWidth='20'
					strokeLinecap='butt'
					strokeDasharray={ringCircumference}
					strokeDashoffset={ringOffset}
				/>
			</svg>

			<span className='pointer-events-none absolute -inset-5 rounded-full border-2 border-white' />
			<span className='pointer-events-none absolute inset-0 rounded-full border-2 border-white' />

			<p className='relative z-10 text-xl font-black tracking-[0.28em] text-white' style={textOutlineStyle}>
				TIMER
			</p>
			<p className='relative z-10 mt-3 text-6xl font-black text-white' style={textOutlineStyle}>
				{display}
			</p>

			<div className='relative z-10 mt-5 flex items-center justify-center gap-2'>
				<input
					type='number'
					min='0'
					max='99'
					value={hours}
					disabled={running}
					onChange={(event) => setHours(Math.max(0, Number(event.target.value || 0)))}
					className='w-[18%] min-w-12 rounded-md border-2 border-black bg-transparent px-[1.2%] py-[1.2%] text-center text-2xl font-black text-white'
					style={inputBorderStyle}
					aria-label='Hours'
				/>
				<span className='text-2xl font-bold text-white' style={textOutlineStyle}>
					:
				</span>
				<input
					type='number'
					min='0'
					max='99'
					value={minutes}
					disabled={running}
					onChange={(event) => setMinutes(Math.max(0, Number(event.target.value || 0)))}
					className='w-[18%] min-w-12 rounded-md border-2 border-black bg-transparent px-[1.2%] py-[1.2%] text-center text-2xl font-black text-white'
					style={inputBorderStyle}
					aria-label='Minutes'
				/>
				<span className='text-2xl font-bold text-white' style={textOutlineStyle}>
					:
				</span>
				<input
					type='number'
					min='0'
					max='59'
					value={seconds}
					disabled={running}
					onChange={(event) => {
						const next = Number(event.target.value || 0)
						setSeconds(Math.min(59, Math.max(0, next)))
					}}
					className='w-[18%] min-w-12 rounded-md border-2 border-black bg-transparent px-[1.2%] py-[1.2%] text-center text-2xl font-black text-white'
					style={inputBorderStyle}
					aria-label='Seconds'
				/>
			</div>

			<div className='relative z-10 mt-5 flex items-center justify-center gap-2'>
				<button
					type='button'
					onClick={handleStartPause}
					className='flex h-[11%] w-[11%] min-h-9 min-w-9 items-center justify-center rounded-md border border-black bg-black text-white hover:bg-black/90'
					style={textOutlineStyle}
					aria-label={running ? 'Pause timer' : 'Start timer'}
				>
					{running ? <Pause className='h-6 w-6' /> : <Play className='h-6 w-6' />}
				</button>
				<button
					type='button'
					onClick={handleReset}
					className='flex h-[11%] w-[11%] min-h-9 min-w-9 items-center justify-center rounded-md border border-black bg-black text-white hover:bg-black/90'
					style={textOutlineStyle}
					aria-label='Reset timer'
				>
					<RotateCcw className='h-6 w-6' />
				</button>
			</div>
		</div>
	)
}

export default Timer

import React, { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'
import Image from '../Components/Image'
import Dates from '../Components/Dates'
import Notes from '../Components/Notes'
import Clock from '../Components/Clock'
import StopWatch from '../Components/StopWatch'
import TimerPanel from '../Components/Timer'
import Jan from '../assets/Jan.jpg'
import Feb from '../assets/Feb.jpg'
import Mar from '../assets/March.jpg'
import Apr from '../assets/April.jpg'
import May from '../assets/May.jpg'
import Jun from '../assets/June.jpg'
import Jul from '../assets/July.jpg'
import Aug from '../assets/August.jpg'
import Sep from '../assets/September.jpg'
import Oct from '../assets/October.jpg'
import Nov from '../assets/November.jpg'
import Dec from '../assets/December.jpg'
import { NotebookText, CalendarRange, Hourglass, Timer as TimerIcon } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'

const INACTIVITY_DELAY_MS = 30000
const WHEEL_DELTA_THRESHOLD = 12
const WHEEL_TOGGLE_COOLDOWN_MS = 800
const TOUCH_SWIPE_THRESHOLD_PX = 36
const HOME_SLIDES = [
  { label: 'January', src: Jan },
  { label: 'February', src: Feb },
  { label: 'March', src: Mar },
  { label: 'April', src: Apr },
  { label: 'May', src: May },
  { label: 'June', src: Jun },
  { label: 'July', src: Jul },
  { label: 'August', src: Aug },
  { label: 'September', src: Sep },
  { label: 'October', src: Oct },
  { label: 'November', src: Nov },
  { label: 'December', src: Dec }
]

const Home = () => {
  const [timeView, setTimeView] = useState('clock')
  const [showNotes, setShowNotes] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)
  const [startInwardAnimation, setStartInwardAnimation] = useState(false)
  const [homeSlideIndex, setHomeSlideIndex] = useState(() => dayjs().month())
  const [homeSlideDirection, setHomeSlideDirection] = useState(1)
  const [isIphoneViewport, setIsIphoneViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 430px)').matches : false
  )
  const [notesDateLabel, setNotesDateLabel] = useState(dayjs().format('D MMMM'))
  const inactivityTimerRef = useRef(null)
  const wheelLockUntilRef = useRef(0)
  const touchStartYRef = useRef(null)
  const touchBlockedRef = useRef(false)
  const showNotesRef = useRef(false)
  const showCalendarRef = useRef(false)
  const notesActive = showNotes
  const calendarActive = showCalendar
  const bothActive = notesActive && calendarActive
  const neitherPanelVisible = !showNotes && !showCalendar
  const panelOffset = '22vw'
  const panelExitOffset = '24vw'
  const panelLift = isIphoneViewport ? '-24vh' : '-36vh'
  const inwardSway = isIphoneViewport ? '3vw' : '6vw'
  const mobilePanelScaleClass = bothActive ? 'max-[430px]:scale-[0.72]' : 'max-[430px]:scale-[0.97]'
  const notesX = bothActive ? (isIphoneViewport ? '0vw' : `-${panelOffset}`) : '0vw'
  const notesY = bothActive && isIphoneViewport ? '-22vh' : '0vh'
  const calendarX = bothActive ? (isIphoneViewport ? '0vw' : panelOffset) : '0vw'
  const calendarY = bothActive && isIphoneViewport ? '22vh' : '0vh'
  const notesExitX = bothActive ? (isIphoneViewport ? '0vw' : `-${panelExitOffset}`) : '0vw'
  const calendarExitX = bothActive ? (isIphoneViewport ? '0vw' : panelExitOffset) : '0vw'
  const activeHomeSlide = HOME_SLIDES[homeSlideIndex]

  const handleCalendarMonthChange = (nextMonthIndex, direction) => {
    setHomeSlideIndex(nextMonthIndex)
    setHomeSlideDirection(direction)
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 430px)')

    const handleChange = (event) => {
      setIsIphoneViewport(event.matches)
    }

    setIsIphoneViewport(mediaQuery.matches)
    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  useEffect(() => {
    showNotesRef.current = showNotes
    showCalendarRef.current = showCalendar
  }, [showNotes, showCalendar])

  useEffect(() => {
    HOME_SLIDES.forEach((slide) => {
      const preloadedImage = new window.Image()
      preloadedImage.src = slide.src
    })
  }, [])

  const openPanels = () => {
    setShowNotes(false)
    setShowCalendar(false)

    requestAnimationFrame(() => {
      setShowNotes(true)
      setShowCalendar(true)
    })
  }

  useEffect(() => {
    const handleWheel = (event) => {
      if (event.target instanceof Element && event.target.closest('[data-disable-wheel-toggle="true"]')) {
        return
      }

      const currentTime = performance.now()

      if (currentTime < wheelLockUntilRef.current) {
        return
      }

      const wheelStrength = Math.abs(event.deltaY) + Math.abs(event.deltaX)
      if (wheelStrength < WHEEL_DELTA_THRESHOLD) {
        return
      }

      wheelLockUntilRef.current = currentTime + WHEEL_TOGGLE_COOLDOWN_MS

      if (showNotesRef.current && showCalendarRef.current) {
        setShowNotes(false)
        setShowCalendar(false)
      } else {
        openPanels()
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: true })

    return () => {
      window.removeEventListener('wheel', handleWheel)
      wheelLockUntilRef.current = 0
    }
  }, [])

  useEffect(() => {
    const handleTouchStart = (event) => {
      const touch = event.touches[0]
      touchStartYRef.current = touch ? touch.clientY : null

      touchBlockedRef.current =
        event.target instanceof Element && !!event.target.closest('[data-disable-wheel-toggle="true"]')
    }

    const handleTouchEnd = (event) => {
      if (touchBlockedRef.current || touchStartYRef.current === null) {
        touchStartYRef.current = null
        touchBlockedRef.current = false
        return
      }

      const touch = event.changedTouches[0]
      if (!touch) {
        touchStartYRef.current = null
        touchBlockedRef.current = false
        return
      }

      const swipeDistance = Math.abs(touch.clientY - touchStartYRef.current)
      touchStartYRef.current = null
      touchBlockedRef.current = false

      if (swipeDistance < TOUCH_SWIPE_THRESHOLD_PX) {
        return
      }

      const currentTime = performance.now()
      if (currentTime < wheelLockUntilRef.current) {
        return
      }

      wheelLockUntilRef.current = currentTime + WHEEL_TOGGLE_COOLDOWN_MS

      if (showNotesRef.current && showCalendarRef.current) {
        setShowNotes(false)
        setShowCalendar(false)
      } else {
        openPanels()
      }
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
      touchStartYRef.current = null
      touchBlockedRef.current = false
    }
  }, [])

  useEffect(() => {
    const clearInactivityTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current)
        inactivityTimerRef.current = null
      }
    }

    const scheduleInactivityCheck = () => {
      clearInactivityTimer()

      if (isIphoneViewport || !(showNotes && showCalendar)) {
        return
      }

      inactivityTimerRef.current = setTimeout(() => {
        setStartInwardAnimation(true)
      }, INACTIVITY_DELAY_MS)
    }

    const handleActivity = () => {
      setStartInwardAnimation(false)
      scheduleInactivityCheck()
    }

    const activityEvents = [
      'mousemove',
      'mousedown',
      'keydown',
      'wheel',
      'touchstart',
      'touchmove',
      'scroll'
    ]

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity)
    })

    setStartInwardAnimation(false)
    scheduleInactivityCheck()

    return () => {
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity)
      })
      clearInactivityTimer()
    }
  }, [showNotes, showCalendar, isIphoneViewport])

  return (
    <div className='relative w-full'>
      <LayoutGroup id='top-toggle-dock'>
        <div className='absolute top-0 left-1/2 -translate-x-1/2 z-20 rounded-full border border-white/45 bg-white/12 p-1.5 shadow-[0_12px_36px_rgba(15,23,42,0.18)] backdrop-blur-2xl'>
          <span className='pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(160deg,rgba(255,255,255,0.55),rgba(255,255,255,0.08))]' />
          <span className='pointer-events-none absolute left-2 right-2 top-0.5 h-1/2 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.7),rgba(255,255,255,0))]' />

          <motion.div
            layout
            className='relative flex items-center'
            style={{ gap: '6vw' }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          >
            {bothActive && (
              <motion.span
                layoutId='dock-active-highlight'
                className='pointer-events-none absolute inset-0 rounded-full border border-white/70 bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(238,246,255,0.65))] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_24px_rgba(15,23,42,0.2)]'
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              />
            )}

            <motion.button
              layout
              type='button'
              onClick={() => setShowNotes((prev) => !prev)}
              aria-label='Toggle notes'
              aria-pressed={notesActive}
              className={`group relative flex h-[10vw] w-[10vw] max-h-12 max-w-12 items-center justify-center rounded-full transition-all duration-300 ${
                bothActive
                  ? 'bg-transparent scale-110'
                  : notesActive
                  ? 'scale-110'
                  : 'bg-white/10 hover:bg-white/35'
              }`}
              whileTap={{ scale: 0.94 }}
              whileHover={{ y: -1 }}
            >
              {notesActive && !bothActive && (
                <motion.span
                  layoutId='dock-active-highlight'
                  className='absolute inset-0 rounded-full border border-white/70 bg-[linear-gradient(145deg,rgba(255,255,255,0.95),rgba(232,244,255,0.72))] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_10px_24px_rgba(15,23,42,0.2)]'
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <NotebookText
                className={`relative z-10 h-[5.5vw] w-[5.5vw] max-h-7 max-w-7 transition-colors duration-300 ${
                  notesActive ? 'text-sky-700' : 'text-slate-700 group-hover:text-slate-900'
                }`}
              />
            </motion.button>

            <motion.button
              layout
              type='button'
              onClick={() => setShowCalendar((prev) => !prev)}
              aria-label='Toggle calendar'
              aria-pressed={calendarActive}
              className={`group relative flex h-[10vw] w-[10vw] max-h-12 max-w-12 items-center justify-center rounded-full transition-all duration-300 ${
                bothActive
                  ? 'bg-transparent scale-110'
                  : calendarActive
                  ? 'scale-110'
                  : 'bg-white/10 hover:bg-white/35'
              }`}
              whileTap={{ scale: 0.94 }}
              whileHover={{ y: -1 }}
            >
              {calendarActive && !bothActive && (
                <motion.span
                  layoutId='dock-active-highlight'
                  className='absolute inset-0 rounded-full border border-white/70 bg-[linear-gradient(145deg,rgba(255,255,255,0.95),rgba(232,244,255,0.72))] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_10px_24px_rgba(15,23,42,0.2)]'
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <CalendarRange
                className={`relative z-10 h-[5.5vw] w-[5.5vw] max-h-7 max-w-7 transition-colors duration-300 ${
                  calendarActive ? 'text-sky-700' : 'text-slate-700 group-hover:text-slate-900'
                }`}
              />
            </motion.button>
          </motion.div>
        </div>
      </LayoutGroup>

      <Image src={activeHomeSlide.src} direction={homeSlideDirection} />

      <AnimatePresence>
        {neitherPanelVisible && (
          <>
            <motion.button
              key='clock-left-icon'
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25, ease: [0.25, 0.8, 0.25, 1] }}
              whileTap={{ scale: 0.94 }}
              whileHover={{ y: -3 }}
              className={`group fixed bottom-[4vh] left-[4vw] z-30 flex h-[16vw] w-[16vw] max-h-20 max-w-20 items-center justify-center rounded-full border-4 border-white bg-black shadow-[0_16px_26px_rgba(0,0,0,0.22)] transition-all duration-300 max-[430px]:left-[9vw] max-[430px]:h-[12vw] max-[430px]:w-[12vw] max-[430px]:max-h-14 max-[430px]:max-w-14 ${
                timeView === 'stopwatch' ? 'scale-110' : 'hover:scale-105'
              }`}
              type='button'
              onClick={() => setTimeView((prev) => (prev === 'stopwatch' ? 'clock' : 'stopwatch'))}
              aria-label='Toggle stopwatch view'
            >
              <Hourglass className='h-[8vw] w-[8vw] max-h-10 max-w-10 text-white transition-colors duration-300 group-hover:text-gray-500 max-[430px]:h-[5vw] max-[430px]:w-[5vw] max-[430px]:max-h-7 max-[430px]:max-w-7' />
            </motion.button>

            <motion.button
              key='clock-right-icon'
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25, ease: [0.25, 0.8, 0.25, 1] }}
              whileTap={{ scale: 0.94 }}
              whileHover={{ y: -3 }}
              className={`group fixed bottom-[4vh] right-[4vw] z-30 flex h-[16vw] w-[16vw] max-h-20 max-w-20 items-center justify-center rounded-full border-4 border-white bg-black shadow-[0_16px_26px_rgba(0,0,0,0.22)] transition-all duration-300 max-[430px]:right-[9vw] max-[430px]:h-[12vw] max-[430px]:w-[12vw] max-[430px]:max-h-14 max-[430px]:max-w-14 ${
                timeView === 'timer' ? 'scale-110' : 'hover:scale-105'
              }`}
              type='button'
              onClick={() => setTimeView((prev) => (prev === 'timer' ? 'clock' : 'timer'))}
              aria-label='Toggle timer view'
            >
              <TimerIcon className='h-[8vw] w-[8vw] max-h-10 max-w-10 text-white transition-colors duration-300 group-hover:text-gray-500 max-[430px]:h-[5vw] max-[430px]:w-[5vw] max-[430px]:max-h-7 max-[430px]:max-w-7' />
            </motion.button>

            <motion.div
              key='clock-panel'
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.35, ease: [0.25, 0.8, 0.25, 1] }}
              className={`absolute ${timeView === 'stopwatch' ? 'top-[58%] max-[430px]:top-[56%]' : 'top-1/2'} left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 max-[430px]:scale-[0.82]`}
              style={{ perspective: '1400px' }}
            >
              <AnimatePresence mode='wait' initial={false}>
                <motion.div
                  key={timeView}
                  initial={{ rotateY: -180, opacity: 0.92 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: 180, opacity: 0.92 }}
                  transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
                  style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                  className='will-change-transform'
                >
                  {timeView === 'stopwatch' ? <StopWatch /> : timeView === 'timer' ? <TimerPanel /> : <Clock />}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence mode='wait'>
        {showNotes && (
          <motion.div
            key='notes-panel'
            data-disable-wheel-toggle='true'
            initial={{ scale: 0.45, opacity: 0, x: 0, y: panelLift, filter: 'blur(10px)' }}
            animate={{
              scale: 1,
              opacity: 1,
              x: notesX,
              y: notesY,
              filter: 'blur(0px)'
            }}
            exit={{
              scale: 0.45,
              opacity: 0,
              x: notesExitX,
              y: panelLift,
              filter: 'blur(8px)',
              transition: { duration: 0.5, ease: [0.25, 0.8, 0.25, 1] }
            }}
            transition={{
              x: { type: 'spring', stiffness: 180, damping: 24, mass: 0.9 },
              scale: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] },
              opacity: { duration: 0.35, ease: [0.25, 0.8, 0.25, 1] },
              y: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] },
              filter: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] }
            }}
            className='absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 origin-center will-change-transform'
          >
            <motion.div
              className={mobilePanelScaleClass}
              animate={startInwardAnimation ? { x: ['0vw', inwardSway, '0vw'] } : { x: 0 }}
              transition={
                startInwardAnimation
                  ? {
                      duration: 35,
                      ease: 'easeInOut',
                      repeat: Infinity,
                      repeatType: 'loop',
                      repeatDelay: 0
                    }
                  : { duration: 0.25, ease: 'easeOut' }
              }
            >
              <Notes dateLabel={notesDateLabel} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode='wait'>
        {showCalendar && (
          <motion.div
            key='calendar-panel'
            data-disable-wheel-toggle='true'
            initial={{ scale: 0.45, opacity: 0, x: 0, y: panelLift, filter: 'blur(10px)' }}
            animate={{
              scale: 1,
              opacity: 1,
              x: calendarX,
              y: calendarY,
              filter: 'blur(0px)'
            }}
            exit={{
              scale: 0.45,
              opacity: 0,
              x: calendarExitX,
              y: panelLift,
              filter: 'blur(8px)',
              transition: { duration: 0.5, ease: [0.25, 0.8, 0.25, 1] }
            }}
            transition={{
              x: { type: 'spring', stiffness: 180, damping: 24, mass: 0.9 },
              scale: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] },
              opacity: { duration: 0.35, ease: [0.25, 0.8, 0.25, 1] },
              y: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] },
              filter: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] }
            }}
            className='absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 origin-center will-change-transform'
          >
            <motion.div
              className={mobilePanelScaleClass}
              animate={startInwardAnimation ? { x: ['0vw', `-${inwardSway}`, '0vw'] } : { x: 0 }}
              transition={
                startInwardAnimation
                  ? {
                      duration: 35,
                      ease: 'easeInOut',
                      repeat: Infinity,
                      repeatType: 'loop',
                      repeatDelay: 0
                    }
                  : { duration: 0.25, ease: 'easeOut' }
              }
            >
              <Dates
                onSelectionChange={setNotesDateLabel}
                activeMonthIndex={homeSlideIndex}
                onCalendarMonthChange={handleCalendarMonthChange}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Home
import React, { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import { PickersDay } from '@mui/x-date-pickers/PickersDay'

const RANGE_TAP_THRESHOLD_MS = 320

const RangeDay = (props) => {
  const {
    day,
    outsideCurrentMonth,
    selected,
    rangeStart,
    rangeEnd,
    hoverDate,
    isSelectingRange,
    onStartRange,
    onHoverDate,
    ...other
  } = props

  const previewEnd = isSelectingRange && hoverDate ? hoverDate : rangeEnd

  const lowerBound =
    rangeStart && previewEnd && rangeStart.isAfter(previewEnd, 'day') ? previewEnd : rangeStart
  const upperBound =
    rangeStart && previewEnd && rangeStart.isAfter(previewEnd, 'day') ? rangeStart : previewEnd

  const isStart = !!rangeStart && day.isSame(rangeStart, 'day')
  const isEnd = !!rangeEnd && day.isSame(rangeEnd, 'day')
  const isPreviewEnd = isSelectingRange && !!hoverDate && !rangeEnd && day.isSame(hoverDate, 'day')
  const isFinalRange =
    !!rangeStart &&
    !!rangeEnd &&
    (day.isSame(rangeStart, 'day') ||
      day.isSame(rangeEnd, 'day') ||
      (day.isAfter(rangeStart, 'day') && day.isBefore(rangeEnd, 'day')) ||
      (day.isAfter(rangeEnd, 'day') && day.isBefore(rangeStart, 'day')))
  const isBetween =
    !!lowerBound &&
    !!upperBound &&
    day.isAfter(lowerBound, 'day') &&
    day.isBefore(upperBound, 'day')

  const isActiveBoundary = isStart || isEnd || isPreviewEnd

  return (
    <PickersDay
      {...other}
      day={day}
      outsideCurrentMonth={outsideCurrentMonth}
      selected={isFinalRange ? false : selected}
      onDoubleClick={() => onStartRange(day)}
      onMouseEnter={() => {
        if (isSelectingRange) {
          onHoverDate(day)
        }
      }}
      sx={{
        borderRadius: '999px',
        backgroundColor: 'rgba(148, 163, 184, 0.12)',
        color: '#eef6ff',
        fontSize: '1.22rem',
        fontWeight: 900,
        WebkitTextStroke: '0.9px #0f172a',
        textShadow: '0 0 1px rgba(15,23,42,0.45)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28), 0 4px 10px rgba(15,23,42,0.12)',
        transition: 'all 180ms ease',
        '&:hover': {
          backgroundColor: 'rgba(148, 163, 184, 0.2)'
        },
        '&.Mui-selected': {
          backgroundColor: 'rgba(14, 116, 144, 0.62)',
          color: '#f4f9ff',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25), 0 6px 14px rgba(14,116,144,0.3)'
        },
        '&.Mui-selected:hover': {
          backgroundColor: 'rgba(14, 116, 144, 0.72)'
        },
        ...(isFinalRange && {
          backgroundColor: 'rgba(220, 38, 38, 0.62)',
          color: '#f6fcff',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 5px 12px rgba(153,27,27,0.24)',
          '&:hover': {
            backgroundColor: 'rgba(220, 38, 38, 0.72)'
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(220, 38, 38, 0.66)',
            color: '#f6fcff'
          },
          '&.Mui-selected:hover': {
            backgroundColor: 'rgba(220, 38, 38, 0.74)'
          },
          '@media (max-width: 430px)': {
            backgroundColor: 'rgba(220, 38, 38, 0.78)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.24), 0 6px 14px rgba(127,29,29,0.34)',
            border: '1px solid rgba(127,29,29,0.55)',
            '&:hover': {
              backgroundColor: 'rgba(220, 38, 38, 0.84)'
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(220, 38, 38, 0.82)'
            },
            '&.Mui-selected:hover': {
              backgroundColor: 'rgba(220, 38, 38, 0.88)'
            }
          }
        }),
        ...(isBetween && !isFinalRange && {
          backgroundColor: 'rgba(248, 113, 113, 0.38)',
          color: '#f2f9ff',
          '&:hover': {
            backgroundColor: 'rgba(248, 113, 113, 0.48)'
          },
          '@media (max-width: 430px)': {
            backgroundColor: 'rgba(248, 113, 113, 0.58)',
            border: '1px solid rgba(185, 28, 28, 0.28)',
            '&:hover': {
              backgroundColor: 'rgba(248, 113, 113, 0.66)'
            }
          }
        }),
        ...(isActiveBoundary && !isFinalRange && {
          backgroundColor: 'rgba(248, 113, 113, 0.62)',
          color: '#f4fbff',
          fontWeight: 900,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 5px 12px rgba(248,113,113,0.24)',
          '&:hover': {
            backgroundColor: 'rgba(248, 113, 113, 0.72)'
          },
          '@media (max-width: 430px)': {
            backgroundColor: 'rgba(248, 113, 113, 0.78)',
            border: '1px solid rgba(127, 29, 29, 0.45)',
            '&:hover': {
              backgroundColor: 'rgba(248, 113, 113, 0.84)'
            }
          }
        })
      }}
    />
  )
}

const Dates = ({ onSelectionChange, activeMonthIndex, onCalendarMonthChange }) => {
  const panelRef = useRef(null)
  const lastTapRef = useRef({ timestamp: 0, dayKey: '' })
  const [selectedDate, setSelectedDate] = useState(dayjs())
  const [visibleMonth, setVisibleMonth] = useState(() => dayjs().month(activeMonthIndex ?? dayjs().month()))
  const [isSelectingRange, setIsSelectingRange] = useState(false)
  const [rangeStart, setRangeStart] = useState(null)
  const [rangeEnd, setRangeEnd] = useState(null)
  const [hoverDate, setHoverDate] = useState(null)

  useEffect(() => {
    if (typeof activeMonthIndex !== 'number') {
      return
    }

    setVisibleMonth((prevMonth) => prevMonth.month(activeMonthIndex))
    setSelectedDate((prevDate) => prevDate.month(activeMonthIndex))
  }, [activeMonthIndex])

  const publishSelection = (startDay, endDay = null) => {
    if (!onSelectionChange) {
      return
    }

    if (endDay) {
      const startLabel = startDay.format('D MMMM')
      const endLabel = endDay.format('D MMMM')
      onSelectionChange(`${startLabel} - ${endLabel}`)
      return
    }

    onSelectionChange(startDay.format('D MMMM'))
  }

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsSelectingRange(false)
        setRangeStart(null)
        setRangeEnd(null)
        setHoverDate(null)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  const handleDateChange = (newValue) => {
    if (!newValue) {
      return
    }

    const now = Date.now()
    const dayKey = newValue.format('YYYY-MM-DD')

    setSelectedDate(newValue)

    if (!isSelectingRange || !rangeStart) {
      const isDoubleTapSameDay =
        lastTapRef.current.dayKey === dayKey && now - lastTapRef.current.timestamp < RANGE_TAP_THRESHOLD_MS

      if (isDoubleTapSameDay) {
        handleStartRangeSelection(newValue)
        lastTapRef.current = { timestamp: 0, dayKey: '' }
        return
      }

      lastTapRef.current = { timestamp: now, dayKey }
      publishSelection(newValue)
      return
    }

    if (newValue.isSame(rangeStart, 'day')) {
      return
    }

    if (newValue.isBefore(rangeStart, 'day')) {
      setRangeEnd(rangeStart)
      setRangeStart(newValue)
      publishSelection(newValue, rangeStart)
    } else {
      setRangeEnd(newValue)
      publishSelection(rangeStart, newValue)
    }

    setIsSelectingRange(false)
    setHoverDate(null)
    lastTapRef.current = { timestamp: 0, dayKey: '' }
  }

  const handleStartRangeSelection = (startDay) => {
    setIsSelectingRange(true)
    setRangeStart(startDay)
    setRangeEnd(null)
    setHoverDate(startDay)
    publishSelection(startDay)
  }

  const handleMonthChange = (nextMonth) => {
    const previousMonthIndex = visibleMonth.month()
    const nextMonthIndex = nextMonth.month()
    const forwardDistance = (nextMonthIndex - previousMonthIndex + 12) % 12
    const direction = forwardDistance === 1 ? 1 : -1

    setVisibleMonth(nextMonth)
    setSelectedDate((prevDate) => prevDate.year(nextMonth.year()).month(nextMonthIndex))

    if (onCalendarMonthChange) {
      onCalendarMonthChange(nextMonthIndex, direction)
    }
  }

  return (
    <div
      ref={panelRef}
      className='relative h-[34vh] lg:h-[68vh] xl:h-[68vh] w-[99vw] lg:w-[48vw] xl:w-[44vw] max-h-135 lg:max-h-none max-w-140 overflow-hidden rounded-2xl bg-transparent p-[2.2vw] shadow-[0_16px_42px_rgba(15,23,42,0.18)] max-[430px]:h-[51vh] max-[430px]:w-[99vw] max-[430px]:p-[1.7vw]'
    >
      <div className='relative z-10'>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateCalendar
          referenceDate={visibleMonth}
          value={selectedDate}
          onChange={handleDateChange}
          onMonthChange={handleMonthChange}
          slots={{ day: RangeDay }}
          slotProps={{
            day: {
              rangeStart,
              rangeEnd,
              hoverDate,
              isSelectingRange,
              onStartRange: handleStartRangeSelection,
              onHoverDate: setHoverDate
            }
          }}
          sx={{
            width: '100%',
            maxWidth: '100%',
            backgroundColor: 'transparent',
            borderRadius: 2,
            p: 1.55,
            mx: 'auto',
            boxShadow: 'none',
            transform: 'scale(1.14)',
            transformOrigin: 'top center',
            '& .MuiTypography-root': {
              color: '#f2f8ff',
              WebkitTextStroke: '0.8px #0f172a',
              textShadow: '0 0 1px rgba(15,23,42,0.4)'
            },
            '& .MuiDayCalendar-root': {
              backgroundColor: 'transparent'
            },
            '& .MuiPickersCalendarHeader-root': {
              px: 1,
              mb: 0.72
            },
            '& .MuiPickersSlideTransition-root': {
              backgroundColor: 'transparent'
            },
            '& .MuiDayCalendar-monthContainer': {
              backgroundColor: 'transparent'
            },
            '& .MuiDateCalendar-root': {
              backgroundColor: 'transparent'
            },
            '& .MuiPickersLayout-root': {
              backgroundColor: 'transparent'
            },
            '& .MuiPickersLayout-contentWrapper': {
              backgroundColor: 'transparent'
            },
            '& .MuiYearCalendar-root': {
              backgroundColor: 'transparent'
            },
            '& .MuiMonthCalendar-root': {
              backgroundColor: 'transparent'
            },
            '& .MuiPickersCalendarHeader-label': {
              fontWeight: 900,
              fontSize: '1.22rem',
              color: '#f5f9ff',
              WebkitTextStroke: '0.8px #0f172a'
            },
            '& .MuiPickersArrowSwitcher-button': {
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.72)',
              backgroundColor: 'rgba(15, 23, 42, 0.58)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 4px 10px rgba(15,23,42,0.26)',
              transition: 'all 180ms ease',
              '&:hover': {
                backgroundColor: 'rgba(15, 23, 42, 0.74)'
              }
            },
            '& .MuiPickersArrowSwitcher-button .MuiSvgIcon-root': {
              color: '#f5f9ff',
              filter: 'drop-shadow(0 0 1px rgba(15,23,42,0.75)) drop-shadow(0 1px 1px rgba(15,23,42,0.55))',
              stroke: '#0f172a',
              strokeWidth: 0.5
            },
            '& .MuiDayCalendar-weekDayLabel': {
              color: '#edf5ff',
              WebkitTextStroke: '0.7px #0f172a',
              fontWeight: 900,
              fontSize: '1.02rem',
              mx: 0.38,
              mb: 0.38
            },
            '& .MuiDayCalendar-weekContainer': {
              mt: 0.32,
              gap: 0.32
            },
            '& .MuiPickersDay-root': {
              fontWeight: 900,
              fontSize: '1.33rem',
              WebkitTextStroke: '0.9px #0f172a',
              mx: 0.22,
              my: 0.18
            },
            '& .MuiPickersDay-root.Mui-selected': {
              color: '#fff'
            },
            '@media (max-width: 430px)': {
              p: 0.65,
              transform: 'scale(0.84)',
              '& .MuiPickersCalendarHeader-label': {
                fontSize: '1.87rem' // 2.08rem * 0.9
              },
              '& .MuiDayCalendar-weekDayLabel': {
                fontSize: '1.62rem', // 1.8rem * 0.9
                mx: 0.8,
                mb: 0.8
              },
              '& .MuiDayCalendar-weekContainer': {
                mt: 0.6,
                gap: 0.6
              },
              '& .MuiPickersDay-root': {
                fontSize: '2.02rem', // 2.24rem * 0.9
                mx: 0.5,
                my: 0.36
              }
            }
          }}
        />

      </LocalizationProvider>
      </div>
    </div>
  )
}

export default Dates
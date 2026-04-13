import React, { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { Check, Plus, Trash2 } from 'lucide-react'

const TASKS_STORAGE_KEY = 'tuf-calendar-tasks'

const NOTES_TEXT_STYLE = {
  color: '#eef6ff',
  WebkitTextStroke: '1.15px #020617',
  textShadow: '0 0 1.5px rgba(2,6,23,0.55), 0 1px 2px rgba(2,6,23,0.35)'
}

const NOTES_TEXT_STYLE_SOFT = {
  color: '#f4f9ff',
  WebkitTextStroke: '1px #020617',
  textShadow: '0 0 1.25px rgba(2,6,23,0.5), 0 1px 2px rgba(2,6,23,0.28)'
}

const createTask = (text) => ({
  id: crypto.randomUUID(),
  text,
  completed: false
})

const Notes = ({ dateLabel = dayjs().format('D MMMM') }) => {
  const [taskInput, setTaskInput] = useState('')
  const [tasks, setTasks] = useState(() => {
    const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY)

    if (!storedTasks) {
      return []
    }

    try {
      const parsedTasks = JSON.parse(storedTasks)
      return Array.isArray(parsedTasks) ? parsedTasks : []
    } catch {
      return []
    }
  })

  const persistTasks = (nextTasks) => {
    setTasks(nextTasks)
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(nextTasks))
  }

  const addTask = () => {
    const normalizedTask = taskInput.trim()

    if (!normalizedTask) {
      return
    }

    const nextTasks = [createTask(normalizedTask), ...tasks]
    persistTasks(nextTasks)
    setTaskInput('')
  }

  const toggleTask = (taskId) => {
    const nextTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    )

    persistTasks(nextTasks)
  }

  const deleteTask = (taskId) => {
    const nextTasks = tasks.filter((task) => task.id !== taskId)
    persistTasks(nextTasks)
  }

  const pendingCount = useMemo(() => tasks.filter((task) => !task.completed).length, [tasks])
  const completedCount = tasks.length - pendingCount
  const completionPercent = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100)

  return (
    <div className='relative h-[39vh] lg:h-[78vh] xl:h-[78vh] w-[98vw] lg:w-[40vw] xl:w-[36vw] max-h-140 lg:max-h-none max-w-120 overflow-hidden rounded-2xl bg-transparent p-[2.1vw] shadow-[0_16px_42px_rgba(15,23,42,0.18)] backdrop-blur-2xl flex flex-col gap-[1.2vh] max-[430px]:h-[56vh] max-[430px]:w-[98vw] max-[430px]:p-[1.7vw]'>

      <div className='relative z-10 rounded-xl bg-slate-500/22 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-2xl'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-3xl max-[430px]:text-[0.945rem] font-black tracking-tight' style={NOTES_TEXT_STYLE}>Tasks of the Day</h2>
            <p className='text-[1.05rem] max-[430px]:text-[0.567rem] font-black uppercase tracking-[0.2em]' style={NOTES_TEXT_STYLE_SOFT}>
              {dateLabel}
            </p>
            <p className='text-[1.05rem] max-[430px]:text-[1.078rem] font-black' style={NOTES_TEXT_STYLE_SOFT}>Plan today, finish strong</p>
          </div>
          <div className='rounded-lg bg-slate-900 px-2.5 py-1.5 text-[1.05rem] max-[430px]:text-[1.036rem] font-black' style={NOTES_TEXT_STYLE_SOFT}>
            {completionPercent}% done
          </div>
        </div>

        <div className='mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200'>
          <div
            className='h-full rounded-full bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-500 transition-all duration-500'
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        <div className='mt-3 max-[430px]:mt-1.5 flex items-center gap-2 max-[430px]:gap-1 text-[1.05rem] max-[430px]:text-[1.036rem] font-black'>
          <span className='rounded-full bg-blue-50 px-2.5 py-1' style={NOTES_TEXT_STYLE_SOFT}>
            Pending: {pendingCount}
          </span>
          <span className='rounded-full bg-emerald-50 px-2.5 py-1' style={NOTES_TEXT_STYLE_SOFT}>
            Completed: {completedCount}
          </span>
        </div>
      </div>

      <div className='relative z-10 flex items-center gap-2 max-[430px]:gap-1 rounded-xl bg-slate-500/22 p-2 max-[430px]:p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-2xl'>
        <input
          type='text'
          value={taskInput}
          onChange={(event) => setTaskInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              addTask()
            }
          }}
          placeholder='What needs to be done?'
          className='flex-1 rounded-lg bg-slate-500/18 px-3 py-2.5 max-[430px]:px-2 max-[430px]:py-1 max-[430px]:text-[0.581rem] text-lg font-black placeholder:text-slate-300 outline-none transition focus:ring-2 focus:ring-blue-300/30'
          style={NOTES_TEXT_STYLE_SOFT}
        />
        <button
          type='button'
          onClick={addTask}
          aria-label='Add task'
          className='inline-flex h-10 w-10 max-[430px]:h-7 max-[430px]:w-7 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700 active:scale-95'
        >
          <Plus className='h-5 w-5 max-[430px]:h-1.4 max-[430px]:w-1.4' />
        </button>
      </div>

      <div className='notes-scrollbar-hide relative z-10 flex-1 overflow-y-auto pr-1'>
        {tasks.length === 0 ? (
          <div className='mt-8 max-[430px]:mt-3 rounded-xl bg-slate-500/18 px-4 max-[430px]:px-2 py-8 max-[430px]:py-3 text-center backdrop-blur-2xl'>
            <p className='text-[1.125rem] max-[430px]:text-[0.787rem] font-black' style={NOTES_TEXT_STYLE}>No tasks yet</p>
            <p className='mt-1 text-[1.05rem] max-[430px]:text-[1.008rem] font-black' style={NOTES_TEXT_STYLE_SOFT}>Add your first task to get started.</p>
          </div>
        ) : (
          <ul className='space-y-2.5 max-[430px]:space-y-0.7'>
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`group flex items-center gap-2 max-[430px]:gap-1.5 rounded-xl border px-3 max-[430px]:px-2 py-2.5 max-[430px]:py-1.5 shadow-sm transition ${
                  task.completed
                    ? 'bg-emerald-700/20 backdrop-blur-xl'
                    : 'bg-slate-500/20 backdrop-blur-xl hover:-translate-y-0.5 hover:shadow-md'
                }`}
                onClick={() => toggleTask(task.id)}
              >
                <button
                  type='button'
                  aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
                  onClick={(event) => {
                    event.stopPropagation()
                    toggleTask(task.id)
                  }}
                  className={`inline-flex h-5 w-5 max-[430px]:h-2.45 max-[430px]:w-2.45 items-center justify-center rounded-md transition ${
                    task.completed
                      ? 'bg-emerald-500/85 text-white'
                      : 'bg-slate-500/20 text-transparent'
                  }`}
                >
                  <Check className='h-3.5 w-3.5 max-[430px]:h-1.4 max-[430px]:w-1.4' />
                </button>
                <span
                  className={`flex-1 text-[1.125rem] max-[430px]:text-[1.134rem] font-black ${
                    task.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                  }`}
                  style={NOTES_TEXT_STYLE_SOFT}
                >
                  {task.text}
                </span>
                <button
                  type='button'
                  onClick={(event) => {
                    event.stopPropagation()
                    deleteTask(task.id)
                  }}
                  aria-label='Delete task'
                  className='inline-flex h-8 w-8 max-[430px]:h-2.8 max-[430px]:w-2.8 items-center justify-center rounded-full bg-rose-600/20 text-rose-100 opacity-0 transition duration-200 hover:bg-rose-600/30 group-hover:opacity-100 group-focus-within:opacity-100'
                >
                  <Trash2 className='h-3.5 w-3.5 max-[430px]:h-1.4 max-[430px]:w-1.4' />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Notes
import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const Image = ({ src, direction = 1 }) => {
  return (
    <div className='relative h-dvh w-screen overflow-hidden bg-black'>
      <AnimatePresence initial={false} custom={direction}>
        <motion.img
          key={src}
          src={src}
          alt='Home background'
          className='absolute inset-0 h-full w-full object-cover object-center will-change-transform'
          custom={direction}
          initial={(dir) => ({ x: dir > 0 ? '100%' : '-100%' })}
          animate={{ x: 0 }}
          exit={(dir) => ({ x: dir > 0 ? '-100%' : '100%' })}
          transition={{ duration: 0.4, ease: [0.45, 0, 0.55, 1] }}
        />
      </AnimatePresence>
    </div>
  )
} 

export default Image
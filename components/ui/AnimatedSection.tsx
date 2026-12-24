'use client'
import { motion, MotionConfig } from 'framer-motion'
import { ReactNode } from 'react'

type Variant = 'up' | 'left' | 'right' | 'zoom'

interface AnimatedSectionProps {
  children: ReactNode
  delay?: number
  variant?: Variant
}

export default function AnimatedSection({
  children,
  delay = 0,
  variant = 'up',
}: AnimatedSectionProps) {
  const variants = {
    up: { hidden: { y: 20 }, visible: { y: 0 } },
    left: { hidden: { x: -30 }, visible: { x: 0 } },
    right: { hidden: { x: 30 }, visible: { x: 0 } },
    zoom: { hidden: { scale: 0.97 }, visible: { scale: 1 } },
  }

  return (
    <MotionConfig reducedMotion="user">
    <motion.div
      className="h-full"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some", margin: "0px 0px 160px 0px" }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay }}
      variants={variants[variant]}
    >
      {children}
    </motion.div>
    </MotionConfig>
  )
}
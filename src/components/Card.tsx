import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  padding?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'gradient'
}

export function Card({ children, className = '', padding = 'md', variant = 'default' }: CardProps) {
  const paddingClasses = {
    sm: 'p-6',
    md: 'p-8',
    lg: 'p-10'
  }

  const variantClasses = {
    default: 'bg-white/80 backdrop-blur-sm border border-slate-200',
    gradient: 'bg-gradient-to-br from-blue-50 via-purple-50 to-orange-50'
  }

  return (
    <motion.div
      className={`rounded-3xl shadow-lg ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}

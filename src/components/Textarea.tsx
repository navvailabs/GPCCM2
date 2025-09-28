import { forwardRef, TextareaHTMLAttributes } from 'react'
import { motion } from 'framer-motion'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  labelClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = '', labelClassName = '', ...props }, ref) => {
    return (
      <motion.div
        className="space-y-1"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {label && (
          <label className={`block text-base font-medium text-gray-700 ${labelClassName}`}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`
            block w-full rounded-lg border border-gray-300 
            px-3 py-2.5 text-gray-900 placeholder-gray-500
            focus:border-blue-500 focus:ring-1 focus:ring-blue-500
            transition-colors duration-200 resize-none
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <motion.p
            className="text-sm text-red-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        )}
      </motion.div>
    )
  }
)

Textarea.displayName = 'Textarea'

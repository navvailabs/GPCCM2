import { motion } from 'framer-motion'
import { AlertTriangle } from 'lucide-react'
import { Card } from './Card'
import { parseCarePlanText } from '../lib/carePlanParser'
import { CarePlanVisual } from './CarePlanVisual'

interface CarePlanDisplayProps {
  content: string;
}

export function CarePlanDisplay({ content }: CarePlanDisplayProps) {
  if (!content) {
    return null;
  }

  const parsedTables = parseCarePlanText(content);

  if (!parsedTables || parsedTables.length === 0) {
    return (
      <Card variant="gradient">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-2xl font-medium text-gray-800 flex items-center">
            <AlertTriangle className="w-6 h-6 text-yellow-600 mr-3" />
            Could Not Display Formatted Plan
          </h3>
        </div>
        <div className="space-y-4 text-sm text-gray-700">
          <p>
            The generated care plan could not be formatted into a table. This can happen if the AI's response is not structured as expected.
          </p>
          <p className="font-semibold">Here is the raw response, which you can still copy:</p>
          <pre className="bg-white/50 p-4 rounded-lg text-xs whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
            {content}
          </pre>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="gradient" className="w-full">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h3 className="font-serif text-2xl font-medium text-gray-800">
            Generated Care Plan
          </h3>
          <p className="text-gray-600">Ready for clinical documentation</p>
        </div>
      </div>

      <motion.div
        id="care-plan-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <CarePlanVisual tables={parsedTables} />
      </motion.div>
    </Card>
  )
}

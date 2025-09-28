import { useState } from 'react'
import { motion } from 'framer-motion'
import { CarePlanForm, type CarePlanFormData } from './components/CarePlanForm'
import { CarePlanDisplay } from './components/CarePlanDisplay'
import { ToastContainer } from './components/Toast'
import { ProgressBar } from './components/ProgressBar'
import { generateCarePlan } from './lib/openai'
import { useToast } from './hooks/useToast'

function App() {
  const [carePlan, setCarePlan] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const { toasts, showToast, removeToast } = useToast()

  const handleGenerateCarePlan = async (formData: CarePlanFormData) => {
    setLoading(true)
    setProgress(0)
    
    const australianGPPrompt = `Act as an experienced Australian General Practitioner creating a GP Chronic Condition Management Plan (GPCCMP) under the current MBS guidelines (effective from July 1, 2025).

I will provide you with a list of the patient's chronic conditions.

IMPORTANT: Please provide your response as a plain text, fixed-width layout that can be copied directly into a word processor.

Generate the following structured output with clear formatting:

📋 Table 1: GP Chronic Condition Management Plan
Format this as a structured text table with four columns.

Column 1: Patient problems / needs / relevant conditions 
Column 2: Goals – changes to be achieved
Column 3: Required treatments and services including patient actions 
Column 4: Arrangements for treatments/services (when, who, frequency)

For each condition, provide:
Condition 1: [condition name] | [SMART goal with timeframe] | [planned interventions, services, lifestyle advice, patient actions] | [referrals, follow-up schedule, frequency]

Table 1 Requirements:
- Each goal must be SMART (Specific, Measurable, Achievable, Relevant, Time-bound) with clear 3-6 month timeframes.
- Include evidence-based interventions appropriate to each condition.
- Specify relevant lifestyle modifications and clear patient responsibilities.
- Include appropriate allied health referrals (physiotherapy, dietitian, podiatry, etc.).
- Add specific review and monitoring schedules in the 'Arrangements' column.
- Use professional medical terminology appropriate for MBS documentation.
- Keep each entry concise but comprehensive for clinical practice.
- Do not include specific contact details - only provider types and frequencies.

📋 Table 2: Allied Health Professional Arrangements
Format this as a structured text table with three columns.

Column 1: Goals – changes to be achieved 
Column 2: Required treatments and services including patient actions 
Column 3: Arrangements for treatments/services (when, who, frequency)

Provide up to 5 allied health goals:
[SMART allied health goal] | [specific interventions and patient actions] | [provider type, frequency, duration]

Table 2 Requirements:
- Extract and prioritize the most clinically relevant allied health goals from the conditions provided.
- Each goal must be SMART, condition-specific, and measurable.
- Include both professional interventions and clear patient responsibilities.
- Specify recommended frequency (e.g., "Weekly for 6 weeks, then fortnightly").
- Include appropriate allied health disciplines based on evidence-based guidelines.
- Leave unused entries empty if fewer than 5 goals are clinically appropriate.
- Ensure content aligns with MBS allied health referral requirements.
- Do not include specific contact details - only provider types and frequencies.

Text Output Format Requirements:
- IMPORTANT: Output the final tables using a fixed-width plain text layout that fits an A4 page in portrait orientation (approximately 80-90 characters wide).
- Use '|' as column dividers and '---' for the line separating the header from the table rows.
- Keep the table strictly left-aligned.
- Manually wrap longer text onto a new line within the cell to keep columns from expanding too wide (aim for 30-35 characters max per column).
- Do NOT use nested bullet points or any indentation inside cells. Use simple new lines for lists.
- Limit the content of each cell to a maximum of 3-5 short lines.
- The final output must be a plain text version that can be copied directly into a word processor without layout distortion.
- Include document header: "GP Chronic Condition Management Plan - [Date]"
- Add footer with: "Generated under MBS Guidelines effective July 1, 2025"

Clinical Standards:
- Ensure all content complies with current Australian clinical practice guidelines.
- Include appropriate safety netting and red flag monitoring where relevant.
- Use evidence-based interventions and realistic timeframes.
- Prioritize clinically significant and achievable interventions.
- Maintain professional medical documentation standards.
- Focus on provider types and service frequencies rather than specific contact details.

Please provide the completed plan in structured text format for easy copying.

My conditions are: [insert your conditions here]`

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90))
      }, 200)

      const conditions = formData.conditions.map(c => c.value)
      const result = await generateCarePlan({
        conditions,
        treatmentGoals: formData.treatmentGoals,
        systemPrompt: australianGPPrompt,
      })

      clearInterval(progressInterval)
      setProgress(100)
      setCarePlan(result)
      showToast('success', 'GPCCMP care plan generated successfully')
    } catch (error: any) {
      showToast('error', error.message || 'Failed to generate care plan')
    } finally {
      setLoading(false)
      setTimeout(() => setProgress(0), 1000)
    }
  }

  const title = "GPCCM Generator";
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.2,
      },
    },
  };
  const letterVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
      },
    },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <motion.header
          className="text-center mb-12"
        >
          <motion.h1
            className="font-serif text-5xl font-medium text-gray-800 flex justify-center overflow-hidden py-2"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            aria-label={title}
          >
            {title.split("").map((char, index) => (
              <motion.span
                key={`${char}-${index}`}
                variants={letterVariants}
                className="inline-block"
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </motion.h1>
        </motion.header>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 max-w-4xl mx-auto"
          >
            <ProgressBar progress={progress} />
            <p className="text-center text-sm text-gray-600 mt-2">
              Generating your GPCCMP care plan...
            </p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 gap-12 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <CarePlanForm onSubmit={handleGenerateCarePlan} loading={loading} />
          </motion.div>

          {carePlan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <CarePlanDisplay
                content={carePlan}
              />
            </motion.div>
          )}
        </div>
      </div>

      <ToastContainer toasts={toasts} onClose={removeToast} />
    </div>
  )
}

export default App

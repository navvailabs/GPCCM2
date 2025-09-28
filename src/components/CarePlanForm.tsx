import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Plus, Trash2 } from 'lucide-react'
import { Card } from './Card'
import { Input } from './Input'
import { Textarea } from './Textarea'
import { Button } from './Button'

export interface CarePlanFormData {
  conditions: { value: string }[]
  treatmentGoals: string
}

interface CarePlanFormProps {
  onSubmit: (data: CarePlanFormData) => void
  loading?: boolean
}

export function CarePlanForm({ onSubmit, loading = false }: CarePlanFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues
  } = useForm<CarePlanFormData>({
    defaultValues: {
      conditions: [{ value: '' }],
      treatmentGoals: ''
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'conditions'
  })

  const watchedGoals = useWatch({
    control,
    name: "treatmentGoals",
    defaultValue: ""
  });

  const handleExampleClick = (condition: string) => {
    const currentConditions = getValues('conditions')
    const firstEmptyIndex = currentConditions.findIndex(field => field.value.trim() === '')

    if (firstEmptyIndex !== -1) {
      setValue(`conditions.${firstEmptyIndex}.value`, condition, { shouldValidate: true, shouldDirty: true })
    } else if (currentConditions.length < 6) {
      append({ value: condition })
    }
  }

  const handleGoalExampleClick = (goal: string) => {
    const currentGoals = getValues('treatmentGoals').trim();
    if (currentGoals.includes(goal)) return;

    const newGoals = currentGoals
      ? `${currentGoals}\n• ${goal}`
      : `• ${goal}`;
    
    setValue('treatmentGoals', newGoals, { shouldValidate: true, shouldDirty: true });
  };

  const handleFormSubmit = (data: CarePlanFormData) => {
    const filteredData = {
      ...data,
      conditions: data.conditions.filter(condition => condition.value.trim() !== '')
    }
    onSubmit(filteredData)
  }

  const exampleConditions = [
    'Hypertension',
    'Type 2 Diabetes Mellitus',
    'Chronic Lower Back Pain',
    'Chronic Obstructive Pulmonary Disease (COPD)',
    'Osteoarthritis of the knee',
    'Depression',
    'Chronic Heart Failure',
    'Atrial Fibrillation'
  ]

  const exampleGoals = [
    'Maintain HbA1c <7% within 3 months',
    'Prevent hypoglycaemia',
    'Reduce cardiovascular risk',
    'Achieve 5–10% weight loss over 6 months'
  ];

  const currentConditionValues = fields.map(field => field.value.toLowerCase().trim());

  return (
    <Card className="w-full">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        <div>
          <label className="block text-lg font-serif font-medium text-gray-800 mb-4">
            Chronic Conditions <span className="text-red-500">*</span>
          </label>
          
          <div className="mb-4 p-4 bg-slate-50 rounded-xl">
            <p className="text-sm font-medium text-gray-700 mb-2">Click to add common examples:</p>
            <div className="flex flex-wrap gap-2">
              {exampleConditions.map((condition, index) => {
                const isAdded = currentConditionValues.includes(condition.toLowerCase().trim())
                return (
                  <button
                    type="button"
                    key={index}
                    onClick={() => handleExampleClick(condition)}
                    disabled={isAdded}
                    className={`inline-block px-3 py-1.5 border rounded-lg text-xs transition-all ${
                      isAdded
                        ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700'
                    }`}
                  >
                    {condition}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex gap-2"
              >
                <div className="flex-1">
                  <Input
                    {...register(`conditions.${index}.value`, {
                      required: index === 0 ? 'At least one chronic condition is required' : false
                    })}
                    placeholder={`Chronic condition ${index + 1} (e.g., ${exampleConditions[index % exampleConditions.length]})`}
                    error={errors.conditions?.[index]?.value?.message}
                  />
                </div>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => remove(index)}
                    className="flex-shrink-0 px-3"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ value: '' })}
            className="mt-3"
            disabled={fields.length >= 6}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Another Condition {fields.length >= 6 && '(Max 6)'}
          </Button>
        </div>

        <div>
          <Textarea
            {...register('treatmentGoals', {
              required: 'Treatment goals are required'
            })}
            label="Treatment Goals & Patient Objectives"
            labelClassName="text-lg font-serif font-medium text-gray-800"
            placeholder="Describe specific treatment objectives, desired health outcomes, and patient-centered goals..."
            rows={4}
            error={errors.treatmentGoals?.message}
          />
          <div className="mt-4 p-4 bg-slate-50 rounded-xl">
            <p className="text-sm font-medium text-gray-700 mb-2">Click to add example goals:</p>
            <div className="flex flex-wrap gap-2">
              {exampleGoals.map((goal, index) => {
                const isAdded = watchedGoals?.includes(goal);
                return (
                  <button
                    type="button"
                    key={index}
                    onClick={() => handleGoalExampleClick(goal)}
                    disabled={!!isAdded}
                    className={`inline-block px-3 py-1.5 border rounded-lg text-xs transition-all ${
                      isAdded
                        ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700'
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <Button
          type="submit"
          variant="premium"
          size="lg"
          loading={loading}
          className="w-full"
          disabled={loading}
        >
          {loading ? 'Generating...' : 'Generate Care Plan'}
        </Button>
      </form>
    </Card>
  )
}

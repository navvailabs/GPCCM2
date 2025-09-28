import { supabase } from './supabase'

export interface GenerateCarePlanParams {
  conditions: string[]
  treatmentGoals: string
  systemPrompt: string
}

export async function generateCarePlan({
  conditions,
  treatmentGoals,
  systemPrompt,
}: GenerateCarePlanParams): Promise<string> {
  const { data, error } = await supabase.functions.invoke('generate-care-plan', {
    body: { conditions, treatmentGoals, systemPrompt },
  })

  if (error) {
    throw new Error(`Supabase function error: ${error.message}`)
  }

  if (data.error) {
    throw new Error(`OpenAI API error: ${data.error}`)
  }

  return data.content || 'No care plan generated'
}

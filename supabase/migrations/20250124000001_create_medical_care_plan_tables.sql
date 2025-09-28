/*
# Medical Care Plan Generator Database Schema
This creates the necessary tables for storing API configurations and medical prompts for the care plan generator.

## Query Description: 
Creates tables for storing OpenAI API configurations and medical prompts with proper relationships and security policies. This is a foundational setup with no data loss risk.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- api_configurations: stores OpenAI API settings per user
- medical_prompts: stores system prompts for care plan generation
- Both tables include RLS policies for user data isolation

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes
- Auth Requirements: Users can only access their own data

## Performance Impact:
- Indexes: Primary keys and user_id indexes added
- Triggers: None required
- Estimated Impact: Minimal, standard table creation
*/

-- Create api_configurations table
CREATE TABLE IF NOT EXISTS public.api_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    openai_api_key TEXT NOT NULL,
    model_name TEXT DEFAULT 'gpt-4o-mini' NOT NULL,
    max_tokens INTEGER DEFAULT 2000 NOT NULL,
    temperature DECIMAL(3,2) DEFAULT 0.7 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create medical_prompts table
CREATE TABLE IF NOT EXISTS public.medical_prompts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.api_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_prompts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for api_configurations
CREATE POLICY "Users can view own API configurations" ON public.api_configurations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own API configurations" ON public.api_configurations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own API configurations" ON public.api_configurations
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own API configurations" ON public.api_configurations
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for medical_prompts
CREATE POLICY "Users can view own prompts and default prompts" ON public.medical_prompts
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own prompts" ON public.medical_prompts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own prompts" ON public.medical_prompts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own prompts" ON public.medical_prompts
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_api_configurations_user_id ON public.api_configurations(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_prompts_user_id ON public.medical_prompts(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_prompts_is_default ON public.medical_prompts(is_default);

-- Insert the default Australian GP medical prompt
INSERT INTO public.medical_prompts (user_id, name, system_prompt, is_default) VALUES 
(NULL, 'Australian GP Chronic Condition Management Plan', 
'Act as an experienced Australian General Practitioner creating a GP Chronic Condition Management Plan (GPCCMP) under the current MBS guidelines (effective from July 1, 2025).

I will provide you with a list of the patient''s chronic conditions.

IMPORTANT: Please provide your response as structured text output with the completed tables in a clear, readable format that I can copy and paste.

Generate the following structured output with clear formatting:

📋 Table 1: GP Chronic Condition Management Plan
Format this as a structured text table with four columns:

Column 1: Patient problems / needs / relevant conditions 
Column 2: Goals – changes to be achieved
Column 3: Required treatments and services including patient actions 
Column 4: Arrangements for treatments/services (when, who, frequency)

For each condition, provide:

Condition 1: [condition name] | [SMART goal with timeframe] | [planned interventions, services, lifestyle advice, patient actions] | [referrals, follow-up schedule, frequency]

Condition 2: [condition name] | [SMART goal with timeframe] | [planned interventions, services, lifestyle advice, patient actions] | [referrals, follow-up schedule, frequency]

Condition 3: [condition name] | [SMART goal with timeframe] | [planned interventions, services, lifestyle advice, patient actions] | [referrals, follow-up schedule, frequency]

Table 1 Requirements:
• Each goal must be SMART (Specific, Measurable, Achievable, Relevant, Time-bound) with clear 3-6 month timeframes
• Include evidence-based interventions appropriate to each condition
• Specify relevant lifestyle modifications and clear patient responsibilities
• Include appropriate allied health referrals (physiotherapy, dietitian, podiatry, etc.)
• Add specific review and monitoring schedules in the ''Arrangements'' column
• Use professional medical terminology appropriate for MBS documentation
• Keep each entry concise but comprehensive for clinical practice
• Do not include specific contact details - only provider types and frequencies

📋 Table 2: Allied Health Professional Arrangements
Format this as a structured text table with three columns:

Column 1: Goals – changes to be achieved 
Column 2: Required treatments and services including patient actions 
Column 3: Arrangements for treatments/services (when, who, frequency)

Provide up to 5 allied health goals:

[SMART allied health goal] | [specific interventions and patient actions] | [provider type, frequency, duration]

[SMART allied health goal] | [specific interventions and patient actions] | [provider type, frequency, duration]

[SMART allied health goal] | [specific interventions and patient actions] | [provider type, frequency, duration]

[SMART allied health goal] | [specific interventions and patient actions] | [provider type, frequency, duration]

[SMART allied health goal] | [specific interventions and patient actions] | [provider type, frequency, duration]

Table 2 Requirements:
• Extract and prioritize the most clinically relevant allied health goals from the conditions provided
• Each goal must be SMART, condition-specific, and measurable
• Include both professional interventions and clear patient responsibilities
• Specify recommended frequency (e.g., "Weekly for 6 weeks, then fortnightly")
• Include appropriate allied health disciplines based on evidence-based guidelines
• Leave unused entries empty if fewer than 5 goals are clinically appropriate
• Ensure content aligns with MBS allied health referral requirements
• Do not include specific contact details - only provider types and frequencies

Text Output Format Requirements:
• Provide the completed content in clear, structured text format
• Use clear headings and separators between sections
• Format tables using pipe separators (|) or clear indentation
• Use consistent formatting for easy copying and pasting
• Include document header: "GP Chronic Condition Management Plan - [Date]"
• Add footer with: "Generated under MBS Guidelines effective July 1, 2025"

Clinical Standards:
• Ensure all content complies with current Australian clinical practice guidelines
• Include appropriate safety netting and red flag monitoring where relevant
• Use evidence-based interventions and realistic timeframes
• Prioritize clinically significant and achievable interventions
• Maintain professional medical documentation standards
• Focus on provider types and service frequencies rather than specific contact details

Please provide the completed plan in structured text format for easy copying.',
true)
ON CONFLICT DO NOTHING;

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_api_configurations_updated_at 
    BEFORE UPDATE ON public.api_configurations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_prompts_updated_at 
    BEFORE UPDATE ON public.medical_prompts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

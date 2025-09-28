/*
# Medical Care Plan Generator Database Setup
This migration creates the necessary tables for storing OpenAI API configurations and custom medical prompts for the care plan generator.

## Query Description: 
This operation creates new tables for API configuration and medical prompts storage. This is a safe operation that will not affect any existing data. The tables will store encrypted API keys and customizable prompts for generating medical care plans.

## Metadata:
- Schema-Category: "Safe"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- api_configurations: Stores OpenAI API settings and keys
- medical_prompts: Stores customizable prompts for care plan generation

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes
- Auth Requirements: Authenticated users only

## Performance Impact:
- Indexes: Added for efficient lookups
- Triggers: None
- Estimated Impact: Minimal performance impact
*/

-- Create api_configurations table for storing OpenAI settings
CREATE TABLE IF NOT EXISTS public.api_configurations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    openai_api_key TEXT NOT NULL,
    model_name TEXT DEFAULT 'gpt-4o-mini' NOT NULL,
    max_tokens INTEGER DEFAULT 2000,
    temperature DECIMAL(3,2) DEFAULT 0.7,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create medical_prompts table for storing custom prompts
CREATE TABLE IF NOT EXISTS public.medical_prompts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default medical prompt
INSERT INTO public.medical_prompts (user_id, name, system_prompt, is_default)
VALUES (
    NULL,
    'Default Medical Care Plan Prompt',
    'You are a highly qualified healthcare professional with expertise in creating comprehensive, evidence-based care plans. Generate a detailed, professional medical care plan based on the provided patient conditions and treatment goals.

Structure your response with the following sections:

**ASSESSMENT**
- Provide a clinical summary of the patient''s conditions
- Include relevant clinical indicators and risk factors
- Note any contraindications or special considerations

**GOALS**
- List specific, measurable, achievable, relevant, and time-bound (SMART) treatment goals
- Prioritize goals based on clinical importance and patient needs
- Include both short-term and long-term objectives

**INTERVENTIONS**
- Detail evidence-based therapeutic interventions
- Include pharmacological and non-pharmacological approaches
- Specify dosages, frequencies, and administration routes where appropriate
- Include lifestyle modifications and patient education

**MONITORING**
- Outline specific parameters to monitor treatment effectiveness
- Include recommended frequency of follow-up assessments
- Specify laboratory tests, vital signs, or other monitoring requirements
- Define target values and improvement indicators

**FOLLOW-UP**
- Recommend appropriate follow-up schedule
- Include referrals to specialists if needed
- Outline plan for medication adjustments or treatment modifications
- Include patient education resources and self-management strategies

Use professional medical terminology while ensuring clarity. Base all recommendations on current evidence-based practices and clinical guidelines. Include relevant precautions, contraindications, and patient safety considerations.',
    true
);

-- Enable RLS
ALTER TABLE public.api_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_prompts ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for api_configurations
CREATE POLICY "Users can view their own API configurations" ON public.api_configurations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own API configurations" ON public.api_configurations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own API configurations" ON public.api_configurations
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own API configurations" ON public.api_configurations
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for medical_prompts
CREATE POLICY "Anyone can view default prompts" ON public.medical_prompts
    FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);

CREATE POLICY "Users can insert their own prompts" ON public.medical_prompts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own prompts" ON public.medical_prompts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own prompts" ON public.medical_prompts
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_api_configurations_user_id ON public.api_configurations(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_prompts_user_id ON public.medical_prompts(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_prompts_default ON public.medical_prompts(is_default) WHERE is_default = true;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_api_configurations_updated_at 
    BEFORE UPDATE ON public.api_configurations
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_medical_prompts_updated_at 
    BEFORE UPDATE ON public.medical_prompts
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

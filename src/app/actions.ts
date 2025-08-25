
'use server'

import { suggestArchitecture, type SuggestArchitectureOutput } from '@/ai/flows/suggest-architecture'

export async function generateArchitecture(
  projectName: string,
  framework: string
): Promise<{ architecture?: string; error?: string }> {
  if (!projectName || typeof projectName !== 'string' || projectName.trim().length === 0) {
    return { error: 'Project name is required.' }
  }
  if (!framework || typeof framework !== 'string' || framework.trim().length === 0) {
    return { error: 'Framework is required.' }
  }
  try {
    const result: SuggestArchitectureOutput = await suggestArchitecture({ projectName, framework })
    if (!result.suggestedArchitecture) {
      return { error: 'AI failed to generate a structure. Please try a different name.' }
    }
    return { architecture: result.suggestedArchitecture }
  } catch (e) {
    console.error(e)
    return { error: 'An unexpected error occurred. Please try again later.' }
  }
}

import { isResumeContent, type ResumeContent } from '../data/resume'
import { supabase } from './supabase'

function throwOnDatabaseError(error: { code?: string; message: string } | null) {
  if (!error) return
  if (error.code === 'PGRST205' || error.code === '42P01') {
    throw new Error('Supabase table "portfolio_content" was not found. Run supabase/schema.sql in the Supabase SQL Editor.')
  }
  throw error
}

export async function getPublishedResume(): Promise<ResumeContent | null> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data, error } = await supabase
    .from('portfolio_content')
    .select('content')
    .eq('is_published', true)
    .limit(1)
    .maybeSingle()

  throwOnDatabaseError(error)
  if (!data) return null
  if (!isResumeContent(data.content)) {
    throw new Error('The published resume data has an invalid shape. Update it from the /admin editor.')
  }

  return data.content
}

export async function getOwnedResume(ownerId: string): Promise<{ content: ResumeContent; isPublished: boolean } | null> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data, error } = await supabase
    .from('portfolio_content')
    .select('content, is_published')
    .eq('owner_id', ownerId)
    .maybeSingle()

  throwOnDatabaseError(error)
  if (!data) return null
  if (!isResumeContent(data.content)) {
    throw new Error('Saved resume data has an invalid shape. Replace it with valid resume JSON.')
  }

  return { content: data.content, isPublished: data.is_published }
}

export async function saveOwnedResume(ownerId: string, content: ResumeContent, isPublished: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const { error } = await supabase.from('portfolio_content').upsert({
    owner_id: ownerId,
    content,
    is_published: isPublished,
    updated_at: new Date().toISOString(),
  })

  throwOnDatabaseError(error)
}

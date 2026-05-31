'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { TrackerType } from '@/lib/types'

export async function getTrackers() {
  const { data, error } = await supabase
    .from('trackers')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createTracker(formData: FormData) {
  const name = formData.get('name') as string
  const type = formData.get('type') as TrackerType
  const goal_value = formData.get('goal_value')
    ? Number(formData.get('goal_value'))
    : null
  const unit = (formData.get('unit') as string) || null

  if (!name || !type) {
    throw new Error('Name and type are required')
  }

  const { error } = await supabase.from('trackers').insert({
    name: name.trim(),
    type,
    goal_value,
    unit: unit?.trim() || null,
  })

  if (error) throw new Error(error.message)

  revalidatePath('/')
  redirect('/')
}

export async function updateTracker(id: string, formData: FormData) {
  const name = formData.get('name') as string
  const goal_value = formData.get('goal_value')
    ? Number(formData.get('goal_value'))
    : null
  const unit = (formData.get('unit') as string) || null

  if (!name) throw new Error('Name is required')

  const { error } = await supabase
    .from('trackers')
    .update({
      name: name.trim(),
      goal_value,
      unit: unit?.trim() || null,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath(`/trackers/${id}`)
  revalidatePath('/')
  redirect(`/trackers/${id}`)
}

export async function deleteTracker(id: string) {
  const { error } = await supabase.from('trackers').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/')
  redirect('/')
}

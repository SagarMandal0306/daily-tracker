'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { TrackerEntry } from '@/lib/types'

export async function getEntriesForTracker(trackerId: string): Promise<TrackerEntry[]> {
  const { data, error } = await supabase
    .from('tracker_entries')
    .select('*')
    .eq('tracker_id', trackerId)
    .order('entry_date', { ascending: false })

  if (error) throw new Error(error.message)
  return (data as TrackerEntry[]) ?? []
}

export async function addEntry(trackerId: string, formData: FormData) {
  const rawValue = formData.get('value')
  const note = (formData.get('note') as string) || null
  const entry_date =
    (formData.get('entry_date') as string) ||
    new Date().toISOString().split('T')[0]

  const value = rawValue !== null ? Number(rawValue) : 1

  // Check if an entry already exists for this tracker and date
  const { data: existingEntry, error: fetchError } = await supabase
    .from('tracker_entries')
    .select('id')
    .eq('tracker_id', trackerId)
    .eq('entry_date', entry_date)
    .single()

  if (fetchError && fetchError.code !== 'PGRST116') {
    // PGRST116 means no rows returned, which is fine
    throw new Error(fetchError.message)
  }

  if (existingEntry) {
    // Update existing entry
    const { error } = await supabase
      .from('tracker_entries')
      .update({
        value,
        note: note?.trim() || null,
      })
      .eq('id', existingEntry.id)

    if (error) throw new Error(error.message)
  } else {
    // Insert new entry
    const { error } = await supabase.from('tracker_entries').insert({
      tracker_id: trackerId,
      value,
      note: note?.trim() || null,
      entry_date,
    })

    if (error) throw new Error(error.message)
  }

  revalidatePath(`/trackers/${trackerId}`)
  revalidatePath('/')
  redirect(`/trackers/${trackerId}`)
}

export async function deleteEntry(entryId: string, trackerId: string) {
  const { error } = await supabase
    .from('tracker_entries')
    .delete()
    .eq('id', entryId)

  if (error) throw new Error(error.message)

  revalidatePath(`/trackers/${trackerId}`)
  revalidatePath('/')
}

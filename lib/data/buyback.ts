import 'server-only'

import { createClient } from '@/lib/supabase/server'
import { oldFittingName, type Buyback, type BuybackStatus } from '@/lib/services/buyback'

/** Every buyback offer of a job, newest first. RLS: Super Admin, executives and the customer (BR-BB1). */
export async function loadBuybacks(jobId: string): Promise<Buyback[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('buybacks')
    .select('id, status, note, answered_at, answer_source, answer_note, collected_on, settled_on, settlement_reference, cancel_reason, created_at, items:buyback_items(qty, unit_value, collected_qty, quotation_line_id, line:quotation_lines(unit_label, description))')
    .eq('job_id', jobId).order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map(({ items, ...b }) => ({
    ...b, status: b.status as BuybackStatus, answer_source: b.answer_source as Buyback['answer_source'],
    items: items.map((i) => {
      const line = i.line as unknown as { unit_label: string | null; description: string } | null
      return { line_id: i.quotation_line_id, unit_label: line?.unit_label ?? null, description: oldFittingName(line?.description ?? 'Old fitting'), qty: Number(i.qty), unit_value: String(i.unit_value), collected_qty: i.collected_qty === null ? null : Number(i.collected_qty) }
    }).sort((x, y) => (x.unit_label ?? '').localeCompare(y.unit_label ?? '', 'en', { numeric: true })),
  }))
}

export type ReplacedLine = { id: string; unit_label: string | null; description: string; qty: number }

/** The fittings this job replaces: the only ones that can be bought back. */
export async function loadReplacedLines(quotationId: string): Promise<ReplacedLine[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('quotation_lines').select('id, unit_label, description, qty, work:work_types!inner(code)')
    .eq('quotation_id', quotationId).eq('kind', 'work').eq('work.code', 'replace_eurobrass').order('sort_order')
  if (error) throw error
  return (data ?? []).map((l) => ({ id: l.id, unit_label: l.unit_label, description: oldFittingName(l.description), qty: Number(l.qty) }))
}

export async function loadSalvageItems(): Promise<{ id: string; name: string }[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('stock_items').select('id, name').eq('category', 'salvage').eq('is_active', true).order('name')
  return data ?? []
}

/** What whoever runs the job brings back. No amounts. */
export async function loadBuybackToCollect(jobId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyback_to_collect', { p_job: jobId })
  if (error) throw error
  return ((data ?? []) as { unit_label: string; description: string; qty: number }[]).map((i) => ({ ...i, description: oldFittingName(i.description) }))
}

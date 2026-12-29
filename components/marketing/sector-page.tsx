import { CalendarRange, ClipboardCheck, Cog } from 'lucide-react'
import Link from 'next/link'
import { IconCircle } from '@/components/patterns'
import { Button } from '@/components/ui/button'
import { EnquiryForm } from '@/components/marketing/enquiry-form'
import { EnquirySection } from '@/components/marketing/enquiry-section'
import { PageHero, Section, SectionHeading, Steps } from '@/components/marketing/sections'
import type { Sector } from '@/lib/content/sectors'
import { PRIMARY_CTA } from '@/lib/constants/site'
import { getEnquiryContext } from '@/lib/data/website'

const ICONS = [CalendarRange, Cog, ClipboardCheck]

/** CR-002 D37 — one page per sector: the problem in their terms, how the work is planned, a form that says who is asking. */
export async function SectorPage({ s }: { s: Sector }) {
  const { cities, notice } = await getEnquiryContext()
  return (
    <>
      <PageHero image={s.image} breadcrumbs={[{ name: s.crumb, href: s.path }]} eyebrow={s.crumb} title={s.title} intro={s.intro}
        actions={<div className="mt-8"><Button asChild size="lg" className="text-base"><Link href="#enquiry">{PRIMARY_CTA}</Link></Button></div>} />
      <Section labelledBy="problem">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <SectionHeading id="problem" title={s.problemTitle} />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-ink">{s.problem.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
          <div className="grid gap-4">
            {s.points.map(({ t, b }, i) => (
              <div key={t} className="flex gap-4 rounded-xl border border-line bg-white p-5 shadow-card">
                <IconCircle icon={ICONS[i]!} />
                <div><p className="font-semibold text-ink">{t}</p><p className="mt-0.5 text-[15px] text-muted-ink">{b}</p></div>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section tone="surface" labelledBy="plan">
        <SectionHeading id="plan" title={s.planTitle} intro={s.planIntro} />
        <div className="mt-12"><Steps steps={s.steps} /></div>
        <p className="mt-10 max-w-3xl text-[15px] text-muted-ink">
          Your own team dismantles and refits the fittings, or our team does it as a Full service, available in selected areas. <Link href="/process" className="font-medium text-redux-blue hover:underline">See the whole process</Link>.
        </p>
      </Section>
      <EnquirySection headingId="sector-enquiry" eyebrow="Enquiry" whatsappFrom={s.path} image={s.image} title={s.enquiryTitle} intro={s.enquiryIntro}>
        <EnquiryForm cities={cities} noticeVersion={notice?.version ?? null} defaultKind="business" lockKind kinds={['business']} segment={s.segment} organisationLabel={s.organisationLabel} />
      </EnquirySection>
    </>
  )
}

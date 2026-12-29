import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Info } from 'lucide-react'
import { EnquiryForm } from '@/components/marketing/enquiry-form'
import { EnquirySection } from '@/components/marketing/enquiry-section'
import { Breadcrumbs, Container } from '@/components/marketing/sections'
import { pageMetadata } from '@/lib/constants/site'
import { getEnquiryContext } from '@/lib/data/website'

export const metadata: Metadata = pageMetadata({
  title: 'New installations',
  description: 'REDUX restores the bathroom fittings you already have. If you need new fittings, for a new or stripped-out bathroom, send an enquiry here.',
  path: '/new-installations',
})

// CR-002 M5 / D37 — linked in the footer only. It opens by saying what REDUX is, so nobody takes it for a shop.
export default async function NewInstallationsPage() {
  const { cities, notice } = await getEnquiryContext()
  return (
    <>
      <Container className="py-10 sm:py-14">
        <Breadcrumbs items={[{ name: 'New installations', href: '/new-installations' }]} tone="white" />
        <div className="mt-6 flex max-w-3xl items-start gap-4 rounded-2xl bg-pale p-6">
          <Info className="mt-1 size-6 shrink-0 text-redux-blue" aria-hidden />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">REDUX is a service company. We restore the fittings you already have.</h1>
            <p className="mt-3 text-[16px] leading-relaxed text-ink">This page is only for people who need new fittings: a new bathroom, or one where nothing is left to restore.</p>
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold text-redux-blue">
              <Link href="/book-assessment" className="inline-flex items-center gap-1 hover:underline">I have fittings to restore <ArrowRight className="size-4" aria-hidden /></Link>
              <Link href="/products" className="inline-flex items-center gap-1 hover:underline">See the Eurobrass products <ArrowRight className="size-4" aria-hidden /></Link>
            </p>
          </div>
        </div>
      </Container>
      <EnquirySection headingId="new-enquiry" eyebrow="New installations" whatsappFrom="/new-installations" image="/site/hero/hero-products.jpg"
        title="Tell us what you need." intro="How many bathrooms, which fittings, and by when."
        steps={[
          { title: 'We call within 2 working hours', body: 'To understand the bathrooms, the fittings and your dates.' },
          { title: 'We check what suits', body: 'If any existing fittings are worth restoring, we say so.' },
          { title: 'You hear what is possible', body: 'What can be supplied, and who would install it.' },
        ]}>
        <EnquiryForm cities={cities} noticeVersion={notice?.version ?? null} kinds={['home', 'hotel', 'business', 'dealer']} newInstallation />
      </EnquirySection>
    </>
  )
}

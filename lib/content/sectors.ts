import type { FormSegment } from '@/lib/validators/enquiry'

// CR-002 phase 4 (D37) — /hospitals and /institutions. Awaiting REDUX's review. No claim about hygiene,
// infection control, water savings or compliance, and no client named, without a source or permission.
export type Sector = {
  segment: FormSegment; path: string; crumb: string; image: string; metaTitle: string; metaDescription: string
  title: string; intro: string; problemTitle: string; problem: string[]; points: { t: string; b: string }[]
  planTitle: string; planIntro: string; steps: { title: string; body: string }[]
  organisationLabel: string; enquiryTitle: string; enquiryIntro: string
}

export const HOSPITALS: Sector = {
  segment: 'hospital', path: '/hospitals', crumb: 'For hospitals', image: '/site/hero/hero-assessment.jpg',
  metaTitle: 'Bathroom fittings restoration for hospitals',
  metaDescription: 'Restore taps, mixers and showers in hospital washrooms and patient bathrooms, in small groups around the areas you can release. Free assessment first.',
  title: 'Restore washroom fittings, a few rooms at a time.',
  intro: 'REDUX records every tap, mixer and shower, restores what can be restored, and replaces only what cannot. The work follows the rooms your team can release.',
  problemTitle: 'Fittings in constant use, and rooms that are hard to close.',
  problem: [
    'Hospital taps are used day and night. Internal parts wear, handles stiffen and finishes scale, and the same washroom comes back on the maintenance list.',
    'Replacing everything means closing rooms that patients need. Restoring the fittings you have lets the work be split into small groups.',
  ],
  points: [
    { t: 'Planned around occupancy', b: 'Your team decides which rooms can be released, and when. We plan to those dates.' },
    { t: 'Off-site restoration', b: 'Stripping, polishing and plating happen at the Eurobrass factory, not in your building.' },
    { t: 'A record for every fitting', b: 'Type, brand, condition and four photographs, room by room, for your maintenance file.' },
  ],
  planTitle: 'Start small, then widen', planIntro: 'One bathroom shows the result, the time it takes and the cost before you commit to more.',
  steps: [
    { title: 'Free assessment', body: 'We record each fitting with your facilities team, at times that suit the ward. You receive three prices per fitting: restore, replace with Eurobrass, or replace at market.' },
    { title: 'A pilot bathroom', body: 'One bathroom, agreed work, agreed dates. Judge the function and the finish for yourself.' },
    { title: 'Small batches', body: 'The rest follows in groups of rooms, on the dates you release them.' },
  ],
  organisationLabel: 'Hospital name', enquiryTitle: 'Tell us about your building.',
  enquiryIntro: 'Which washrooms trouble your team most? We review representative fittings with you, then say whether a pilot is suitable.',
}

export const INSTITUTIONS: Sector = {
  segment: 'institution', path: '/institutions', crumb: 'For institutions', image: '/site/hero/hero-process.jpg',
  metaTitle: 'Bathroom fittings restoration for schools, universities and hostels',
  metaDescription: 'Plan washroom fittings into your annual shutdown: a free assessment in term time, restoration while the building is empty, and pressure-tested fittings back before students return.',
  title: 'Put your washroom fittings into the annual shutdown.',
  intro: 'For schools, universities and hostels. We assess during term, restore while the building is empty, and return the fittings pressure-tested before it fills again.',
  problemTitle: 'A few weeks a year when the washrooms are free.',
  problem: [
    'Hostel and school washrooms take heavy use for months, and repairs wait for the holidays. By then there is little time left to find out what each tap needs.',
    'If the assessment is done beforehand, the shutdown can be spent on the work itself.',
  ],
  points: [
    { t: 'Assess in term time', b: 'Recording the fittings does not take a washroom out of use, so the scope and price are settled before the holidays.' },
    { t: 'Work in the shutdown', b: 'Dates are agreed with your estate team before anything is dismantled.' },
    { t: 'A list you can budget from', b: 'Three prices for every fitting, block by block, so work can be split across years.' },
  ],
  planTitle: 'Planned back from your reopening date', planIntro: 'Tell us when the building closes and when it must be ready. We say how much fits in between.',
  steps: [
    { title: 'Free assessment', body: 'Every fitting recorded and photographed, block by block, while the building is in use.' },
    { title: 'A pilot washroom', body: 'One washroom first, so you can judge the result and the time before the main shutdown.' },
    { title: 'The shutdown', body: 'The agreed blocks are collected, restored and returned on dates fixed in advance.' },
  ],
  organisationLabel: 'Institution name', enquiryTitle: 'When is your next shutdown?',
  enquiryIntro: 'Tell us the dates and roughly how many washrooms. We review representative fittings with you, then say what is realistic.',
}

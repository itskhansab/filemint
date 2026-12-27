import { useTranslation } from 'react-i18next'
import { InfoPage } from '../components/layout/InfoPage'

const credits = [
  ['Barry Marsh', 'Public Domain Mark 1.0', 'https://commons.wikimedia.org/wiki/File:Stunning_Westfjords,_Iceland_(48816583203).jpg', 'https://creativecommons.org/publicdomain/mark/1.0/'],
  ['Sanshiro KUBOTA', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Road_at_Vi%C3%B0arei%C3%B0i_-_Faroe_Islands_(50518168417).jpg', 'https://creativecommons.org/licenses/by/2.0/'],
  ['direct2Florist', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Florist_cutting_stems_with_floristry_scissors.jpg', 'https://creativecommons.org/licenses/by/2.0/'],
]

export default function TermsPage() {
  const { t } = useTranslation()
  const sections = [
    { id: 'acceptance', title: t('termsPage.acceptanceTitle'), text: t('termsPage.acceptanceText') },
    { id: 'use', title: t('termsPage.useTitle'), text: t('termsPage.useText') },
    { id: 'warranty', title: t('termsPage.warrantyTitle'), text: t('termsPage.warrantyText') },
    { id: 'liability', title: t('termsPage.liabilityTitle'), text: t('termsPage.liabilityText') },
    { id: 'changes', title: t('termsPage.changesTitle'), text: t('termsPage.changesText') },
    {
      id: 'photos',
      title: t('termsPage.photosTitle'),
      text: t('termsPage.photosText'),
      extra: (
        <ul className="mt-3 space-y-1" dir="ltr">
          {credits.map(([by, licence, page, terms]) => (
            <li key={page}>
              <a href={page} rel="noreferrer" className="underline">{by}</a>, Wikimedia Commons, <a href={terms} rel="noreferrer" className="underline">{licence}</a>, cropped
            </li>
          ))}
        </ul>
      ),
    },
    { id: 'contact', title: t('termsPage.contactTitle'), text: t('termsPage.contactText') },
  ]

  return (
    <InfoPage
      title={t('termsPage.title')}
      intro={t('termsPage.intro')}
      updated={t('termsPage.updated')}
      sections={sections}
    />
  )
}

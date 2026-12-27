import { useTranslation } from 'react-i18next'
import { InfoPage } from '../components/layout/InfoPage'

export default function TermsPage() {
  const { t } = useTranslation()
  const sections = [
    { id: 'acceptance', title: t('termsPage.acceptanceTitle'), text: t('termsPage.acceptanceText') },
    { id: 'use', title: t('termsPage.useTitle'), text: t('termsPage.useText') },
    { id: 'warranty', title: t('termsPage.warrantyTitle'), text: t('termsPage.warrantyText') },
    { id: 'liability', title: t('termsPage.liabilityTitle'), text: t('termsPage.liabilityText') },
    { id: 'changes', title: t('termsPage.changesTitle'), text: t('termsPage.changesText') },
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

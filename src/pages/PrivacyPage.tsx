import { useTranslation } from 'react-i18next'
import { InfoPage } from '../components/layout/InfoPage'

export default function PrivacyPage() {
  const { t } = useTranslation()
  const sections = [
    { id: 'local', title: t('privacyPage.localTitle'), text: t('privacyPage.localText') },
    { id: 'no-server', title: t('privacyPage.noServerTitle'), text: t('privacyPage.noServerText') },
    { id: 'cookies', title: t('privacyPage.storageTitle'), text: t('privacyPage.storageText') },
    { id: 'analytics', title: t('privacyPage.analyticsTitle'), text: t('privacyPage.analyticsText') },
    { id: 'pwa', title: t('privacyPage.pwaTitle'), text: t('privacyPage.pwaText') },
    { id: 'choices', title: t('privacyPage.choicesTitle'), text: t('privacyPage.choicesText') },
    { id: 'contact', title: t('privacyPage.contactTitle'), text: t('privacyPage.contactText') },
  ]

  return (
    <InfoPage
      title={t('privacyPage.title')}
      intro={t('privacyPage.intro')}
      updated={t('privacyPage.updated')}
      sections={sections}
    />
  )
}

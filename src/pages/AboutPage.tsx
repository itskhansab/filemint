import { useTranslation } from 'react-i18next'
import { InfoPage } from '../components/layout/InfoPage'

export default function AboutPage() {
  const { t } = useTranslation()
  const sections = [
    { id: 'why', title: t('aboutPage.whyTitle'), text: t('aboutPage.whyText') },
    { id: 'free', title: t('aboutPage.freeTitle'), text: t('aboutPage.freeText') },
    { id: 'honest', title: t('aboutPage.honestTitle'), text: t('aboutPage.honestText') },
    { id: 'global', title: t('aboutPage.globalTitle'), text: t('aboutPage.globalText') },
    { id: 'open', title: t('aboutPage.openTitle'), text: t('aboutPage.openText') },
    {
      id: 'contact',
      title: t('footer.contact'),
      text: t('privacyPage.contactText'),
      extra: (
        <p>
          <a href="mailto:hello@docuflow.app">hello@docuflow.app</a>
        </p>
      ),
    },
  ]

  return (
    <InfoPage title={t('aboutPage.title')} intro={t('aboutPage.intro')} sections={sections}>
      <figure className="overflow-hidden rounded-leaf-lg bg-brand-300 text-pine sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:items-end">
        <img src="/images/maker.webp" width={880} height={880} alt={t('home.makerAlt')} className="aspect-square w-full object-cover" />
        <figcaption className="p-6">
          <p className="type-display text-2xl">{t('home.makerName')}</p>
          <p className="mt-1">{t('home.maker')}</p>
        </figcaption>
      </figure>
    </InfoPage>
  )
}

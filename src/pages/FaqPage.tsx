import { useTranslation } from 'react-i18next'
import { Faq } from '../components/home/Questions'
import { PageHead } from '../components/layout/InfoPage'

export default function FaqPage() {
  const { t } = useTranslation()
  return (
    <div className="container-page pt-28 pb-10 sm:pt-48">
      <PageHead title={t('faqPage.title')} intro={t('faqPage.intro')} />
      <div className="mt-10 sm:mt-20">
        <Faq numbers={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} />
      </div>
    </div>
  )
}

import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Sheet } from '../components/brand/Sheet'
import { Button } from '../components/glass/button'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="container-page grid min-h-svh place-items-center content-center pt-28 pb-10 text-center">
      <Sheet slug="delete-pdf-pages" live className="w-36" />
      <h1 className="type-display mt-9 text-5xl sm:text-7xl">{t('notFound.title')}</h1>
      <p className="mt-5 max-w-[34em] text-lg text-muted">{t('notFound.text')}</p>
      <div className="mt-8 flex gap-2.5">
        <Button asChild size="lg">
          <Link to="/#tools">{t('notFound.tools')}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link to="/">{t('notFound.home')}</Link>
        </Button>
      </div>
    </div>
  )
}

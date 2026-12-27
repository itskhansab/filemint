import { Anatomy } from '../components/home/Anatomy'
import { Bench } from '../components/home/Bench'
import { HowItWorks } from '../components/home/HowItWorks'
import { Jobs } from '../components/home/Jobs'
import { Questions } from '../components/home/Questions'
import { RingHero } from '../components/home/RingHero'
import { Toolkit } from '../components/home/Toolkit'

export default function HomePage() {
  return (
    <>
      <RingHero />
      <Toolkit />
      <Jobs />
      <HowItWorks />
      <Anatomy />
      <Bench />
      <Questions />
    </>
  )
}

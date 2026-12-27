import { HowItWorks } from '../components/home/HowItWorks'
import { Questions } from '../components/home/Questions'
import { RingHero } from '../components/home/RingHero'
import { Toolkit } from '../components/home/Toolkit'

export default function HomePage() {
  return (
    <>
      <RingHero />
      <Toolkit />
      <HowItWorks />
      <Questions />
    </>
  )
}

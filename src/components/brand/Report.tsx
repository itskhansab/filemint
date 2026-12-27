import type { ReactNode } from 'react'

const body = [
  'The year began with fewer orders and ended with the longest',
  'waiting list we have had. Two new people joined the bench in',
  'April, and the second kiln has run every week since June.',
  'We kept prices level and paid down half of the equipment loan.',
]
const left = ['Orders grew in every quarter,', 'led by repeat customers. Six', 'in ten came back within a', 'year, up from four in ten.', 'Returns stayed under two', 'percent for the third year.']
const months = [18, 22, 20, 27, 25, 31, 29, 36, 34, 41, 45, 52]
const table = [
  ['Orders', '1,204', '1,618'],
  ['Repeat', '41%', '60%'],
  ['Returns', '1.9%', '1.7%'],
]

/** One believable A4 page. `pictures` and `words` can be switched to blanks, to show what a PDF is made of. */
export function Report({ pictures = true, words = true, children }: { pictures?: boolean; words?: boolean; children?: ReactNode }) {
  const grey = '#dfe8e3'
  const text = (x: number, y: number, size: number, value: string, more: Record<string, unknown> = {}) =>
    words ? (
      <text key={value + y} x={x} y={y} fontSize={size} {...more}>
        {value}
      </text>
    ) : (
      <rect key={value + y} x={more.textAnchor === 'end' ? x - value.length * size * 0.46 : x} y={y - size * 0.66} width={value.length * size * 0.46} height={size * 0.6} fill={grey} />
    )
  return (
    <svg viewBox="0 0 420 594" aria-hidden="true">
      <rect width="420" height="594" fill="#fff" />
      <g fill="#12372a" fontFamily="var(--font-sans)">
        <path d="M38 34h9l5 5v11H38Z" fill={words ? '#2b8257' : grey} />
        {text(60, 46, 10, 'Harbour Works', { fontWeight: 600 })}
        {text(382, 46, 8, 'Sample report, page 3', { textAnchor: 'end', fill: '#50675d' })}
        <path d="M38 60h344" stroke="#12372a" strokeOpacity=".25" strokeWidth=".8" />
        {text(38, 98, 30, 'A steady year', { fontWeight: 500, fontFamily: 'var(--font-display)', letterSpacing: -1.2 })}
        {text(38, 117, 11, 'Orders, people and equipment, January to December', { fill: '#50675d' })}
        {pictures ? <image href="/images/report.webp" x="38" y="132" width="344" height="165" preserveAspectRatio="xMidYMid slice" /> : <rect x="38" y="132" width="344" height="165" fill={grey} />}
        {text(38, 310, 7.5, 'Figure 1. The fjord behind the workshop, photographed in October.', { fill: '#50675d' })}
        {body.map((line, i) => text(38, 334 + i * 14.5, 11, line))}
        {text(38, 414, 14, 'Where it came from', { fontWeight: 600, fontFamily: 'var(--font-display)', letterSpacing: -0.4 })}
        {left.map((line, i) => text(38, 433 + i * 14.5, 11, line))}
        <g transform="translate(222 404)">
          {text(0, 9, 8.5, 'Orders per month', { fontWeight: 600 })}
          {[0, 1, 2, 3].map((n) => (
            <path key={n} d={`M0 ${90 - n * 22}h160`} stroke="#12372a" strokeOpacity={n ? 0.12 : 0.6} strokeWidth=".7" />
          ))}
          {months.map((value, i) => (
            <rect key={i} x={2 + i * 13.2} y={90 - value * 1.35} width="9" height={value * 1.35} fill={!pictures ? grey : i === 11 ? '#cf4a34' : '#2b5cb8'} />
          ))}
          {'JFMAMJJASOND'.split('').map((letter, i) => (words ? <text key={i} x={6.5 + i * 13.2} y="100" fontSize="6.5" textAnchor="middle" fill="#50675d">{letter}</text> : null))}
        </g>
        {table.map((row, r) => (
          <g key={row[0]}>
            <path d={`M222 ${519 + r * 13}h160`} stroke="#12372a" strokeOpacity=".18" strokeWidth=".6" />
            {text(222, 528 + r * 13, 8.5, row[0])}
            {text(322, 528 + r * 13, 8.5, row[1], { textAnchor: 'end', fill: '#50675d' })}
            {text(382, 528 + r * 13, 8.5, row[2], { textAnchor: 'end', fontWeight: 600 })}
          </g>
        ))}
        <path d="M38 566h344" stroke="#12372a" strokeOpacity=".25" strokeWidth=".8" />
        {text(38, 578, 7.5, 'Harbour Works', { fill: '#50675d' })}
        {text(382, 578, 7.5, '3', { textAnchor: 'end' })}
      </g>
      {children}
    </svg>
  )
}

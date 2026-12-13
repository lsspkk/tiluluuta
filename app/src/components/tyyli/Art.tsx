import { useState } from 'react'
import type { FamilyId } from '../../lib/styles/families'

/** Each family's two colours, shown while a picture is missing (literal classes for Tailwind). */
const GRADIENT: Record<FamilyId, string> = {
  tanssi: 'bg-linear-to-br from-[#2a0a6b] via-[#b5179e] to-[#4cc9f0]',
  pop: 'bg-linear-to-br from-[#5fd0c3] via-[#2bb3a6] to-[#f2c14e]',
  jazz: 'bg-linear-to-br from-[#0d0d0d] via-[#0d0d0d] to-[#00a3e0]',
  folk: 'bg-linear-to-br from-[#1c1a17] via-[#7a2e1d] to-[#efe3c8]',
  chill: 'bg-linear-to-br from-[#7c2d12] via-[#ea580c] to-[#fdba74]',
}

const art = (id: string) => `${import.meta.env.BASE_URL}art/${id}.webp`

/** A picture over the family gradient; a missing file just leaves the gradient. */
export function Art({ id, family }: { id: string; family: FamilyId }) {
  const [gone, setGone] = useState(false)
  return (
    <div aria-hidden className={`absolute inset-0 ${GRADIENT[family]}`}>
      {!gone && <img src={art(id)} alt="" loading="lazy" onError={() => setGone(true)} className="h-full w-full object-cover" />}
    </div>
  )
}

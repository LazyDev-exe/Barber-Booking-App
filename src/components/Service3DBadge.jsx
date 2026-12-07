import { motion } from 'motion/react'
import { Droplets, Flame, Palette, Scissors, Sparkles } from 'lucide-react'

const ICONS = {
  haircut: Scissors,
  beard: Sparkles,
  shave: Flame,
  facial: Droplets,
  skincare: Droplets,
  coloring: Palette,
}

export default function Service3DBadge({ category = 'haircut', active = false }) {
  const Icon = ICONS[category] || Scissors

  return (
    <motion.span
      animate={active ? { rotateY: 360, scale: 1.08 } : { rotateY: 0, scale: 1 }}
      whileHover={{ rotateY: 180, scale: 1.08 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      style={{ transformPerspective: 500 }}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border shadow-lg ${
        active
          ? 'border-amber-300 bg-gradient-to-br from-amber-300 to-amber-500 text-black'
          : 'border-amber-400/25 bg-gradient-to-br from-zinc-800 to-zinc-950 text-amber-300'
      }`}
    >
      <Icon className="h-5 w-5" />
    </motion.span>
  )
}

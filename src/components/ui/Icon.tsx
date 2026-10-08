import {
  Flag, Mail,
  Award, ChartColumn, BookOpen, Bolt, Briefcase, Sandwich, Castle, ChartLine, Coffee, Coins, Crown, Database,
  DoorOpen, Eye, Film, Flame, Gamepad2, Gem, Gift, GitBranch, Globe, Hammer, Hourglass, Leaf, Lightbulb,
  Link2, Pizza, ScrollText, Shield, Skull, Sparkles, Star, Target, type LucideIcon, type LucideProps,
} from 'lucide-react'

/**
 * Content (achievements, items, rewards, subjects) references icons by a
 * stable string key, so the database never stores component names.
 */
const ICONS: Record<string, LucideIcon> = {
  scroll: ScrollText,
  link: Link2,
  skull: Skull,
  coins: Coins,
  gate: DoorOpen,
  eye: Eye,
  target: Target,
  star: Star,
  flame: Flame,
  hourglass: Hourglass,
  crown: Crown,
  castle: Castle,
  leaf: Leaf,
  chart: ChartColumn,
  'chart-line': ChartLine,
  hammer: Hammer,
  git: GitBranch,
  gem: Gem,
  shield: Shield,
  bulb: Lightbulb,
  bolt: Bolt,
  burger: Sandwich,
  gamepad: Gamepad2,
  coffee: Coffee,
  film: Film,
  pizza: Pizza,
  gift: Gift,
  database: Database,
  python: Leaf,
  globe: Globe,
  briefcase: Briefcase,
  book: BookOpen,
  award: Award,
  sparkles: Sparkles,
  mail: Mail,
  flag: Flag,
}

export const ICON_KEYS = Object.keys(ICONS)

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Component = ICONS[name] ?? Sparkles
  return <Component {...props} />
}

import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '@/components/ui/Misc'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16">
      <EmptyState icon={<Compass />} title="Território desconhecido" text="Este caminho não existe no mapa do Data Realm."
        action={<Link to="/" className="btn btn-primary">Voltar ao início</Link>} />
    </div>
  )
}

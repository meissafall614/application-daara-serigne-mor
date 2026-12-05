import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page introuvable" />
      <Link to="/" className="text-sm font-medium text-primary underline">
        Retour au tableau de bord
      </Link>
    </>
  );
}

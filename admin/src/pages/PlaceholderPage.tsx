import type { LucideIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';

type Props = { title: string; icon: LucideIcon };

export function PlaceholderPage({ title, icon: Icon }: Props) {
  return (
    <>
      <PageHeader title={title} />
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-white px-6 py-16 text-center">
        <Icon className="h-10 w-10 text-gold" aria-hidden="true" />
        <p className="mt-4 font-semibold text-primary-dark">{title}</p>
        <p className="mt-1 text-sm text-muted">Cette rubrique sera disponible prochainement.</p>
      </div>
    </>
  );
}

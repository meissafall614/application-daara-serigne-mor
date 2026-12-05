import { BookOpen, CalendarDays, Users, Video } from 'lucide-react';
import { ApiStatus } from '@/components/ui/ApiStatus';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';

// Les valeurs seront calculées à partir des données réelles à l'étape 16.
const PENDING = '—';

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Vue d'ensemble de l'activité du Daara"
        actions={<ApiStatus />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Membres inscrits" value={PENDING} icon={Users} />
        <StatCard label="Brochures publiées" value={PENDING} icon={BookOpen} />
        <StatCard label="Vidéos disponibles" value={PENDING} icon={Video} />
        <StatCard label="Événements à venir" value={PENDING} icon={CalendarDays} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-primary-dark">
            Dernières actions administratives
          </h2>
          <p className="mt-3 text-sm text-muted">Aucune action à afficher pour le moment.</p>
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-primary-dark">Prochains événements</h2>
          <p className="mt-3 text-sm text-muted">Aucun événement à venir pour le moment.</p>
        </section>
      </div>
    </>
  );
}

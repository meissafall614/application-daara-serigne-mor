import { Bell, Menu, Search } from 'lucide-react';

type Props = { onMenuClick: () => void };

export function Topbar({ onMenuClick }: Props) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-2 text-ink hover:bg-cream lg:hidden"
        aria-label="Ouvrir le menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="relative hidden max-w-md flex-1 sm:block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Rechercher…"
          className="w-full rounded-full border border-line bg-cream py-2 pl-9 pr-4 text-sm outline-none focus:border-primary"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          className="rounded-full p-2 text-muted hover:bg-cream"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
            A
          </span>
          <span className="hidden text-sm font-medium sm:block">Admin</span>
        </div>
      </div>
    </header>
  );
}

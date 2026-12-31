import { Home, Search } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="container-app py-24 text-center">
      <div className="mx-auto max-w-lg rounded-3xl border border-[#E2E9F0] bg-white p-10 shadow-soft">
        <span className="inline-block rounded-full bg-[#E6F6F3] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0E7A68]">
          404 · Page Not Found
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-[#0B2A44]">
          We couldn’t find that page.
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The route you visited does not exist on APNA DERA. Head back to the homepage or browse our Patna demo rooms.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button to="/" variant="navy">
            <Home className="h-4 w-4" />
            Go Home
          </Button>
          <Button to="/find-room" variant="primary">
            <Search className="h-4 w-4" />
            Find a Room
          </Button>
        </div>
      </div>
    </div>
  );
}

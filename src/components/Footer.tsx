import { CountryConfig, ViewId } from '../types/marketplace';

interface FooterProps {
  countries: CountryConfig[];
  onNavigate: (view: ViewId) => void;
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

export function Footer({
  countries,
  onNavigate,
  onOpenRegistration,
}: FooterProps) {
  const exporting = countries.filter((c) => c.role === 'exporting' && c.active);
  const importing = countries.filter((c) => c.role === 'importing' && c.active);

  return (
    <footer className="bg-[#0B1F33] text-slate-300 border-t border-[#17324D]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-3">
            <p className="font-display text-2xl font-semibold text-white">
              Ameerah Global Trading
            </p>
            <p className="text-xs font-medium text-[#E6C080]">
              Registered in the State of Qatar · Doha, Qatar
            </p>
            <p className="text-xs leading-relaxed text-slate-400 max-w-sm">
              Asia-to-Gulf B2B international wholesale export marketplace built for verified manufacturers, container-scale importers, and structured customs documentation across sea, air, and GCC land routes.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => onOpenRegistration('exporter')}
                className="text-[#E6C080] hover:text-white font-medium transition-colors cursor-pointer"
              >
                Register as Exporter
              </button>
              <span className="text-slate-600">·</span>
              <button
                type="button"
                onClick={() => onOpenRegistration('importer')}
                className="text-white hover:text-[#E6C080] font-medium transition-colors cursor-pointer"
              >
                Register as Gulf Importer
              </button>
            </div>
          </div>

          {/* Exporting Origins */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold text-white mb-3">
              Exporting Hubs ({exporting.length})
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {exporting.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('corridors');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {c.name} ({c.currency})
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Gulf Importing Destinations */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold text-white mb-3">
              Gulf Importing Markets ({importing.length})
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {importing.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('corridors');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {c.name} ({c.currency})
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Marketplace Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold text-white mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {(
                [
                  { id: 'marketplace', label: 'Wholesale Catalog' },
                  { id: 'exporters', label: 'Verified Exporters' },
                  { id: 'corridors', label: 'Freight Estimator' },
                  { id: 'trade-hub', label: 'Customs & Plans' },
                  { id: 'workspaces', label: 'Role Workspaces' },
                ] as { id: ViewId; label: string }[]
              ).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} Ameerah Global Trading W.L.L. · Registered in Doha, State of Qatar.</p>
          <p>Languages: English · العربية · اردو · 中文 · हिन्दी</p>
        </div>
      </div>
    </footer>
  );
}

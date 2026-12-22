import { FormEvent, useState } from 'react';
import { Lock, Mail, X } from 'lucide-react';
import { AccountRoleLabel, AuthSession, UserRole } from '../types/marketplace';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSignIn: (session: AuthSession) => void;
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

const ROLE_PRESETS: {
  role: UserRole;
  roleLabel: AccountRoleLabel;
  name: string;
  email: string;
  companyName: string;
  country: string;
  subtitle: string;
}[] = [
  {
    role: 'importer',
    roleLabel: 'Importer / Wholesaler',
    name: 'Fahad Al-Kuwari',
    email: 'fahad@dohaprovisions.qa',
    companyName: 'Doha Provisions Wholesale W.L.L.',
    country: 'Qatar',
    subtitle: 'Gulf Importer & Buyer Dashboard',
  },
  {
    role: 'exporter',
    roleLabel: 'Exporter / Manufacturer',
    name: 'Salman Siddiqui',
    email: 'exports@indusheritage.pk',
    companyName: 'Indus Heritage Agro Mills Pvt. Ltd.',
    country: 'Pakistan',
    subtitle: 'Asian Exporter & Factory Dashboard',
  },
  {
    role: 'admin',
    roleLabel: 'Super Admin',
    name: 'Ameerah Al-Thani',
    email: 'admin@ameerahglobaltrading.qa',
    companyName: 'Ameerah Global Trading W.L.L.',
    country: 'Qatar',
    subtitle: 'Full Marketplace Admin Control Panel',
  },
];

export function AuthModal({
  open,
  onClose,
  onSignIn,
  onOpenRegistration,
}: AuthModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('importer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!open) return null;

  const activePreset =
    ROLE_PRESETS.find((p) => p.role === selectedRole) ?? ROLE_PRESETS[0];

  const handleGoogleContinue = () => {
    onSignIn({
      name: activePreset.name,
      email: activePreset.email,
      companyName: activePreset.companyName,
      country: activePreset.country,
      role: activePreset.role,
      roleLabel: activePreset.roleLabel,
      provider: 'google',
    });
    onClose();
  };

  const handleEmailSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSignIn({
      name: activePreset.name,
      email: email.trim() || activePreset.email,
      companyName: activePreset.companyName,
      country: activePreset.country,
      role: activePreset.role,
      roleLabel: activePreset.roleLabel,
      provider: 'email',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Ameerah Global Trading"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#9A651F]">
              Ameerah Global Trading · Doha, Qatar
            </p>
            <h2 className="font-display text-lg font-semibold text-[#0B1F33]">
              Sign In to Trade Portal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Role Selection for Clean Preview */}
          <div>
            <p className="text-[11px] font-medium text-slate-500 mb-2">
              Select Account Portal
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_PRESETS.map((preset) => {
                const active = selectedRole === preset.role;
                return (
                  <button
                    key={preset.role}
                    type="button"
                    onClick={() => setSelectedRole(preset.role)}
                    className={`px-2.5 py-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {preset.role === 'importer'
                      ? 'Gulf Buyer'
                      : preset.role === 'exporter'
                      ? 'Exporter'
                      : 'Admin'}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Portal: <strong className="text-slate-800">{activePreset.subtitle}</strong>
            </p>
          </div>

          {/* Continue with Google Button */}
          <button
            type="button"
            onClick={handleGoogleContinue}
            className="w-full h-11 px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 flex items-center justify-center gap-3 transition-colors cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.29 14.29A7.21 7.21 0 0 1 4.91 12c0-.79.14-1.56.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"
              />
              <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1c.94-2.84 3.59-4.95 6.71-4.95z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-slate-200" />
            <span className="px-3 text-[11px] text-slate-400">or sign in with business email</span>
            <div className="flex-1 border-t border-slate-200" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Business Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activePreset.email}
                  className="w-full h-10 ps-9 pe-3 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F33]"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-10 ps-9 pe-3 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F33]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors cursor-pointer"
            >
              Sign In as {activePreset.roleLabel}
            </button>
          </form>

          {/* New Account Registration Links */}
          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            <span>New trade partner? </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRegistration('exporter');
              }}
              className="font-semibold text-[#0B1F33] hover:text-[#9A651F] underline underline-offset-4 cursor-pointer"
            >
              Register Exporter
            </button>
            <span className="mx-1.5">·</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRegistration('importer');
              }}
              className="font-semibold text-[#9A651F] hover:text-[#0B1F33] underline underline-offset-4 cursor-pointer"
            >
              Register Gulf Importer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

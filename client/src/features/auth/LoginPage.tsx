import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from './useAuth';
import { errorMessage } from '../../lib/api';

const DEMO = [
  { label: 'Student', email: 'student@crawford.edu' },
  { label: 'Lecturer', email: 'lecturer@crawford.edu' },
  { label: 'Admin', email: 'admin@crawford.edu' },
];

export const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('student@crawford.edu');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-brand-500 text-white p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="flex items-center gap-2 relative">
          <BellRing className="h-7 w-7" />
          <span className="font-display text-2xl font-semibold">CrawfordNotify</span>
        </div>
        <div className="relative space-y-4 max-w-md">
          <h1 className="font-display text-4xl font-semibold leading-tight">
            One trusted place for every campus announcement.
          </h1>
          <p className="text-white/80">
            Verified notices from your department, lecturers, and management — delivered the moment
            they matter, never lost in a group chat.
          </p>
        </div>
        <p className="relative text-sm text-white/60 font-mono">Crawford University · Notice Board</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden flex items-center gap-2 text-brand-500">
            <BellRing className="h-7 w-7" />
            <span className="font-display text-2xl font-semibold">CrawfordNotify</span>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold">Welcome back</h2>
            <p className="text-sm text-muted">Sign in to catch up on what you missed.</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Input
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@crawford.edu"
              required
            />
            <Input
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            {error && <p className="text-sm text-priority-urgent font-medium">{error}</p>}
            <Button type="submit" size="lg" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>

          <div className="space-y-2">
            <p className="text-xs text-muted text-center">Quick demo logins (password: Password123!)</p>
            <div className="flex gap-2">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  onClick={() => setEmail(d.email)}
                  className="flex-1 rounded-lg hairline py-2 text-xs font-semibold text-muted hover:text-ink hover:bg-sunken transition"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-muted text-center">
            New student?{' '}
            <Link to="/register" className="font-semibold text-brand-500 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

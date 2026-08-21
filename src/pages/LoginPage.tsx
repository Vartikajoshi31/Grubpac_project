import React, { useState, useMemo } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../hooks/useToast';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Kanban, Lock, User as UserIcon, ShieldCheck } from 'lucide-react';
import { SkeletonSpinner } from '../components/ui/Skeleton';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, isInitializing, error: authError } = useAuthStore();
  const { error: toastError, success } = useToast();

  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: 'None', color: 'bg-slate-200' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score <= 4) return { score: 2, label: 'Medium', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-500' };
  }, [password]);

  if (isInitializing) {
    return <SkeletonSpinner label="Validating authentication session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!username.trim()) newErrors.username = 'Username is required';
    if (!password.trim()) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await login(username.trim(), password.trim(), rememberMe);
      success('Logged in successfully!');
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials';
      toastError(msg, 'Login Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
        {/* Branding Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-brand-600 dark:bg-brand-500 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-brand-500/30">
            <Kanban className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Sign in to SprintDesk
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter your DummyJSON credentials to access the workspace
          </p>
        </div>

        {authError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-600 dark:text-red-400">
            {authError}
          </div>
        )}

        {/* Demo Credentials Alert */}
        <div className="p-3 bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-900 rounded-lg text-xs text-brand-800 dark:text-brand-300 space-y-1">
          <div className="font-semibold flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" /> Demo Credentials:
          </div>
          <p>Username: <code className="font-bold">emilys</code> | Password: <code className="font-bold">emilyspass</code></p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username *"
            placeholder="Username (e.g. emilys)"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
            }}
            leftIcon={<UserIcon className="w-4 h-4" />}
            error={errors.username}
            autoComplete="username"
          />

          <Input
            isPassword
            label="Password *"
            placeholder="Password (e.g. emilyspass)"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.password}
            autoComplete="current-password"
          />

          {/* Password Strength Meter */}
          {password && (
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <span>Password Strength</span>
                <span className="font-semibold">{passwordStrength.label}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex gap-1">
                <div className={`h-full flex-1 ${passwordStrength.score >= 1 ? passwordStrength.color : ''}`} />
                <div className={`h-full flex-1 ${passwordStrength.score >= 2 ? passwordStrength.color : ''}`} />
                <div className={`h-full flex-1 ${passwordStrength.score >= 3 ? passwordStrength.color : ''}`} />
              </div>
            </div>
          )}

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Remember me (30-day session)</span>
            </label>
          </div>

          <Button
            type="submit"
            isLoading={isSubmitting}
            className="w-full py-2.5 text-sm font-semibold"
          >
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
};

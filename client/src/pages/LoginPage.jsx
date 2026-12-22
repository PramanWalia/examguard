import { ArrowRight, Mail, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { EyeIcon, EyeOffIcon, Field, Input } from '../components/ui';
import { InlineError } from '../components/States';
import { useAuthStore } from '../store/authStore';
import { getApiError, getFieldErrors } from '../utils/errors';
import { AuthShell } from './AuthShell';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), mode: 'onTouched' });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (error) {
      const apiError = getApiError(error);
      const fieldErrors = getFieldErrors(error);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        if (field === 'email' || field === 'password') setError(field, { type: 'server', message });
      });
      if (apiError.code === 'UNAUTHORIZED') {
        const message = apiError.message?.toLowerCase().includes('pending administrator approval')
          ? apiError.message
          : 'Email or password is incorrect.';
        setError('password', { type: 'server', message });
      } else if (Object.keys(fieldErrors).length === 0) {
        setServerError(apiError.message);
      }
    }
  };

  return (
    <AuthShell
      description="Use your ExamGuard account to continue."
      footer={
        <p>
          Don’t have an account?{' '}
          <Link className="link" to="/register">
            Create an account
          </Link>
        </p>
      }
      title="Sign in"
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Field error={errors.email?.message} htmlFor="email" label="Email address">
          <div className="relative">
            <Mail className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-500 dark:text-slate-400" />
            <Input
              className="h-12 pl-12 text-base sm:text-[15px]"
              autoComplete="email"
              id="email"
              placeholder="you@example.com"
              type="email"
              {...register('email')}
            />
          </div>
        </Field>

        <Field error={errors.password?.message} htmlFor="password" label="Password">
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-500 dark:text-slate-400" />
            <Input
              autoComplete="current-password"
              className="h-12 pl-12 pr-24 text-base sm:text-[15px]"
              id="password"
              placeholder="Your password"
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
            />
            <button
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-2 my-auto flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              onClick={() => setShowPassword((value) => !value)}
              type="button"
            >
              {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              <span>{showPassword ? 'Hide' : 'Show'}</span>
            </button>
          </div>
        </Field>

        {serverError && <InlineError>{serverError}</InlineError>}

        <button className="btn-primary h-12 w-full text-[15px]" aria-busy={isLoading} disabled={isLoading} type="submit">
          {isLoading ? 'Signing in…' : <>Sign in <ArrowRight /></>}
        </button>
      </form>
    </AuthShell>
  );
};

export default LoginPage;

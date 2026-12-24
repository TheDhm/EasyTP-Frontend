import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useAuthStore } from '@/store/auth';
import { isDark } from '@/lib/theme';
import { Loader2 } from 'lucide-react';

// List of reserved usernames (keep in sync with backend)
const RESERVED_USERNAMES = [
  'admin', 'api', 'www', 'easytp', 'easytpcloud', 'root', 'system',
  'administrator', 'user', 'guest', 'student', 'teacher', 'support',
  'help', 'info', 'mail', 'email', 'test', 'demo', 'default', 'null',
  'undefined', 'none', 'login', 'logout', 'signup', 'register',
  'dashboard', 'home', 'index', 'main', 'app', 'apps', 'config',
  'settings', 'profile', 'account', 'accounts', 'service', 'services',
  'auth', 'authentication', 'authorization', 'security', 'backup',
  'database', 'db', 'server', 'client', 'public', 'private', 'static',
  'media', 'assets', 'resources', 'files', 'uploads', 'downloads'
];

const signupSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be no more than 30 characters')
    .regex(/^[a-zA-Z0-9]([a-zA-Z0-9_-]*[a-zA-Z0-9])?$/, 'Username can only contain letters, numbers, hyphens, and underscores, and must start and end with a letter or number')
    .refine((val) => !RESERVED_USERNAMES.includes(val.toLowerCase()), {
      message: 'This username is reserved and cannot be used',
    }),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupForm = z.infer<typeof signupSchema>;

export default function Signup() {
  const navigate = useNavigate();
  const { signup, isLoading } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  // Fixed at mount: changing the widget's theme resets it and voids the token.
  const [turnstileTheme] = useState<'dark' | 'light'>(() => (isDark() ? 'dark' : 'light'));
  const turnstileRef = useRef<TurnstileInstance>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupForm) => {
    if (!turnstileToken) {
      setError('Please complete the verification first.');
      return;
    }
    try {
      setError(null);
      await signup({
        username: data.username,
        email: data.email,
        password: data.password,
        password_confirm: data.confirmPassword,
        turnstile_token: turnstileToken,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed');
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    }
  };

  return (
    <div className="grid min-h-[calc(100svh-4rem)] place-items-center py-10">
      <title>Create account | EasyTP</title>
      {/* Narrow gutters on phones: the Turnstile widget needs 300px */}
      <Card className="w-full max-w-md gap-0 p-4 max-sm:-mx-2 max-sm:w-[calc(100%+1rem)] sm:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Create an account</h1>
          <p className="mt-2 text-muted-foreground">
            New accounts are student accounts.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              autoComplete="username"
              aria-invalid={!!errors.username}
              type="text"
              {...register('username')}
              className="mt-2"
            />
            {errors.username && (
              <p className="mt-1.5 text-sm text-destructive">
                {errors.username.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              type="email"
              {...register('email')}
              className="mt-2"
            />
            {errors.email && (
              <p className="mt-1.5 text-sm text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              type="password"
              {...register('password')}
              className="mt-2"
            />
            {errors.password && (
              <p className="mt-1.5 text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              type="password"
              {...register('confirmPassword')}
              className="mt-2"
            />
            {errors.confirmPassword && (
              <p className="mt-1.5 text-sm text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div>
            <Turnstile
              ref={turnstileRef}
              siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
              onSuccess={(token) => setTurnstileToken(token)}
              onError={() => {
                setError('Verification failed. Please try again.');
                setTurnstileToken(null);
              }}
              onExpire={() => setTurnstileToken(null)}
              options={{ theme: turnstileTheme, size: 'flexible' }}
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={!turnstileToken || isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create account
          </Button>

          <div className="text-sm">
            <Link
              to="/login"
              className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Sign in instead
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

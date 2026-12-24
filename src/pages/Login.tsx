import { useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isGuest = searchParams.get('guest') === 'true';
  const { login, continueAsGuest, isLoading } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  // Fixed at mount: changing the widget's theme resets it and voids the token.
  const [turnstileTheme] = useState<'dark' | 'light'>(() => (isDark() ? 'dark' : 'light'));
  const turnstileRef = useRef<TurnstileInstance>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    if (!turnstileToken) {
      setError('Please complete the verification first.');
      return;
    }
    try {
      setError(null);
      await login({ ...data, turnstile_token: turnstileToken });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    }
  };

  const handleGuestLogin = async () => {
    if (!turnstileToken) {
      setError('Please complete the verification first.');
      return;
    }
    try {
      setError(null);
      await continueAsGuest(turnstileToken);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Guest login failed');
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    }
  };

  return (
    <div className="grid min-h-[calc(100svh-4rem)] place-items-center py-10">
      <title>Sign in | EasyTP</title>
      {/* Narrow gutters on phones: the Turnstile widget needs 300px */}
      <Card className="w-full max-w-md gap-0 p-4 max-sm:-mx-2 max-sm:w-[calc(100%+1rem)] sm:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">{isGuest ? 'Continue as guest' : 'Sign in'}</h1>
          <p className="mt-2 text-muted-foreground">
            {isGuest
              ? 'No sign-up needed. Your guest account and its files are deleted when you sign out.'
              : 'Use your EasyTP username and password.'}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {isGuest ? (
          <div className="space-y-5">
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
            <Button
              onClick={handleGuestLogin}
              size="lg"
              className="w-full"
              disabled={!turnstileToken || isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue as guest
            </Button>
            <div className="text-sm">
              <Link
                to="/login"
                className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign in with an account
              </Link>
            </div>
          </div>
        ) : (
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
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                autoComplete="current-password"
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
              Sign in
            </Button>

            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <Link
                to="/signup"
                className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Create an account
              </Link>
              <Link
                to="/login?guest=true"
                className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Continue as guest
              </Link>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}

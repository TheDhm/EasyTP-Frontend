import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth';
import { LogOut, Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';
import { Wordmark } from './Wordmark';

const appLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/apps', label: 'Apps' },
  { to: '/files', label: 'Files' },
];

const landingLinks = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#apps', label: 'Apps' },
  { href: '#source', label: 'Source' },
];

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring';

const navLink = `rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground ${focusRing}`;

export function Header() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const isLandingPage = useLocation().pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link to="/" aria-label="EasyTP home" className={cn('rounded-md', focusRing)}>
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {isAuthenticated
            ? appLinks.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(navLink, isActive && 'bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary')
                  }
                >
                  {label}
                </NavLink>
              ))
            : isLandingPage &&
              landingLinks.map(({ href, label }) => (
                <a key={href} href={href} className={navLink}>
                  {label}
                </a>
              ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <>
                <span className="max-w-48 truncate px-2 text-sm">{user?.username}</span>
                <Button variant="ghost" onClick={handleLogout}>
                  <LogOut />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/signup">Create account</Link>
                </Button>
              </>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {isAuthenticated ? (
                <>
                  <DropdownMenuLabel className="truncate">{user?.username}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {appLinks.map(({ to, label }) => (
                    <DropdownMenuItem key={to} asChild>
                      <Link to={to}>{label}</Link>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut />
                    Sign out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  {isLandingPage && (
                    <>
                      {landingLinks.map(({ href, label }) => (
                        <DropdownMenuItem key={href} asChild>
                          <a href={href}>{label}</a>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem asChild>
                    <Link to="/login">Sign in</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/signup">Create account</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

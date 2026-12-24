import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/react-query';
import { getAppIdentity } from '@/components/apps/app-identity';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { useUsageStats } from '@/hooks/use-api';
import { useDebounce } from '@/hooks/use-debounce';
import type { UserActivity } from '@/types/api';
import {
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  ChevronDown,
  RefreshCw,
  Activity,
  LogIn,
  LogOut,
  Play,
  Square,
  Upload,
  Download,
  Trash2,
  UserPlus,
  Eye
} from 'lucide-react';

// Turn a 2-letter ISO country code into its flag emoji via regional indicators
const countryFlag = (code?: string) =>
  code && /^[A-Za-z]{2}$/.test(code)
    ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
    : '';

// The parts of an activity's details worth showing, one per line
const ActivityDetails = ({ details }: { details: UserActivity['details'] }) => (
  <div className="space-y-0.5 break-words">
    {details.app_name && <div>{getAppIdentity(details.app_name).label}</div>}
    {details.filename && (
      <div>
        {details.filename}
        {details.file_size_mb && (
          <span className="ml-2 font-mono text-xs whitespace-nowrap text-muted-foreground">
            {parseFloat(details.file_size_mb).toFixed(2)} MB
          </span>
        )}
      </div>
    )}
    {details.pod_name && (
      <div className="font-mono text-xs break-all text-muted-foreground">
        pod {details.pod_name}
      </div>
    )}
    {details.error_message && <div className="text-destructive">Error: {details.error_message}</div>}
    {details.page_path && (
      <div className="font-mono text-xs break-all">
        {details.http_method} {details.page_path}
      </div>
    )}
  </div>
);

const NEUTRAL = 'bg-muted text-muted-foreground';

// These labels replace the backend's, which call apps "pods". Only starting an app and deleting
// a file get a colour.
const ACTIVITY_TYPES: Record<string, { label: string; icon: typeof LogIn; color: string }> = {
  login: { label: 'Login', icon: LogIn, color: NEUTRAL },
  logout: { label: 'Logout', icon: LogOut, color: NEUTRAL },
  pod_start: { label: 'App started', icon: Play, color: 'bg-success/15 text-success' },
  pod_stop: { label: 'App stopped', icon: Square, color: NEUTRAL },
  file_upload: { label: 'File uploaded', icon: Upload, color: NEUTRAL },
  file_download: { label: 'File downloaded', icon: Download, color: NEUTRAL },
  file_delete: { label: 'File deleted', icon: Trash2, color: 'bg-destructive/15 text-destructive' },
  account_created: { label: 'Account created', icon: UserPlus, color: NEUTRAL },
  page_view: { label: 'Page view', icon: Eye, color: NEUTRAL },
};

const ActivityBadge = ({ type, fallbackLabel }: { type: string; fallbackLabel: string }) => {
  const { label, icon: Icon, color } = ACTIVITY_TYPES[type] ?? {
    label: fallbackLabel,
    icon: Activity,
    color: NEUTRAL,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${color}`}
    >
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
};

const AVATAR_COLORS = [
  'bg-chart-1/20 text-chart-1',
  'bg-chart-2/20 text-chart-2',
  'bg-chart-3/20 text-chart-3',
  'bg-chart-4/20 text-chart-4',
  'bg-chart-5/20 text-chart-5',
];

// Initial in a colour picked from the name, so a user looks the same on every row
const Avatar = ({ name }: { name: string }) => {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-bold uppercase ${AVATAR_COLORS[sum % AVATAR_COLORS.length]}`}
      aria-hidden
    >
      {name.charAt(0)}
    </span>
  );
};

const FilterChip = ({ label, onRemove }: { label?: string; onRemove: () => void }) => (
  <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-secondary py-1 pr-1 pl-3 text-xs font-medium text-secondary-foreground">
    <span className="truncate">{label}</span>
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="cursor-pointer rounded-full p-1 outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
    >
      <X className="size-3" />
    </button>
  </span>
);

// Activity type options for filtering
const activityTypeOptions = [
  { value: '', label: 'All activities' },
  ...Object.entries(ACTIVITY_TYPES).map(([value, { label }]) => ({ value, label })),
];

export default function UserActivities() {
  const [searchInput, setSearchInput] = useState('');
  const searchQuery = useDebounce(searchInput, 400);
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to the first page whenever the debounced search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Individual filter states for better UX
  const [selectedActivityTypes, setSelectedActivityTypes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Build filters object
  const filters: Record<string, string> = {};
  if (selectedActivityTypes.length > 0) {
    filters.activity_type = selectedActivityTypes.join(',');
  }
  if (startDate) filters.start_date = startDate;
  if (endDate) filters.end_date = endDate;

  // Build query parameters
  const queryParams = {
    ...filters,
    ...(searchQuery && { search: searchQuery }),
    page: currentPage.toString(),
  };

  const { data, isLoading, error } = useUsageStats(queryParams);

  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({
      queryKey: queryKeys.usageStats.list(queryParams),
    });
    setIsRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchInput(query);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleActivityTypeToggle = (activityType: string) => {
    if (activityType === '') {
      // "All Activities" selected
      setSelectedActivityTypes([]);
    } else {
      setSelectedActivityTypes(prev => {
        if (prev.includes(activityType)) {
          return prev.filter(type => type !== activityType);
        } else {
          return [...prev, activityType];
        }
      });
    }
    setCurrentPage(1);
  };

  const handleDateChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') {
      setStartDate(value);
    } else {
      setEndDate(value);
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedActivityTypes([]);
    setStartDate('');
    setEndDate('');
    setSearchInput('');
    setCurrentPage(1);
  };

  const hasActiveFilters = selectedActivityTypes.length > 0 || startDate || endDate || searchQuery;
  const activeFiltersCount = [
    selectedActivityTypes.length > 0,
    startDate,
    endDate,
    searchQuery
  ].filter(Boolean).length;

  const stats = [
    { label: hasActiveFilters ? 'Matching events' : 'All events', value: data?.stats?.total_activities },
    { label: 'Today', value: data?.stats?.today_activities },
    { label: 'Last 7 days', value: data?.stats?.week_activities },
    { label: 'Distinct users', value: data?.stats?.unique_users },
  ];

  return (
    <div className="space-y-6 py-8 sm:py-12">
      <title>User activity | EasyTP</title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">User activity</h1>
          <p className="mt-3 text-muted-foreground">
            Sign-ins, app starts and stops, and file changes for all users.
          </p>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing || isLoading}>
          <RefreshCw className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* The backend computes these over the filtered set, not the whole log */}
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <Card key={label} className="gap-1 p-4 sm:p-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">{value ?? '-'}</dd>
          </Card>
        ))}
      </dl>

      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              aria-label="Search activity"
              placeholder="Username, email, IP or country code"
              value={searchInput}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
          >
            <Filter className="size-4" />
            Filters
            {activeFiltersCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-pop-1 text-xs font-semibold tabular-nums text-pop-ink">
                {activeFiltersCount}
              </span>
            )}
            <ChevronDown className={`size-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        {showFilters && (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="activity-type">Activity type</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button id="activity-type" variant="outline" className="w-full justify-between">
                    {selectedActivityTypes.length === 0
                      ? 'All activities'
                      : selectedActivityTypes.length === 1
                        ? activityTypeOptions.find(opt => opt.value === selectedActivityTypes[0])?.label
                        : `${selectedActivityTypes.length} selected`}
                    <ChevronDown className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {activityTypeOptions.map((option) => (
                    <DropdownMenuCheckboxItem
                      key={option.value}
                      checked={option.value === '' ? selectedActivityTypes.length === 0 : selectedActivityTypes.includes(option.value)}
                      onCheckedChange={() => handleActivityTypeToggle(option.value)}
                    >
                      {option.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="space-y-2">
              <Label htmlFor="start-date">From</Label>
              <Input
                id="start-date"
                type="datetime-local"
                value={startDate}
                onChange={(e) => handleDateChange('start', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end-date">Until</Label>
              <Input
                id="end-date"
                type="datetime-local"
                value={endDate}
                onChange={(e) => handleDateChange('end', e.target.value)}
              />
            </div>
          </div>
        )}

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedActivityTypes.map((type) => (
              <FilterChip
                key={type}
                label={activityTypeOptions.find(opt => opt.value === type)?.label}
                onRemove={() => handleActivityTypeToggle(type)}
              />
            ))}
            {startDate && (
              <FilterChip
                label={`From ${new Date(startDate).toLocaleString()}`}
                onRemove={() => handleDateChange('start', '')}
              />
            )}
            {endDate && (
              <FilterChip
                label={`Until ${new Date(endDate).toLocaleString()}`}
                onRemove={() => handleDateChange('end', '')}
              />
            )}
            {searchQuery && (
              <FilterChip label={`Search: ${searchQuery}`} onRemove={() => handleSearch('')} />
            )}
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      <Card className="gap-0 overflow-hidden p-0">
        {isLoading ? (
          <div role="status" className="flex items-center gap-2 px-4 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
            Loading activity...
          </div>
        ) : error ? (
          <p role="alert" className="px-4 py-12 text-sm text-destructive">
            Couldn't load the activity log. Select Refresh to try again.
          </p>
        ) : data?.activities && data.activities.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-4xl text-sm">
                <thead className="border-b text-left text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-2 font-medium">Time</th>
                    <th scope="col" className="px-4 py-2 font-medium">User</th>
                    <th scope="col" className="px-4 py-2 font-medium">Activity</th>
                    <th scope="col" className="px-4 py-2 font-medium">Details</th>
                    <th scope="col" className="px-4 py-2 font-medium">IP address</th>
                    <th scope="col" className="px-4 py-2 font-medium">Country</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.activities.map((activity) => (
                    <tr key={activity.id} className="align-middle transition-colors hover:bg-accent/50">
                      <td className="px-4 py-2.5 font-mono text-xs leading-5 whitespace-nowrap tabular-nums">
                        {new Date(activity.timestamp).toLocaleString()}
                      </td>
                      <td className="max-w-64 px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={activity.user_username || activity.username || 'Anonymous'} />
                          <div className="min-w-0">
                            <div className="truncate font-medium">
                              {activity.user_username || activity.username || 'Anonymous'}
                            </div>
                            {activity.user_email && (
                              <div className="truncate text-xs text-muted-foreground" title={activity.user_email}>
                                {activity.user_email}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <ActivityBadge type={activity.activity_type} fallbackLabel={activity.activity_display} />
                      </td>
                      <td className="max-w-80 px-4 py-2.5">
                        <ActivityDetails details={activity.details} />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs leading-5 whitespace-nowrap">
                        {activity.ip_address || <span className="text-muted-foreground">-</span>}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {activity.country ? (
                          `${countryFlag(activity.country)} ${activity.country}`
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.pagination && data.pagination.num_pages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
                <p className="text-sm tabular-nums text-muted-foreground">
                  Page {data.pagination.current_page} of {data.pagination.num_pages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={!data.pagination.has_previous}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={!data.pagination.has_next}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="px-4 py-12 text-center text-sm">
            <p className="font-display text-xl font-bold">
              {hasActiveFilters ? 'No activity matches these filters' : 'No activity recorded yet'}
            </p>
            {hasActiveFilters && (
              <p className="mt-1 text-muted-foreground">Remove a filter or widen the date range.</p>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

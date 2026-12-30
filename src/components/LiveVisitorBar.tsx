import { useEffect, useState } from 'react';
import { Eye, Users, CalendarDays, Activity } from 'lucide-react';
import {
  getOrCreateVisitorId,
  notifyLiveVisitorLeave,
  sendLiveVisitorHeartbeat,
  type LiveVisitorStats,
} from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';

const HEARTBEAT_INTERVAL_MS = 20_000;

export function LiveVisitorBar() {
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState<LiveVisitorStats | null>(null);

  useEffect(() => {
    let active = true;
    const visitorId = getOrCreateVisitorId();

    const sync = async () => {
      const next = await sendLiveVisitorHeartbeat(visitorId);
      if (active && next) {
        setStats(next);
      }
    };

    void sync();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void sync();
      }
    }, HEARTBEAT_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void sync();
      }
    };

    const onPageHide = () => {
      notifyLiveVisitorLeave(visitorId);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  const locale = lang === 'ar' ? 'ar-EG' : lang === 'en' ? 'en-US' : 'id-ID';
  const formatCount = (value: number | undefined) =>
    typeof value === 'number' ? value.toLocaleString(locale) : '—';

  const items = [
    {
      label: t('footer.liveOnline'),
      value: formatCount(stats?.onlineNow),
      accent: 'text-[#4ade80]',
      icon: Activity,
      isLive: true,
    },
    {
      label: t('footer.liveToday'),
      value: formatCount(stats?.todayVisits),
      accent: 'text-[#F9C928]',
      icon: CalendarDays,
      isLive: false,
    },
    {
      label: t('footer.liveUnique'),
      value: formatCount(stats?.uniqueVisitors),
      accent: 'text-[#5ad9e2]',
      icon: Users,
      isLive: false,
    },
    {
      label: t('footer.liveTotal'),
      value: formatCount(stats?.totalVisits),
      accent: 'text-white',
      icon: Eye,
      isLive: false,
    },
  ];

  return (
    <div className="mt-10 pt-6 border-t border-neutral-800/90 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-neutral-300">
        <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#009B50] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#009B50]" />
        </span>
        <span>{t('footer.liveVisitorTitle')}</span>
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-6 gap-y-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-2">
              <Icon className={`w-3.5 h-3.5 shrink-0 ${item.accent}`} aria-hidden="true" />
              <div className="flex items-baseline gap-1.5">
                <span
                  dir="ltr"
                  className={`text-sm font-bold tabular-nums leading-none ${
                    item.isLive ? 'text-[#4ade80]' : 'text-white'
                  }`}
                >
                  {item.value}
                </span>
                <span className="text-[11px] text-neutral-400 leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { notificationApi } from '../../lib/api';
import type { NotificationItem } from '../../lib/types';
import { timeAgo } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { useRealtime } from '../../realtime/RealtimeContext';

const POLL_MS = 60_000;

export const NotificationBell: React.FC = () => {
  const { user, isRecruiter } = useAuth();
  const { language } = useLanguage();
  const { subscribeToNotifications } = useRealtime();
  const isVi = language === 'vi';
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setCount(0);
      setItems(null);
      setOpen(false);
      return;
    }
    let active = true;
    const load = () =>
      notificationApi
        .unreadCount()
        .then((r) => active && setCount(r.count))
        .catch(() => undefined);
    void load();
    const unsubWs = subscribeToNotifications((notif) => {
      if (!active) return;
      setCount((c) => c + 1);
      setItems((prev) => (prev ? [notif, ...prev.filter((x) => x.id !== notif.id)].slice(0, 15) : null));
    });
    const t = setInterval(load, POLL_MS);
    return () => {
      active = false;
      unsubWs();
      clearInterval(t);
    };
  }, [user, subscribeToNotifications]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      try {
        setItems(await notificationApi.list(15));
      } catch {
        setItems([]);
      }
    }
  };

  const openItem = async (n: NotificationItem) => {
    if (!n.isRead) {
      await notificationApi.markRead(n.id).catch(() => undefined);
      setCount((c) => Math.max(0, c - 1));
      setItems((list) => list?.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)) ?? null);
    }
    setOpen(false);
    if (n.referenceType === 'APPLICATION') {
      navigate(isRecruiter ? (n.referenceId ? `/employer/applicants?id=${n.referenceId}` : '/employer/applicants') : '/applications');
    } else if (n.referenceType === 'INTERVIEW') {
      navigate(isRecruiter ? '/employer/interviews' : '/applications');
    } else if (n.referenceType === 'MESSAGE') {
      navigate(n.referenceId ? `/messages?applicationId=${n.referenceId}` : '/messages');
    } else if (n.referenceType === 'SUBSCRIPTION') {
      navigate('/pricing');
    } else if (n.referenceType === 'JOB' && n.referenceId) {
      navigate(`/jobs/${n.referenceId}`);
    }
  };

  const markAll = async () => {
    await notificationApi.markAllRead().catch(() => undefined);
    setCount(0);
    setItems((list) => list?.map((x) => ({ ...x, isRead: true })) ?? null);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
        aria-label={isVi ? `Thông báo${count ? ` (${count} chưa đọc)` : ''}` : `Notifications${count ? ` (${count} unread)` : ''}`}
        data-testid="notification-bell"
      >
        <Bell className="w-[18px] h-[18px] stroke-[1.5]" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-medium tabular-nums flex items-center justify-center ring-2 ring-[#F6F5F0] dark:ring-[#151513]">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {open && (
        <div className="fixed left-3 right-3 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-96 bg-white dark:bg-[#1C1B19] text-slate-900 dark:text-slate-100 rounded-2xl shadow-soft-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]/80">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{isVi ? 'Thông báo' : 'Notifications'}</span>
            {count > 0 && (
              <button onClick={markAll} className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer">
                {isVi ? 'Đánh dấu đã đọc tất cả' : 'Mark all as read'}
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items === null ? (
              <p className="p-4 text-sm text-slate-500">{isVi ? 'Đang tải…' : 'Loading...'}</p>
            ) : items.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">{isVi ? 'Chưa có thông báo nào.' : 'No notifications yet.'}</p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => openItem(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                    n.isRead ? '' : 'bg-[#F3FAF6] dark:bg-emerald-950/25'
                  }`}
                >
                  <div className="flex gap-2.5">
                    {!n.isRead && <span className="mt-1.5 w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-snug text-slate-900 dark:text-slate-100">{n.title}</p>
                      {n.content && <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{n.content}</p>}
                      <p className="text-[11px] text-slate-400 mt-1 tabular-nums">{timeAgo(n.createdAt, language)}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
          <Link
            to={isRecruiter ? '/employer/applicants' : '/applications'}
            onClick={() => setOpen(false)}
            className="block text-center text-xs font-semibold text-emerald-700 dark:text-emerald-400 py-3 border-t border-slate-100 dark:border-slate-800 hover:bg-[#FAF9F5] dark:hover:bg-slate-800/50 transition-colors"
          >
            {isRecruiter ? (isVi ? 'Xem tất cả ứng viên' : 'View all applicants') : (isVi ? 'Xem việc đã ứng tuyển' : 'View my applications')}
          </Link>
        </div>
      )}
    </div>
  );
};

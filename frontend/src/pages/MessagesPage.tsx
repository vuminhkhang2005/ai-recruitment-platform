import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Send,
  MessageSquare,
  Search,
  Check,
  CheckCheck,
  Briefcase,
  Building2,
  ExternalLink,
  ChevronLeft,
  Clock,
  Mail,
  Phone,
  MapPin,
  Smile,
  Zap,
  PanelRightClose,
  PanelRightOpen,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useRealtime } from '../realtime/RealtimeContext';
import { messageApi, applicationApi } from '../lib/api';
import type { MessageDto, ReadReceiptDto, ThreadSummary } from '../lib/types';
import { formatDate, formatDateTime, getCityLabel, timeAgo } from '../lib/format';
import { Avatar } from '../components/layout/Navbar';
import { btnPrimary, resolveCompanyBanner } from '../components/ui/primitives';

type ThreadFilter = 'all' | 'unread' | 'interview';

const STAGE_META: Record<
  string,
  { vi: string; en: string; cls: string; step: number }
> = {
  APPLIED: {
    vi: 'Đã nộp',
    en: 'Applied',
    cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    step: 1,
  },
  SCREENING: {
    vi: 'Sàng lọc',
    en: 'Screening',
    cls: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    step: 2,
  },
  INTERVIEW: {
    vi: 'Phỏng vấn',
    en: 'Interview',
    cls: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
    step: 3,
  },
  OFFERED: {
    vi: 'Đề nghị (Offer)',
    en: 'Offered',
    cls: 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    step: 4,
  },
  HIRED: {
    vi: 'Đã tuyển',
    en: 'Hired',
    cls: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    step: 5,
  },
  REJECTED: {
    vi: 'Chưa phù hợp',
    en: 'Not selected',
    cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    step: 0,
  },
};

const PIPELINE_STEPS = [
  { key: 'APPLIED', vi: '1. Đã nộp', en: '1. Applied' },
  { key: 'SCREENING', vi: '2. Sàng lọc', en: '2. Screening' },
  { key: 'INTERVIEW', vi: '3. Phỏng vấn', en: '3. Interview' },
  { key: 'OFFERED', vi: '4. Đề nghị (Offer)', en: '4. Offered' },
  { key: 'HIRED', vi: '5. Đã tuyển', en: '5. Hired' },
];

function cleanMessageBrackets(raw: string): string {
  // Collapse raw automated prefixes like "📧 [[VNG Corporation] ...]" -> "[VNG Corporation] ..."
  return raw
    .replace(/^\s*📧\s*/u, '')
    .replace(/\[\[([^\]]+)\]\s*/g, '[$1] ')
    .replace(/\]\]/g, ']');
}

const QUICK_EMOJIS = ['👍', '🎉', '😊', '🙏', '🤝', '📅', '✅', '🔥', '💼', '⭐'];

/** Renders Company logos with object-contain on white background so SVG logos (FPT, VNG) never crop. */
const CounterpartAvatar: React.FC<{
  name: string;
  url?: string | null;
  isCompany?: boolean;
  size?: string;
}> = ({ name, url, isCompany = false, size = 'w-10 h-10' }) => {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const broken = Boolean(url && brokenUrl === url);
  if (url && !broken && isCompany) {
    return (
      <div
        className={`${size} rounded-xl bg-[#FFFFFF] border border-slate-200/90 dark:border-slate-700 p-1.5 flex items-center justify-center shrink-0 shadow-soft-xs`}
      >
        <img
          src={url}
          alt={name}
          className="w-full h-full object-contain"
          onError={() => setBrokenUrl(url)}
        />
      </div>
    );
  }
  return <Avatar name={name} url={url} size={size} />;
};

function formatClockTime(iso: string | null | undefined, lang: 'vi' | 'en' = 'vi'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(lang === 'vi' ? 'vi-VN' : 'en-US', { hour: '2-digit', minute: '2-digit' });
}

function formatDayLabel(iso: string, lang: 'vi' | 'en'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const todayStr = now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (d.toDateString() === todayStr) {
    return lang === 'vi' ? 'Hôm nay' : 'Today';
  }
  if (d.toDateString() === yesterday.toDateString()) {
    return lang === 'vi' ? 'Hôm qua' : 'Yesterday';
  }
  return d.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function isSameDay(a: string, b: string): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

function isGroupedWithPrev(prev: MessageDto | undefined, curr: MessageDto): boolean {
  if (!prev) return false;
  if (prev.senderUserId !== curr.senderUserId) return false;
  if (!isSameDay(prev.createdAt, curr.createdAt)) return false;
  const diffMs = Math.abs(new Date(curr.createdAt).getTime() - new Date(prev.createdAt).getTime());
  return diffMs <= 5 * 60 * 1000;
}

function renderMessageContentWithLinks(text: string, isMe: boolean): React.ReactNode {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, idx) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noreferrer"
          className={`underline font-semibold inline-flex items-center gap-0.5 break-all ${
            isMe
              ? 'text-white hover:text-emerald-100'
              : 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-700'
          }`}
        >
          {part}
          <ExternalLink className="w-3 h-3 shrink-0 inline" />
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MessagesPage: React.FC = () => {
  const { user, isRecruiter } = useAuth();
  const { language } = useLanguage();
  const toast = useToast();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Tin nhắn' : 'Messages');
  const mySide: 'CANDIDATE' | 'COMPANY' = isRecruiter ? 'COMPANY' : 'CANDIDATE';
  const { subscribeToThread, subscribeToUserMessages, connected } = useRealtime();
  const [searchParams, setSearchParams] = useSearchParams();

  const [threads, setThreads] = useState<ThreadSummary[]>([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState<number | null>(() => {
    const raw = searchParams.get('applicationId');
    const parsed = raw ? Number(raw) : NaN;
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  });
  const selectedAppIdRef = useRef<number | null>(selectedAppId);
  useEffect(() => {
    selectedAppIdRef.current = selectedAppId;
  }, [selectedAppId]);
  const seenRealtimeMsgIdsRef = useRef<Set<number>>(new Set());

  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ThreadFilter>('all');
  const [showContextDrawer, setShowContextDrawer] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true
  );
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showTemplatePopover, setShowTemplatePopover] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const quickTemplates = useMemo(() => {
    if (isRecruiter) {
      return isVi
        ? [
            {
              label: 'Xác nhận đã nhận CV',
              text: 'Chào bạn, bộ phận Tuyển dụng đã nhận được CV ứng tuyển của bạn và đang tiến hành đánh giá hồ sơ. Chúng tôi sẽ phản hồi kết quả sớm nhất.',
            },
            {
              label: 'Mời tham gia phỏng vấn',
              text: 'Chào bạn, hồ sơ của bạn rất phù hợp với vị trí đang tuyển. Bạn có thể sắp xếp tham gia buổi phỏng vấn trực tuyến qua Google Meet trong tuần này không?',
            },
            {
              label: 'Xin thêm Portfolio / GitHub',
              text: 'Chào bạn, hội đồng chuyên môn muốn xem thêm một số dự án thực tế hoặc liên kết GitHub/Portfolio của bạn. Bạn gửi giúp bộ phận tuyển dụng qua khung chat này nhé.',
            },
            {
              label: 'Thông báo vượt vòng phỏng vấn',
              text: 'Chúc mừng bạn đã có buổi phỏng vấn rất ấn tượng. Bộ phận tuyển dụng đang hoàn thiện thư mời nhận việc (Offer Letter) và sẽ gửi tới bạn trong hôm nay.',
            },
          ]
        : [
            {
              label: 'Acknowledge CV',
              text: 'Hi there, our Recruiting team has received your application and is reviewing your profile. We will follow up with next steps shortly.',
            },
            {
              label: 'Invite to interview',
              text: 'Hello, your profile is a strong match for this role. Would you be available for a 45-minute online interview via Google Meet this week?',
            },
            {
              label: 'Request Portfolio / GitHub',
              text: 'Could you share a link to your latest GitHub repositories or portfolio projects for our technical panel to review?',
            },
            {
              label: 'Offer follow-up',
              text: 'Congratulations on passing the interview round. Our HR team is preparing your formal Offer Letter and will share it shortly.',
            },
          ];
    }
    return isVi
      ? [
          {
            label: 'Chào nhà tuyển dụng & giới thiệu',
            text: 'Em chào anh/chị bộ phận Tuyển dụng ạ. Em vừa nộp hồ sơ ứng tuyển vị trí này và rất mong có cơ hội được trao đổi thêm cùng quý công ty.',
          },
          {
            label: 'Xác nhận tham gia phỏng vấn',
            text: 'Dạ em đã nhận được thư mời phỏng vấn và xin xác nhận sẽ tham gia đúng giờ ạ. Em cảm ơn anh/chị.',
          },
          {
            label: 'Hỏi về quy trình phỏng vấn',
            text: 'Anh/chị cho em hỏi vị trí này gồm mấy vòng phỏng vấn và nội dung trọng tâm của vòng tiếp theo là gì ạ?',
          },
          {
            label: 'Gửi thêm Portfolio / Dự án',
            text: 'Em xin gửi thêm thông tin các dự án thực tế và mã nguồn GitHub của em để hội đồng tuyển dụng tham khảo thêm ạ.',
          },
        ]
      : [
          {
            label: 'Introduce myself to hiring team',
            text: 'Hello Hiring Team, I recently applied for this position and would love to discuss how my skills align with your team.',
          },
          {
            label: 'Confirm interview attendance',
            text: 'Thank you for the interview invitation. I confirm my attendance at the scheduled time.',
          },
          {
            label: 'Ask about interview process',
            text: 'Could you share more details about the interview stages and what to prepare for the upcoming round?',
          },
          {
            label: 'Share portfolio & projects',
            text: 'I would like to share additional links to my recent projects and portfolio for the hiring team to review.',
          },
        ];
  }, [isRecruiter, isVi]);

  const sortThreads = useCallback((list: ThreadSummary[]): ThreadSummary[] => {
    return [...list].sort((a, b) => {
      if (a.lastMessageAt && b.lastMessageAt) {
        return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
      }
      if (a.lastMessageAt && !b.lastMessageAt) return -1;
      if (!a.lastMessageAt && b.lastMessageAt) return 1;
      const appA = a.appliedAt ? new Date(a.appliedAt).getTime() : 0;
      const appB = b.appliedAt ? new Date(b.appliedAt).getTime() : 0;
      return appB - appA;
    });
  }, []);

  const activeThread = useMemo<ThreadSummary | null>(() => {
    if (!selectedAppId) return null;
    const found = threads.find((t) => t.applicationId === selectedAppId);
    if (found) return found;
    return {
      applicationId: selectedAppId,
      jobId: 0,
      jobTitle: isVi ? 'Hồ sơ tuyển dụng' : 'Application',
      companyName: isVi ? 'Nhà tuyển dụng' : 'Employer',
      companyLogo: null,
      candidateUserId: null,
      candidateName: isVi ? 'Ứng viên' : 'Candidate',
      currentStage: 'APPLIED',
      lastMessage: null,
      lastSenderSide: null,
      lastMessageAt: null,
      unreadCount: 0,
    };
  }, [threads, selectedAppId, isVi]);

  const loadThreads = useCallback(async () => {
    try {
      const data = await messageApi.threads();
      const urlAppId = searchParams.get('applicationId');
      if (urlAppId) {
        const id = Number(urlAppId);
        setSelectedAppId(id);
        if (!data.some((t) => t.applicationId === id)) {
          try {
            const app = await applicationApi.get(id);
            const extraThread: ThreadSummary = {
              applicationId: app.id,
              jobId: app.jobId,
              jobTitle: app.jobTitle,
              jobLocation: app.jobLocation,
              companyId: null,
              companyName: app.companyName,
              companyLogo: app.companyLogo,
              candidateUserId: null,
              candidateName: app.candidateName,
              candidateHeadline: app.candidateHeadline,
              candidateEmail: app.candidateEmail,
              candidatePhone: app.candidatePhone,
              candidateCity: app.candidateCity,
              currentStage: app.currentStage,
              appliedAt: app.appliedAt,
              lastMessage: null,
              lastSenderSide: null,
              lastMessageAt: null,
              unreadCount: 0,
              totalMessages: 0,
            };
            setThreads(sortThreads([extraThread, ...data]));
            return;
          } catch {
            // fallback handled by activeThread memo
          }
        }
      } else if (!selectedAppId && data.length > 0) {
        setSelectedAppId(data[0].applicationId);
      }
      setThreads(sortThreads(data));
    } catch (err) {
      console.error('Failed to load threads', err);
    } finally {
      setLoadingThreads(false);
    }
  }, [searchParams, selectedAppId, sortThreads]);

  useEffect(() => {
    loadThreads();
  }, []);

  useEffect(() => {
    const raw = searchParams.get('applicationId');
    if (raw) {
      setSelectedAppId(Number(raw));
    }
  }, [searchParams]);

  useEffect(() => {
    if (!selectedAppId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    setLoadingMessages(true);
    messageApi
      .list(selectedAppId)
      .then((msgs) => {
        if (cancelled) return;
        setMessages(msgs);
        messageApi
          .markRead(selectedAppId)
          .then(() => {
            window.dispatchEvent(new Event('messages-unread-changed'));
          })
          .catch(() => {});
        setThreads((prev) =>
          prev.map((t) => (t.applicationId === selectedAppId ? { ...t, unreadCount: 0 } : t))
        );
      })
      .catch((err) => {
        console.error('Failed to load messages', err);
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedAppId]);

  const handleIncomingRealtimeMessage = useCallback(
    (newMsg: MessageDto) => {
      // Deduplicate when both /topic/applications/{id} and /user/queue/messages fire for the same message
      if (newMsg.id && seenRealtimeMsgIdsRef.current.has(newMsg.id)) {
        return;
      }
      if (newMsg.id) {
        seenRealtimeMsgIdsRef.current.add(newMsg.id);
        if (seenRealtimeMsgIdsRef.current.size > 500) {
          const oldest = seenRealtimeMsgIdsRef.current.values().next().value;
          if (oldest !== undefined) seenRealtimeMsgIdsRef.current.delete(oldest);
        }
      }

      const currentAppId = selectedAppIdRef.current;
      const isCurrentThread = newMsg.applicationId === currentAppId;
      const isFromMe = newMsg.senderUserId === user?.id;

      if (isCurrentThread) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          const withoutMatchingOptimistic = prev.filter(
            (m) => !(m.optimistic && m.senderUserId === newMsg.senderUserId && m.content === newMsg.content)
          );
          return [...withoutMatchingOptimistic, newMsg];
        });

        if (!isFromMe && currentAppId) {
          messageApi
            .markRead(currentAppId)
            .then(() => window.dispatchEvent(new Event('messages-unread-changed')))
            .catch(() => {});
        }
      }

      let missingThread = false;
      setThreads((prev) => {
        const exists = prev.some((t) => t.applicationId === newMsg.applicationId);
        if (!exists) {
          missingThread = true;
          return prev;
        }
        const updated = prev.map((t) => {
          if (t.applicationId === newMsg.applicationId) {
            return {
              ...t,
              lastMessage: newMsg.content,
              lastSenderSide: newMsg.senderSide,
              lastSenderName: newMsg.senderName,
              lastMessageAt: newMsg.createdAt,
              lastMessageReadAt: newMsg.readAt,
              totalMessages: (t.totalMessages ?? 0) + 1,
              unreadCount: isCurrentThread || isFromMe ? 0 : t.unreadCount + 1,
            };
          }
          return t;
        });
        return sortThreads(updated);
      });
      if (missingThread) {
        queueMicrotask(() => {
          void loadThreads();
        });
      }
    },
    [user?.id, loadThreads, sortThreads]
  );

  const handleRealtimeReadReceipt = useCallback(
    (receipt: ReadReceiptDto) => {
      if (receipt.applicationId === selectedAppId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.senderSide !== receipt.readerSide && !m.readAt
              ? { ...m, readAt: receipt.readAt }
              : m
          )
        );
      }
      setThreads((prev) =>
        prev.map((t) =>
          t.applicationId === receipt.applicationId
            ? {
                ...t,
                lastMessageReadAt:
                  t.lastSenderSide && t.lastSenderSide !== receipt.readerSide
                    ? receipt.readAt
                    : t.lastMessageReadAt,
              }
            : t
        )
      );
    },
    [selectedAppId]
  );

  useEffect(() => {
    if (!selectedAppId) return;
    return subscribeToThread(selectedAppId, handleIncomingRealtimeMessage, handleRealtimeReadReceipt);
  }, [selectedAppId, subscribeToThread, handleIncomingRealtimeMessage, handleRealtimeReadReceipt]);

  useEffect(() => {
    return subscribeToUserMessages(handleIncomingRealtimeMessage, handleRealtimeReadReceipt);
  }, [subscribeToUserMessages, handleIncomingRealtimeMessage, handleRealtimeReadReceipt]);

  // Scroll only the message stream container (never the outer window!)
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages.length, selectedAppId]);

  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  };

  const handleSelectThread = (appId: number) => {
    setSelectedAppId(appId);
    setSearchParams({ applicationId: String(appId) });
    setShowEmojiPicker(false);
    setShowTemplatePopover(false);
  };

  const sendTextMessage = async (rawText: string) => {
    const text = rawText.trim();
    const targetAppId = selectedAppId;
    if (!targetAppId || !text || sending) return;

    const tempId = -Date.now();
    const optimisticMsg: MessageDto = {
      id: tempId,
      applicationId: targetAppId,
      senderUserId: user?.id ?? 0,
      senderName: user?.fullName ?? (isVi ? 'Bạn' : 'You'),
      senderAvatar: user?.avatarUrl ?? null,
      senderSide: mySide,
      content: text,
      createdAt: new Date().toISOString(),
      readAt: null,
      optimistic: true,
    };

    setContent('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setShowEmojiPicker(false);
    setShowTemplatePopover(false);
    setMessages((prev) => [...prev, optimisticMsg]);
    setSending(true);

    try {
      const saved = await messageApi.send(targetAppId, text);
      if (saved.id) seenRealtimeMsgIdsRef.current.add(saved.id);
      if (selectedAppIdRef.current === targetAppId) {
        setMessages((prev) => {
          const replaced = prev.map((m) => (m.id === tempId ? saved : m));
          const seen = new Set<number>();
          return replaced.filter((m) => {
            if (seen.has(m.id)) return false;
            seen.add(m.id);
            return true;
          });
        });
      }

      setThreads((prev) => {
        const updated = prev.map((t) =>
          t.applicationId === targetAppId
            ? {
                ...t,
                lastMessage: saved.content,
                lastSenderSide: saved.senderSide,
                lastSenderName: saved.senderName,
                lastMessageAt: saved.createdAt,
                lastMessageReadAt: null,
                totalMessages: (t.totalMessages ?? 0) + 1,
              }
            : t
        );
        return sortThreads(updated);
      });

      textareaRef.current?.focus();
    } catch (err: unknown) {
      if (selectedAppIdRef.current === targetAppId) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setContent(text);
      }
      toast((err as Error)?.message || (isVi ? 'Lỗi gửi tin nhắn' : 'Failed to send message'), 'error');
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await sendTextMessage(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const totalUnreadThreads = useMemo(
    () => threads.filter((t) => t.unreadCount > 0).length,
    [threads]
  );

  const totalUnreadMessages = useMemo(
    () => threads.reduce((sum, t) => sum + (t.unreadCount || 0), 0),
    [threads]
  );

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (activeFilter === 'unread' && t.unreadCount === 0) return false;
      if (
        activeFilter === 'interview' &&
        !['INTERVIEW', 'OFFERED', 'HIRED'].includes(t.currentStage)
      ) {
        return false;
      }

      if (!filterQuery.trim()) return true;
      const q = filterQuery.toLowerCase();
      return (
        (t.jobTitle && t.jobTitle.toLowerCase().includes(q)) ||
        (t.companyName && t.companyName.toLowerCase().includes(q)) ||
        (t.candidateName && t.candidateName.toLowerCase().includes(q)) ||
        (t.candidateHeadline && t.candidateHeadline.toLowerCase().includes(q)) ||
        (t.lastMessage && t.lastMessage.toLowerCase().includes(q))
      );
    });
  }, [threads, activeFilter, filterQuery]);

  const lastMyMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].senderUserId === user?.id) {
        return messages[i].id;
      }
    }
    return null;
  }, [messages, user?.id]);

  const activeStageMeta = activeThread
    ? STAGE_META[activeThread.currentStage] ?? STAGE_META.APPLIED
    : STAGE_META.APPLIED;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 h-[calc(100vh-4.25rem)] flex flex-col">
      {/* Main Unified Messenger Card (Full-Height, Zero Outer Page Scroll) */}
      <div className="flex-1 flex bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-sm overflow-hidden min-h-0">
        {/* COLUMN 1: Left Conversation Inbox Sidebar */}
        <div
          className={`w-full md:w-[290px] xl:w-[330px] shrink-0 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full bg-white dark:bg-slate-900 ${
            selectedAppId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Sidebar Header + Search + Symmetrical 3-Tab Filter */}
          <div className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4 stroke-[1.5]" />
                </span>
                <div className="min-w-0">
                  <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-tight flex items-center gap-1.5 whitespace-nowrap">
                    <span>{isVi ? 'Tin nhắn' : 'Messages'}</span>
                    {totalUnreadMessages > 0 && (
                      <span
                        title={
                          isVi
                            ? `${totalUnreadMessages} tin chưa đọc trong ${totalUnreadThreads} hội thoại`
                            : `${totalUnreadMessages} unread messages across ${totalUnreadThreads} threads`
                        }
                        className="px-1.5 py-0.5 text-xs font-mono font-medium tabular-nums rounded-md bg-emerald-600 text-white"
                      >
                        {totalUnreadMessages}
                      </span>
                    )}
                  </h1>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shrink-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    connected ? 'bg-emerald-600' : 'bg-slate-400'
                  }`}
                />
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {connected ? (isVi ? 'Trực tuyến' : 'Live') : '...'}
                </span>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                data-testid="thread-search-input"
                aria-label={isVi ? 'Tìm cuộc trò chuyện' : 'Search conversations'}
                placeholder={
                  isVi
                    ? 'Tìm công ty, ứng viên, vị trí...'
                    : 'Search company, candidate, role...'
                }
                className="w-full pl-9 pr-3 py-1.5 text-base sm:text-xs bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400"
              />
            </div>

            {/* Symmetrical 3-Tab Segmented Control (No Scrollbar!) */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl">
              {(
                [
                  { id: 'all', vi: `Tất cả (${threads.length})`, en: `All (${threads.length})` },
                  {
                    id: 'unread',
                    vi: `Chưa đọc${totalUnreadThreads ? ` (${totalUnreadThreads})` : ''}`,
                    en: `Unread${totalUnreadThreads ? ` (${totalUnreadThreads})` : ''}`,
                  },
                  { id: 'interview', vi: 'Phỏng vấn', en: 'Interview' },
                ] as { id: ThreadFilter; vi: string; en: string }[]
              ).map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    data-testid={`thread-filter-${tab.id}`}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-medium text-center transition-colors cursor-pointer truncate tabular-nums ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-soft-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isVi ? tab.vi : tab.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Thread List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {loadingThreads ? (
              <div className="p-8 text-center text-xs text-slate-400">
                {isVi ? 'Đang tải danh sách hội thoại...' : 'Loading conversations...'}
              </div>
            ) : filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30 text-emerald-500" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isVi ? 'Không có cuộc trò chuyện phù hợp' : 'No matching conversations'}
                </p>
                <p className="text-[11px] mt-1 text-slate-500">
                  {isVi
                    ? 'Chuyển bộ lọc sang "Tất cả" để xem toàn bộ kênh trao đổi.'
                    : 'Switch filter to "All" to view all threads.'}
                </p>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = thread.applicationId === selectedAppId;
                const counterpartName = isRecruiter
                  ? thread.candidateName || (isVi ? 'Ứng viên' : 'Candidate')
                  : thread.companyName || (isVi ? 'Nhà tuyển dụng' : 'Employer');
                const counterpartAvatar = isRecruiter
                  ? thread.candidateAvatar ?? null
                  : thread.companyLogo ?? null;
                const stageInfo = STAGE_META[thread.currentStage] ?? STAGE_META.APPLIED;
                const isLastFromMe = thread.lastSenderSide === mySide;
                const hasUnread = thread.unreadCount > 0;

                return (
                  <button
                    key={thread.applicationId}
                    type="button"
                    data-testid={`thread-item-${thread.applicationId}`}
                    onClick={() => handleSelectThread(thread.applicationId)}
                    className={`w-full text-left p-3 flex items-start gap-3 transition-colors cursor-pointer relative ${
                      isSelected
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                        : hasUnread
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="relative shrink-0 mt-0.5">
                      <CounterpartAvatar
                        name={counterpartName}
                        url={counterpartAvatar}
                        isCompany={!isRecruiter}
                        size="w-10 h-10"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p
                          className={`text-xs truncate ${
                            hasUnread
                              ? 'font-semibold text-slate-950 dark:text-white'
                              : 'font-medium text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {counterpartName}
                        </p>
                        <span
                          className={`text-xs whitespace-nowrap shrink-0 tabular-nums ${
                            hasUnread
                              ? 'font-medium text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {thread.lastMessageAt
                            ? timeAgo(thread.lastMessageAt, language)
                            : thread.appliedAt
                            ? timeAgo(thread.appliedAt, language)
                            : ''}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1.5 mt-0.5">
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate">
                          {thread.jobTitle}
                        </p>
                        <span
                          className={`shrink-0 text-[11px] px-1.5 py-0.5 rounded border font-medium ${stageInfo.cls}`}
                        >
                          {isVi ? stageInfo.vi : stageInfo.en}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between gap-1.5">
                        {thread.lastMessage ? (
                          <p
                            className={`text-xs truncate flex items-center gap-1 ${
                              hasUnread
                                ? 'font-medium text-slate-900 dark:text-white'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isLastFromMe && (
                              <span className="shrink-0 inline-flex items-center">
                                {thread.lastMessageReadAt ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </span>
                            )}
                            <span className="truncate">
                              {isLastFromMe ? (isVi ? 'Bạn: ' : 'You: ') : ''}
                              {cleanMessageBrackets(thread.lastMessage)}
                            </span>
                          </p>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                            {isVi ? 'Bắt đầu cuộc trò chuyện' : 'Start conversation'}
                          </span>
                        )}

                        {hasUnread && (
                          <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full text-xs font-mono font-medium tabular-nums bg-emerald-600 text-white flex items-center justify-center">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* COLUMN 2: Center Active Conversation Stream */}
        <div
          className={`flex-1 flex flex-col h-full min-w-0 ${
            !selectedAppId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {activeThread ? (
            <>
              {/* Conversation Header */}
              <div className="h-16 px-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedAppId(null)}
                    aria-label={isVi ? 'Quay lại danh sách hội thoại' : 'Back to conversations'}
                    className="md:hidden min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="relative shrink-0">
                    <CounterpartAvatar
                      name={
                        isRecruiter
                          ? activeThread.candidateName || 'Candidate'
                          : activeThread.companyName || 'Employer'
                      }
                      url={
                        isRecruiter
                          ? activeThread.candidateAvatar ?? null
                          : activeThread.companyLogo ?? null
                      }
                      isCompany={!isRecruiter}
                      size="w-10 h-10"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                        {isRecruiter
                          ? activeThread.candidateName || (isVi ? 'Ứng viên' : 'Candidate')
                          : activeThread.companyName || (isVi ? 'Nhà tuyển dụng' : 'Employer')}
                      </p>
                      <span
                        className={`hidden sm:inline-flex shrink-0 text-xs px-2 py-0.5 rounded-md border font-medium ${activeStageMeta.cls}`}
                      >
                        {isVi ? activeStageMeta.vi : activeStageMeta.en}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate mt-0.5">
                      {activeThread.jobTitle}
                    </p>
                  </div>
                </div>

                {/* Header Right Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={isRecruiter ? `/employer/applicants` : `/jobs/${activeThread.jobId}`}
                    className={`${showContextDrawer ? 'lg:hidden' : ''} inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap`}
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" />
                    <span className="hidden sm:inline">
                      {isRecruiter
                        ? isVi
                          ? 'Hồ sơ ứng viên'
                          : 'Applicant view'
                        : isVi
                        ? 'Xem việc làm'
                        : 'View job'}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setShowContextDrawer((v) => !v)}
                    title={isVi ? 'Đóng/mở thông tin hồ sơ' : 'Toggle application dossier'}
                    aria-label={isVi ? 'Đóng/mở bảng thông tin' : 'Toggle details panel'}
                    className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      showContextDrawer
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {showContextDrawer ? (
                      <PanelRightClose className="w-4 h-4 stroke-[1.5]" />
                    ) : (
                      <PanelRightOpen className="w-4 h-4 stroke-[1.5]" />
                    )}
                    <span>{isVi ? 'Thông tin' : 'Info'}</span>
                  </button>
                </div>
              </div>

              {/* Message Stream */}
              <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 bg-slate-50/50 dark:bg-slate-950/30"
              >
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full text-xs text-slate-500">
                    {isVi ? 'Đang tải lịch sử trò chuyện...' : 'Loading conversation history...'}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4 max-w-lg mx-auto">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3">
                      <MessageSquare className="w-5 h-5 stroke-[1.5]" />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {isVi
                        ? `Bắt đầu cuộc trò chuyện với ${
                            isRecruiter ? activeThread.candidateName : activeThread.companyName
                          }`
                        : `Start chatting with ${
                            isRecruiter ? activeThread.candidateName : activeThread.companyName
                          }`}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                      {isVi
                        ? 'Chọn nhanh một mẫu câu gợi ý bên dưới hoặc nhập tin nhắn trực tiếp:'
                        : 'Choose a quick conversation starter below or type your message:'}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                      {quickTemplates.map((tpl, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setContent(tpl.text);
                            setTimeout(() => {
                              adjustTextareaHeight();
                              textareaRef.current?.focus();
                            }, 10);
                          }}
                          className="p-2.5 rounded-xl text-left text-xs font-medium bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-slate-700 dark:text-slate-200 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 transition-colors cursor-pointer flex items-center gap-2"
                        >
                          <span className="truncate">{tpl.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {messages.map((msg, idx) => {
                      const prev = idx > 0 ? messages[idx - 1] : undefined;
                      const next = idx < messages.length - 1 ? messages[idx + 1] : undefined;
                      const showDateDivider = !prev || !isSameDay(prev.createdAt, msg.createdAt);
                      const groupedWithPrev = isGroupedWithPrev(prev, msg);
                      const groupedWithNext = next ? isGroupedWithPrev(msg, next) : false;
                      const isMe = msg.senderUserId === user?.id;
                      const isLastMyMessage = isMe && msg.id === lastMyMessageId;
                      const isCompanyBubble = msg.senderSide === 'COMPANY';

                      return (
                        <React.Fragment key={msg.id}>
                          {showDateDivider && (
                            <div className="flex items-center justify-center my-4">
                              <span className="px-3 py-1 rounded-md text-xs font-medium bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {formatDayLabel(msg.createdAt, language)}
                              </span>
                            </div>
                          )}

                          <div
                            className={`flex items-end gap-2.5 ${
                              isMe ? 'justify-end' : 'justify-start'
                            } ${groupedWithPrev ? 'mt-1' : 'mt-3.5'}`}
                          >
                            {!isMe && (
                              <div className="w-7 shrink-0">
                                {!groupedWithNext ? (
                                  isCompanyBubble ? (
                                    <CounterpartAvatar
                                      name={activeThread.companyName || msg.senderName || 'Employer'}
                                      url={activeThread.companyLogo ?? null}
                                      isCompany
                                      size="w-7 h-7"
                                    />
                                  ) : (
                                    <Avatar
                                      name={msg.senderName || 'U'}
                                      url={msg.senderAvatar ?? null}
                                      size="w-7 h-7 text-[10px]"
                                    />
                                  )
                                ) : null}
                              </div>
                            )}

                            <div
                              className={`flex flex-col max-w-[88%] sm:max-w-[74%] ${
                                isMe ? 'items-end' : 'items-start'
                              }`}
                            >
                              {!groupedWithPrev && (
                                <div
                                  className={`flex items-center gap-1.5 mb-1 px-1 ${
                                    isMe ? 'flex-row-reverse' : 'flex-row'
                                  }`}
                                >
                                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                    {isMe ? (isVi ? 'Bạn' : 'You') : msg.senderName}
                                  </span>
                                  <span
                                    className={`text-[11px] font-medium px-1.5 py-0.5 rounded ${
                                      isCompanyBubble
                                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                    }`}
                                  >
                                    {isCompanyBubble
                                      ? isVi
                                        ? 'Nhà tuyển dụng'
                                        : 'Hiring team'
                                      : isVi
                                      ? 'Ứng viên'
                                      : 'Candidate'}
                                  </span>
                                </div>
                              )}

                              <div
                                title={formatDateTime(msg.createdAt, language)}
                                className={`px-3.5 py-2.5 text-sm whitespace-pre-wrap leading-relaxed shadow-soft-xs transition-opacity ${
                                  msg.optimistic ? 'opacity-75' : 'opacity-100'
                                } ${
                                  isMe
                                    ? `bg-emerald-600 text-white rounded-2xl ${
                                        groupedWithPrev ? 'rounded-tr-md' : 'rounded-tr-sm'
                                      } ${groupedWithNext ? 'rounded-br-md' : ''}`
                                    : `bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-2xl ${
                                        groupedWithPrev ? 'rounded-tl-md' : 'rounded-tl-sm'
                                      } ${groupedWithNext ? 'rounded-bl-md' : ''}`
                                }`}
                              >
                                <div>{renderMessageContentWithLinks(cleanMessageBrackets(msg.content), isMe)}</div>
                                <div
                                  className={`text-[11px] mt-1 flex items-center justify-end gap-1 tabular-nums ${
                                    isMe ? 'text-emerald-100/95' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  <span>{formatClockTime(msg.createdAt)}</span>
                                </div>
                              </div>

                              {isLastMyMessage && (
                                <div className="flex items-center gap-1 mt-1 px-1 text-[11px] font-semibold">
                                  {msg.optimistic ? (
                                    <span className="text-slate-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3 animate-spin" />
                                      {isVi ? 'Đang gửi...' : 'Sending...'}
                                    </span>
                                  ) : msg.readAt ? (
                                    <span
                                      className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1"
                                      data-testid="message-status-read"
                                    >
                                      <CheckCheck className="w-3.5 h-3.5" />
                                      {isVi
                                        ? `Đã xem lúc ${formatClockTime(msg.readAt)}`
                                        : `Seen at ${formatClockTime(msg.readAt)}`}
                                    </span>
                                  ) : (
                                    <span
                                      className="text-slate-400 dark:text-slate-500 flex items-center gap-1"
                                      data-testid="message-status-sent"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      {isVi ? 'Đã gửi' : 'Sent'}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Composer Bar */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0 relative"
              >
                {/* Emoji Picker Popover */}
                {showEmojiPicker && (
                  <div className="absolute bottom-16 left-3 z-20 p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl flex items-center gap-1">
                    {QUICK_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          setContent((prev) => prev + em);
                          setShowEmojiPicker(false);
                          textareaRef.current?.focus();
                        }}
                        className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-base flex items-center justify-center transition cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                {/* Quick Reply Templates Popover (Clean Floating Menu — Zero Horizontal Scrollbar!) */}
                {showTemplatePopover && (
                  <div className="absolute bottom-16 left-12 z-20 w-80 p-2 bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-soft-xl space-y-1">
                    <div className="px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800">
                      <Zap className="w-3.5 h-3.5 stroke-[1.5]" />
                      {isVi ? 'Mẫu câu trả lời nhanh' : 'Quick reply templates'}
                    </div>
                    {quickTemplates.map((tpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setContent(tpl.text);
                          setShowTemplatePopover(false);
                          setTimeout(() => {
                            adjustTextareaHeight();
                            textareaRef.current?.focus();
                          }, 10);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowEmojiPicker((v) => !v);
                    setShowTemplatePopover(false);
                  }}
                  title={isVi ? 'Biểu tượng cảm xúc' : 'Insert emoji'}
                  aria-label={isVi ? 'Chèn biểu tượng cảm xúc' : 'Insert emoji'}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  <Smile className="w-5 h-5 stroke-[1.5]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowTemplatePopover((v) => !v);
                    setShowEmojiPicker(false);
                  }}
                  title={isVi ? 'Mẫu câu trả lời nhanh' : 'Quick reply templates'}
                  aria-label={isVi ? 'Mở mẫu câu trả lời nhanh' : 'Open quick reply templates'}
                  className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors cursor-pointer shrink-0 ${
                    showTemplatePopover
                      ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50'
                      : 'text-slate-500 hover:text-emerald-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Zap className="w-5 h-5 stroke-[1.5]" />
                </button>

                <div className="flex-1 min-w-0">
                  <textarea
                    ref={textareaRef}
                    data-testid="message-input"
                    aria-label={isVi ? 'Nội dung tin nhắn' : 'Message text'}
                    rows={1}
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      adjustTextareaHeight();
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      isVi
                        ? 'Nhập tin nhắn...'
                        : 'Write a message...'
                    }
                    className="w-full px-3.5 py-2 text-base sm:text-sm bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 resize-none overflow-hidden max-h-28 leading-normal"
                  />
                </div>

                <button
                  type="submit"
                  data-testid="send-message-btn"
                  disabled={!content.trim() || sending}
                  className="px-4 py-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs sm:text-sm font-medium flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4 stroke-[1.5]" />
                  <span className="hidden sm:inline">{isVi ? 'Gửi' : 'Send'}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
              <MessageSquare className="w-12 h-12 mb-3 opacity-30 text-emerald-500" />
              <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                {isVi
                  ? 'Chọn một cuộc trò chuyện ở danh sách bên trái'
                  : 'Select a conversation from the left inbox'}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                {isVi
                  ? 'Mọi hồ sơ ứng tuyển đều được tạo kênh trao đổi trực tiếp giữa Ứng viên và Nhà tuyển dụng.'
                  : 'Every job application automatically opens a direct communication thread between Candidate and Hiring Team.'}
              </p>
            </div>
          )}
        </div>

        {/* COLUMN 3: Right Context Drawer (Unified Architectural Dossier — Zero Nested Cards) */}
        {activeThread && showContextDrawer && (
          <aside className="hidden lg:flex w-[265px] xl:w-[305px] shrink-0 border-l border-slate-200 dark:border-slate-800 bg-[#FAF9F5]/75 dark:bg-[#181715] flex-col h-full overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800">
            {/* Architectural Banner + Counterpart Identity */}
            <div>
              <div className="relative h-20 bg-slate-800 overflow-hidden">
                <img
                  src={
                    !isRecruiter
                      ? resolveCompanyBanner(activeThread.companyName || '') || '/images/employer-hero-boardroom.webp'
                      : '/images/profile-cover-studio.webp'
                  }
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover object-center dark:brightness-[0.72]"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'linear-gradient(180deg, rgba(21,21,19,0.08) 0%, rgba(21,21,19,0.52) 100%)',
                  }}
                  aria-hidden="true"
                />
              </div>

              <div className="px-4 pb-4 text-center -mt-6 relative z-10">
                <div className="inline-flex rounded-xl ring-4 ring-[#FAF9F5] dark:ring-[#181715]">
                  <CounterpartAvatar
                    name={
                      isRecruiter
                        ? activeThread.candidateName || 'Candidate'
                        : activeThread.companyName || 'Employer'
                    }
                    url={
                      isRecruiter
                        ? activeThread.candidateAvatar ?? null
                        : activeThread.companyLogo ?? null
                    }
                    isCompany={!isRecruiter}
                    size="w-12 h-12 text-sm"
                  />
                </div>

                <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-50 leading-tight">
                  {isRecruiter ? activeThread.candidateName : activeThread.companyName}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {isRecruiter
                    ? activeThread.candidateHeadline ||
                      (isVi ? 'Ứng viên Công nghệ thông tin' : 'IT Candidate')
                    : isVi
                    ? 'Đội ngũ Tuyển dụng & Nhân sự'
                    : 'Verified Employer & HR Team'}
                </p>

                {isRecruiter && (
                  <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-left space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {activeThread.candidateEmail && (
                      <a
                        href={`mailto:${activeThread.candidateEmail}`}
                        className="flex items-center gap-1.5 hover:text-emerald-700 dark:hover:text-emerald-400 truncate"
                      >
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                        <span className="truncate">{activeThread.candidateEmail}</span>
                      </a>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      {activeThread.candidatePhone && (
                        <div className="flex items-center gap-1.5 truncate">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                          <span className="truncate font-mono">{activeThread.candidatePhone}</span>
                        </div>
                      )}
                      {activeThread.candidateCity && (
                        <div className="flex items-center gap-1 shrink-0 text-slate-500 dark:text-slate-400">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0 stroke-[1.5]" />
                          <span>{getCityLabel(activeThread.candidateCity, language)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Recruitment Pipeline Progress */}
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {isVi ? 'Tiến độ tuyển dụng' : 'Pipeline stage'}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-md border font-medium ${activeStageMeta.cls}`}
                >
                  {isVi ? activeStageMeta.vi : activeStageMeta.en}
                </span>
              </div>

              {activeThread.currentStage === 'REJECTED' ? (
                <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                  {isVi
                    ? 'Hồ sơ hiện ở trạng thái dừng quy trình tuyển dụng.'
                    : 'This application is currently marked as not selected.'}
                </p>
              ) : (
                <div className="space-y-2 pt-0.5">
                  {PIPELINE_STEPS.map((st, idx) => {
                    const currentStepNum = activeStageMeta.step;
                    const stepNum = idx + 1;
                    const done = stepNum <= currentStepNum;
                    const isCurrent = stepNum === currentStepNum;
                    return (
                      <div key={st.key} className="flex items-center gap-2.5 text-xs">
                        <div
                          className={`w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-mono font-medium shrink-0 ${
                            done
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {done ? <CheckCircle2 className="w-3 h-3" /> : stepNum}
                        </div>
                        <span
                          className={
                            isCurrent
                              ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                              : done
                              ? 'font-medium text-slate-700 dark:text-slate-200'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {isVi ? st.vi : st.en}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Job Context Section */}
            <div className="p-4 space-y-3">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.6]" />
                <span>{isVi ? 'Vị trí ứng tuyển' : 'Target position'}</span>
              </div>

              <div>
                <Link
                  to={`/jobs/${activeThread.jobId}`}
                  className="text-sm font-semibold text-slate-900 dark:text-slate-50 hover:text-emerald-700 dark:hover:text-emerald-400 leading-snug block"
                >
                  {activeThread.jobTitle}
                </Link>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 truncate">
                  <Building2 className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" />
                  <span className="truncate">{activeThread.companyName}</span>
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                {activeThread.jobLocation && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                    <span className="truncate">{getCityLabel(activeThread.jobLocation, language)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  {activeThread.appliedAt && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                      <span className="truncate tabular-nums">
                        {isVi ? 'Nộp: ' : 'Applied: '}
                        {formatDate(activeThread.appliedAt, language)}
                      </span>
                    </div>
                  )}
                  <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                    #{activeThread.applicationId}
                  </span>
                </div>
              </div>

              <div className="pt-1 flex flex-col">
                {isRecruiter ? (
                  <Link to="/employer/applicants" className={`${btnPrimary} w-full py-2 text-xs`}>
                    {isVi ? 'Đánh giá & Chuyển vòng CV' : 'Review & Move Stage'}
                  </Link>
                ) : (
                  <Link to={`/jobs/${activeThread.jobId}`} className={`${btnPrimary} w-full py-2 text-xs`}>
                    {isVi ? 'Xem chi tiết tin tuyển dụng' : 'View job posting'}
                  </Link>
                )}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

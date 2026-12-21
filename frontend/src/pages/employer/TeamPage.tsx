import React, { useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  RotateCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Send,
} from 'lucide-react';
import { teamApi } from '../../lib/api';
import type { TeamOverview, TeamMember, TeamInvitation } from '../../lib/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { usePageTitle } from '../../lib/usePageTitle';
import { ConfirmDialog, Modal, btnPrimary, btnSecondary, inputCls } from '../../components/ui/primitives';

const memberInitials = (name?: string | null, email?: string | null) => {
  const src = (name || email || 'TB').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[parts.length - 2][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
};

export const TeamPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Đội ngũ tuyển dụng' : 'Hiring Team');

  const [overview, setOverview] = useState<TeamOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Invite modal state
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteTitle, setInviteTitle] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'RECRUITER' | 'INTERVIEWER'>('RECRUITER');
  const [inviting, setInviting] = useState(false);

  // Edit member modal
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [editRole, setEditRole] = useState<string>('RECRUITER');
  const [editTitle, setEditTitle] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    danger: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await teamApi.overview();
      setOverview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : isVi ? 'Không thể tải thông tin đội ngũ' : 'Failed to load team');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [isVi]);

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      setInviting(true);
      setError(null);
      await teamApi.invite({
        email: inviteEmail.trim(),
        fullName: inviteName.trim() || undefined,
        jobTitle: inviteTitle.trim() || undefined,
        teamRole: inviteRole,
      });
      setSuccess(isVi ? 'Đã gửi lời mời tham gia thành công!' : 'Invitation sent successfully!');
      setIsInviteOpen(false);
      setInviteEmail('');
      setInviteName('');
      setInviteTitle('');
      fetchOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : isVi ? 'Gửi lời mời thất bại' : 'Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  const handleResend = async (inv: TeamInvitation) => {
    try {
      setError(null);
      await teamApi.resendInvitation(inv.id);
      setSuccess(isVi ? `Đã gửi lại lời mời đến ${inv.email}` : `Resent invitation to ${inv.email}`);
      fetchOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : isVi ? 'Gửi lại lời mời thất bại' : 'Resend failed');
    }
  };

  const handleRevoke = (inv: TeamInvitation) => {
    setConfirmState({
      title: isVi ? 'Thu hồi lời mời?' : 'Revoke invitation?',
      message: isVi ? `Bạn có chắc muốn thu hồi lời mời đã gửi đến ${inv.email}?` : `Revoke the pending invitation sent to ${inv.email}?`,
      confirmLabel: isVi ? 'Thu hồi' : 'Revoke',
      danger: true,
      onConfirm: async () => {
        try {
          setError(null);
          await teamApi.revokeInvitation(inv.id);
          setSuccess(isVi ? 'Đã thu hồi lời mời' : 'Invitation revoked');
          fetchOverview();
        } catch (err) {
          setError(err instanceof Error ? err.message : isVi ? 'Thu hồi lời mời thất bại' : 'Revoke failed');
        }
      },
    });
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    try {
      setSavingEdit(true);
      setError(null);
      await teamApi.updateMember(editingMember.recruiterProfileId, {
        teamRole: editRole,
        jobTitle: editTitle.trim() || undefined,
      });
      setSuccess(isVi ? 'Đã cập nhật thông tin thành viên' : 'Member updated successfully');
      setEditingMember(null);
      fetchOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : isVi ? 'Cập nhật thất bại' : 'Update failed');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleDeactivate = (member: TeamMember) => {
    const isSuspended = member.status === 'SUSPENDED';
    setConfirmState({
      title: isSuspended
        ? isVi ? 'Kích hoạt lại thành viên?' : 'Reactivate member?'
        : isVi ? 'Vô hiệu hóa tài khoản thành viên?' : 'Deactivate member account?',
      message: isSuspended
        ? isVi
          ? `Cho phép ${member.fullName || member.email} đăng nhập lại vào không gian tuyển dụng?`
          : `Allow ${member.fullName || member.email} to access the employer workspace again?`
        : isVi
          ? `Tạm ngưng quyền truy cập của ${member.fullName || member.email} vào không gian tuyển dụng?`
          : `Suspend workspace access for ${member.fullName || member.email}?`,
      confirmLabel: isSuspended ? (isVi ? 'Kích hoạt lại' : 'Reactivate') : isVi ? 'Vô hiệu hóa' : 'Deactivate',
      danger: !isSuspended,
      onConfirm: async () => {
        try {
          setError(null);
          if (isSuspended) {
            await teamApi.reactivateMember(member.recruiterProfileId);
            setSuccess(isVi ? 'Đã kích hoạt lại tài khoản' : 'Account reactivated');
          } else {
            await teamApi.deactivateMember(member.recruiterProfileId);
            setSuccess(isVi ? 'Đã vô hiệu hoá tài khoản' : 'Account deactivated');
          }
          fetchOverview();
        } catch (err) {
          setError(err instanceof Error ? err.message : isVi ? 'Thao tác thất bại' : 'Action failed');
        }
      },
    });
  };

  const roleBadge = (role: string) => {
    if (role === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-[#F2EFE9] border border-slate-300/90 dark:border-slate-600/80">
          <ShieldAlert className="w-3 h-3 stroke-[1.5]" />
          {isVi ? 'Quản trị viên' : 'Admin'}
        </span>
      );
    }
    if (role === 'INTERVIEWER') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/70">
          <Shield className="w-3 h-3 stroke-[1.5]" />
          {isVi ? 'Người phỏng vấn' : 'Interviewer'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70">
        <ShieldCheck className="w-3 h-3 stroke-[1.5]" />
        {isVi ? 'Chuyên viên tuyển dụng' : 'Recruiter'}
      </span>
    );
  };

  const isAdmin = overview?.myRole === 'ADMIN';

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/4" />
          <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50">
            {isVi ? 'Đội ngũ tuyển dụng' : 'Hiring team'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.6]" />
            <span>
              {isVi
                ? `Quản lý thành viên và phân quyền trong doanh nghiệp ${overview?.companyName || ''}`
                : `Manage team members and permissions at ${overview?.companyName || ''}`}
            </span>
          </p>
        </div>

        {isAdmin && (
          <button onClick={() => setIsInviteOpen(true)} className={btnPrimary}>
            <UserPlus className="w-4 h-4" />
            <span>{isVi ? 'Mời thành viên mới' : 'Invite Member'}</span>
          </button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/90 dark:border-rose-800/80 rounded-2xl text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/90 dark:border-emerald-800/80 rounded-2xl text-emerald-700 dark:text-emerald-300 text-sm flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* Members list */}
      <div className="bg-white dark:bg-[#1C1B19] rounded-2xl shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] border border-slate-200/90 dark:border-slate-800 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex justify-between items-center">
          <h2 className="font-editorial text-lg font-medium text-slate-900 dark:text-slate-50">
            {isVi ? 'Thành viên hiện tại' : 'Active Members'}{' '}
            <span className="font-mono text-sm text-slate-500 dark:text-slate-400 tabular-nums">({overview?.members.length || 0})</span>
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {overview?.members.map((m) => (
            <div
              key={m.recruiterProfileId}
              data-testid="team-member-row"
              className={`p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition hover:bg-[#FAF9F5]/80 dark:hover:bg-[#23221F] ${
                m.status === 'SUSPENDED' ? 'opacity-65 bg-slate-50/80 dark:bg-[#171614]' : ''
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-emerald-700 dark:bg-emerald-900/70 border border-emerald-700/20 dark:border-emerald-700/60 text-white dark:text-emerald-200 font-semibold flex items-center justify-center text-sm tracking-tight shrink-0 select-none">
                  {memberInitials(m.fullName, m.email)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-50">
                      {m.fullName || m.email}
                    </span>
                    {m.me && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {isVi ? 'Bạn' : 'You'}
                      </span>
                    )}
                    {roleBadge(m.teamRole)}
                    {m.status === 'SUSPENDED' && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        {isVi ? 'Đã vô hiệu hóa' : 'Suspended'}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{m.email}</span>
                    {m.jobTitle && (
                      <>
                        <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{m.jobTitle}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {isAdmin && !m.me && (
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => {
                      setEditingMember(m);
                      setEditRole(m.teamRole);
                      setEditTitle(m.jobTitle || '');
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200/90 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                  >
                    {isVi ? 'Chỉnh sửa' : 'Edit'}
                  </button>
                  <button
                    onClick={() => handleToggleDeactivate(m)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition cursor-pointer ${
                      m.status === 'SUSPENDED'
                        ? 'border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                        : 'border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                    }`}
                  >
                    {m.status === 'SUSPENDED'
                      ? isVi ? 'Kích hoạt lại' : 'Reactivate'
                      : isVi ? 'Vô hiệu hóa' : 'Deactivate'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pending invitations */}
      {isAdmin && overview?.pendingInvitations && overview.pendingInvitations.length > 0 && (
        <div className="bg-white dark:bg-[#1C1B19] rounded-2xl shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800">
            <h2 className="font-editorial text-lg font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[1.6]" />
              <span>
                {isVi ? 'Lời mời đang chờ kích hoạt' : 'Pending Invitations'}{' '}
                <span className="font-mono text-sm text-slate-500 dark:text-slate-400 tabular-nums">({overview.pendingInvitations.length})</span>
              </span>
            </h2>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {overview.pendingInvitations.map((inv) => (
              <div
                key={inv.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#FAF9F5]/80 dark:hover:bg-[#23221F] transition"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-50">{inv.email}</span>
                    {roleBadge(inv.teamRole)}
                    {inv.expired && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70">
                        {isVi ? 'Đã hết hạn' : 'Expired'}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    {inv.fullName && <span>{inv.fullName}</span>}
                    {inv.jobTitle && <span className="text-slate-700 dark:text-slate-300 font-medium">{inv.jobTitle}</span>}
                    {inv.invitedByName && (
                      <span>{isVi ? `Được mời bởi ${inv.invitedByName}` : `Invited by ${inv.invitedByName}`}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => handleResend(inv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200/90 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Gửi lại' : 'Resend'}</span>
                  </button>
                  <button
                    onClick={() => handleRevoke(inv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Thu hồi' : 'Revoke'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Role Permissions Architectural Reference Ledger */}
      <div className="bg-white dark:bg-[#1C1B19] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
          <h2 className="font-editorial text-lg font-medium text-slate-900 dark:text-slate-50">
            {isVi ? 'Phân quyền vai trò trong không gian tuyển dụng' : 'Workspace Role Permissions'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
            {isVi ? '3 cấp phân quyền chuẩn doanh nghiệp' : '3 enterprise access tiers'}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800">
          <div className="p-5 space-y-2">
            {roleBadge('ADMIN')}
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
              {isVi
                ? 'Toàn quyền quản lý hồ sơ công ty, nâng cấp gói VIP, mời hoặc thu hồi thành viên, đăng tin và phê duyệt Offer.'
                : 'Full control over company branding, VIP subscription, member invitations, job postings, and final offers.'}
            </p>
          </div>
          <div className="p-5 space-y-2">
            {roleBadge('RECRUITER')}
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
              {isVi
                ? 'Đăng và chỉnh sửa tin tuyển dụng, lọc ứng viên, tìm kiếm chủ động trong Kho ứng viên, đặt lịch phỏng vấn và trao đổi.'
                : 'Create and edit job postings, screen applicants, source from Talent Pool, schedule interviews, and message candidates.'}
            </p>
          </div>
          <div className="p-5 space-y-2">
            {roleBadge('INTERVIEWER')}
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
              {isVi
                ? 'Xem lịch phỏng vấn được phân công, đọc CV ứng viên, chấm bảng điểm đánh giá chuyên môn và để lại ghi chú hội đồng.'
                : 'View assigned interview sessions, review candidate CVs, submit technical scorecards, and add hiring notes.'}
            </p>
          </div>
        </div>
      </div>

      {/* Invite Member Modal */}
      {isInviteOpen && (
        <Modal
          title={isVi ? 'Mời đồng nghiệp vào đội ngũ' : 'Invite Team Member'}
          onClose={() => setIsInviteOpen(false)}
        >
          <form onSubmit={handleSendInvite} className="space-y-4">
            <div>
              <label htmlFor="invite-email" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Email công việc' : 'Work Email'} <span className="text-rose-500">*</span>
              </label>
              <input
                id="invite-email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="invite-fullname" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Họ và tên' : 'Full Name'}
              </label>
              <input
                id="invite-fullname"
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder={isVi ? 'Nguyễn Văn B' : 'Jane Doe'}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="invite-title" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Chức danh công việc' : 'Job Title'}
              </label>
              <input
                id="invite-title"
                type="text"
                value={inviteTitle}
                onChange={(e) => setInviteTitle(e.target.value)}
                placeholder={isVi ? 'Engineering Manager / Lead' : 'Engineering Lead'}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="invite-role" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Phân quyền vai trò' : 'Assigned Role'} <span className="text-rose-500">*</span>
              </label>
              <select
                id="invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as 'ADMIN' | 'RECRUITER' | 'INTERVIEWER')}
                className={inputCls}
              >
                <option value="RECRUITER">
                  {isVi ? 'Chuyên viên tuyển dụng (Đăng tin, duyệt hồ sơ, nhắn tin)' : 'Recruiter (Post jobs, manage candidates)'}
                </option>
                <option value="INTERVIEWER">
                  {isVi ? 'Người phỏng vấn (Chỉ xem hồ sơ được phân công, chấm điểm)' : 'Interviewer (Review assigned panel, submit scorecards)'}
                </option>
                <option value="ADMIN">
                  {isVi ? 'Quản trị viên công ty (Toàn quyền quản lý đội ngũ & công ty)' : 'Admin (Full enterprise permissions)'}
                </option>
              </select>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <button type="button" onClick={() => setIsInviteOpen(false)} className={btnSecondary}>
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button type="submit" disabled={inviting} className={btnPrimary}>
                {inviting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{isVi ? 'Gửi thư mời' : 'Send Invite'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <Modal
          title={isVi ? 'Cập nhật thành viên' : 'Edit Member'}
          onClose={() => setEditingMember(null)}
        >
          <form onSubmit={handleSaveMember} className="space-y-4">
            <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                {editingMember.fullName || editingMember.email}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{editingMember.email}</p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Chức danh' : 'Job Title'}
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Vai trò phân quyền' : 'Role'}
              </label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className={inputCls}
              >
                <option value="ADMIN">{isVi ? 'Quản trị viên công ty' : 'Company Admin'}</option>
                <option value="RECRUITER">{isVi ? 'Chuyên viên tuyển dụng' : 'Recruiter'}</option>
                <option value="INTERVIEWER">{isVi ? 'Người phỏng vấn' : 'Interviewer'}</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <button type="button" onClick={() => setEditingMember(null)} className={btnSecondary}>
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button type="submit" disabled={savingEdit} className={btnPrimary}>
                {savingEdit ? (isVi ? 'Đang lưu...' : 'Saving...') : isVi ? 'Lưu thay đổi' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onConfirm={async () => {
          if (!confirmState) return;
          const fn = confirmState.onConfirm;
          setConfirmState(null);
          await fn();
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};

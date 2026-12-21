import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Building2, CheckCircle2, AlertCircle, Lock, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { teamApi } from '../lib/api';
import type { InvitationPreview } from '../lib/types';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../lib/usePageTitle';
import { btnPrimary, inputCls } from '../components/ui/primitives';

export const AcceptInvitationPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { setUserSession } = useAuth();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Chấp nhận lời mời đội ngũ' : 'Accept Team Invitation');

  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    token ? null : isVi ? 'Liên kết lời mời không hợp lệ.' : 'Invalid invitation link.'
  );

  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    teamApi
      .previewInvitation(token)
      .then((data) => {
        if (!active) return;
        setPreview(data);
        if (data.fullName) setFullName(data.fullName);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : isVi ? 'Lời mời không hợp lệ hoặc đã hết hạn' : 'Invalid or expired invitation');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!fullName.trim()) {
      setError(isVi ? 'Vui lòng nhập họ và tên' : 'Please enter your full name');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError(isVi ? 'Mật khẩu cần tối thiểu 8 ký tự, gồm cả chữ và số' : 'Password must be at least 8 characters with both letters and numbers');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const res = await teamApi.acceptInvitation(token, {
        fullName: fullName.trim(),
        password,
        phone: phone.trim() || undefined,
      });
      setUserSession(res);
      navigate('/employer');
    } catch (err) {
      setError(err instanceof Error ? err.message : isVi ? 'Không thể kích hoạt tài khoản' : 'Failed to activate account');
    } finally {
      setSubmitting(false);
    }
  };

  const roleName = (role?: string) => {
    if (role === 'ADMIN') return isVi ? 'Quản trị viên tuyển dụng' : 'Hiring Administrator';
    if (role === 'INTERVIEWER') return isVi ? 'Người phỏng vấn' : 'Interviewer';
    return isVi ? 'Chuyên viên tuyển dụng' : 'Recruiter';
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (error && !preview) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
        <div className="max-w-3xl w-full bg-white dark:bg-[#1C1B19] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-md dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="relative md:col-span-5 min-h-[210px] md:min-h-[340px] bg-[#171614] overflow-hidden">
            <img
              src="/images/auth-studio-light.webp"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover dark:hidden"
            />
            <img
              src="/images/auth-studio-dark.webp"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover hidden dark:block"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151513]/75 via-[#151513]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-2 text-[#F2EFE9]/90 text-xs font-medium">
              <Building2 className="w-4 h-4 stroke-[1.5]" />
              <span>TalentBridge Enterprise ATS</span>
            </div>
          </div>
          <div className="md:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
            <div className="w-11 h-11 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60 rounded-xl flex items-center justify-center mb-5">
              <AlertCircle className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
              {isVi ? 'Không thể mở lời mời' : 'Unable to open invitation'}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2.5 leading-relaxed">{error}</p>
            <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
              <Link to="/login" className={`${btnPrimary} w-full sm:w-auto justify-center whitespace-nowrap`}>
                {isVi ? 'Quay lại đăng nhập' : 'Back to sign in'}
              </Link>
              <Link
                to="/employers"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 h-10 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 transition-colors whitespace-nowrap"
              >
                {isVi ? 'Dành cho nhà tuyển dụng' : 'For employers'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="max-w-4xl w-full bg-white dark:bg-[#1C1B19] rounded-2xl shadow-soft-md dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] overflow-hidden border border-slate-200/90 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12">
        {/* Architectural Day/Night Editorial Left Panel */}
        <div className="relative lg:col-span-5 min-h-[220px] lg:min-h-full bg-[#171614] overflow-hidden flex flex-col justify-between p-7 text-[#F2EFE9]">
          <img
            src="/images/employer-hero-boardroom.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151513]/95 via-[#151513]/65 to-[#151513]/35" />

          <div className="relative z-10 flex items-center gap-2 text-xs font-medium text-[#F2EFE9]/90">
            <Building2 className="w-4 h-4 stroke-[1.5] text-emerald-400" />
            <span>{preview?.companyName || 'TalentBridge Enterprise'}</span>
          </div>

          <div className="relative z-10 space-y-3 mt-10">
            <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight leading-tight text-[#F2EFE9]">
              {isVi ? 'Gia nhập đội ngũ tuyển dụng' : 'Join the hiring team'}
            </h1>
            <p className="text-xs sm:text-sm text-[#D6D2C7] leading-relaxed">
              {isVi
                ? 'Kích hoạt tài khoản thành viên để đồng bộ quy trình phỏng vấn, đánh giá ứng viên và trao đổi trực tiếp cùng đội ngũ.'
                : 'Activate your team account to collaborate on candidate screening, interviews, and hiring decisions.'}
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-9">
          <dl className="pb-5 mb-6 border-b border-slate-200/80 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Email công việc' : 'Work Email'}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100 truncate">{preview?.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Vai trò phân công' : 'Assigned Role'}</dt>
              <dd className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
                {roleName(preview?.teamRole)}
              </dd>
            </div>
            {preview?.invitedByName && (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Người mời' : 'Invited by'}</dt>
                <dd className="text-slate-700 dark:text-slate-300">{preview.invitedByName}</dd>
              </div>
            )}
          </dl>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 stroke-[1.5]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="accept-fullname" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Họ và tên' : 'Full Name'} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 stroke-[1.5]" />
                <input
                  id="accept-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isVi ? 'Nguyễn Văn A' : 'John Doe'}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="accept-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Thiết lập mật khẩu' : 'Create Password'} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 stroke-[1.5]" />
                <input
                  id="accept-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isVi ? 'Tối thiểu 8 ký tự gồm chữ & số' : 'Min 8 chars with letters & numbers'}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="accept-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isVi ? 'Số điện thoại (tùy chọn)' : 'Phone Number (optional)'}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 stroke-[1.5]" />
                <input
                  id="accept-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912345678"
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className={`${btnPrimary} w-full py-2.5 mt-3`}>
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isVi ? 'Kích hoạt tài khoản & Tham gia' : 'Activate Account & Join'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
            <span>{isVi ? 'Bảo mật bởi hệ thống TalentBridge Enterprise ATS' : 'Secured by TalentBridge Enterprise ATS'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { userApi, companyApi } from '../../lib/api';
import type { Company, UserProfile } from '../../lib/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { CITIES, getCityLabel } from '../../lib/format';
import { usePageTitle } from '../../lib/usePageTitle';
import { CompanyAvatar, btnPrimary, inputCls, resolveCompanyBanner } from '../../components/ui/primitives';

export const EmployerCompanyPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Hồ sơ công ty tuyển dụng' : 'Company profile');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [website, setWebsite] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [industry, setIndustry] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    let active = true;
    userApi
      .getMe()
      .then(async (me) => {
        if (!active) return;
        setProfile(me);
        if (me.companyId) {
          const comp = await companyApi.get(me.companyId);
          if (!active) return;
          setCompany(comp);
          setName(comp.name || '');
          setLogoUrl(comp.logoUrl || '');
          setBannerUrl(comp.bannerUrl || '');
          setWebsite(comp.website || '');
          setCompanySize(comp.companySize || '');
          setIndustry(comp.industry || '');
          setAddress(comp.address || '');
          setCity(comp.city || '');
          setDescription(comp.description || '');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : isVi ? 'Không thể tải hồ sơ công ty' : 'Failed to load company profile');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isVi]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company?.id) return;
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      const updated = await companyApi.update(company.id, {
        name: name.trim(),
        logoUrl: logoUrl.trim() || undefined,
        bannerUrl: bannerUrl.trim() || undefined,
        website: website.trim() || undefined,
        companySize: companySize || undefined,
        industry: industry.trim() || undefined,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        description: description.trim() || undefined,
      });
      setCompany(updated);
      setSuccess(isVi ? 'Đã lưu thông tin công ty thành công!' : 'Company details saved successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : isVi ? 'Lưu thất bại' : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="h-48 bg-slate-200/70 dark:bg-slate-800 animate-pulse rounded-2xl" />
      </div>
    );
  }

  const isAdmin = profile?.teamRole === 'ADMIN' || profile?.isCompanyAdmin;
  const fieldCls = `${inputCls} disabled:bg-slate-100/80 dark:disabled:bg-slate-800/70 disabled:text-slate-500`;
  const previewName = name || company?.name || profile?.companyName || '';
  const bannerSrc = resolveCompanyBanner(previewName, company?.bannerUrl);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50">
          {isVi ? 'Hồ sơ công ty tuyển dụng' : 'Company profile'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5">
          {isVi
            ? 'Cập nhật thương hiệu, thông tin giới thiệu và quy mô doanh nghiệp trên TalentBridge'
            : 'Update company branding, description, and enterprise details on TalentBridge'}
        </p>
      </div>

      {/* Live Brand Cover Preview */}
      {previewName && (
        <div className="mb-6 bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-sm">
          <div className="relative h-32 sm:h-36 bg-slate-800 overflow-hidden">
            <img
              src={bannerSrc || '/images/employer-hero-boardroom.webp'}
              alt={`${previewName} cover`}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(180deg, rgba(21,21,19,0.10) 0%, rgba(21,21,19,0.52) 100%)',
              }}
              aria-hidden="true"
            />
          </div>
          <div className="px-6 pb-5 flex items-center gap-4 -mt-8 relative z-10">
            <div className="rounded-xl ring-4 ring-white dark:ring-[#1C1B19] shadow-soft-xs shrink-0">
              <CompanyAvatar name={previewName} logoUrl={logoUrl || company?.logoUrl} size="lg" />
            </div>
            <div className="pt-9 min-w-0">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.6]" />
                <p className="font-semibold text-base text-slate-900 dark:text-slate-50 truncate">{previewName}</p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {[
                  industry || company?.industry,
                  (city || company?.city) ? getCityLabel(city || company?.city, language) : '',
                  companySize || company?.companySize,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-2xl text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl text-emerald-700 dark:text-emerald-300 text-sm flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1C1B19] rounded-2xl p-6 sm:p-8 shadow-soft-sm border border-slate-200/90 dark:border-slate-800 space-y-5">
        <div>
          <label htmlFor="company-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            {isVi ? 'Tên công ty' : 'Company Name'} <span className="text-rose-500">*</span>
          </label>
          <input
            id="company-name"
            type="text"
            required
            disabled={!isAdmin}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company-logo" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              {isVi ? 'Đường dẫn ảnh Logo' : 'Logo URL'}
            </label>
            <input
              id="company-logo"
              type="text"
              disabled={!isAdmin}
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://.../logo.png"
              className={fieldCls}
            />
          </div>

          <div>
            <label htmlFor="company-banner" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              {isVi ? 'Đường dẫn ảnh bìa' : 'Banner URL'}
            </label>
            <input
              id="company-banner"
              type="text"
              disabled={!isAdmin}
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://.../banner.jpg"
              className={fieldCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company-website" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Website
            </label>
            <input
              id="company-website"
              type="text"
              disabled={!isAdmin}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://company.com"
              className={fieldCls}
            />
          </div>

          <div>
            <label htmlFor="company-size" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              {isVi ? 'Quy mô công ty' : 'Company Size'}
            </label>
            <select
              id="company-size"
              disabled={!isAdmin}
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              className={fieldCls}
            >
              <option value="">{isVi ? '-- Chọn quy mô --' : '-- Select size --'}</option>
              {[...new Set(['1-50', '50-200', '200-500', '500+', '500-1000', '1000+', ...(companySize ? [companySize] : [])])].map((sz) => (
                <option key={sz} value={sz}>
                  {sz} {isVi ? 'nhân viên' : 'employees'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company-industry" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              {isVi ? 'Ngành nghề' : 'Industry'}
            </label>
            <input
              id="company-industry"
              type="text"
              disabled={!isAdmin}
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Fintech, E-commerce, AI..."
              className={fieldCls}
            />
          </div>

          <div>
            <label htmlFor="company-city" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              {isVi ? 'Thành phố' : 'City'}
            </label>
            <select
              id="company-city"
              disabled={!isAdmin}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={fieldCls}
            >
              <option value="">{isVi ? '-- Chọn thành phố --' : '-- Select city --'}</option>
              {[...new Set([...CITIES, ...(city ? [city] : [])])].map((c) => (
                <option key={c} value={c}>
                  {getCityLabel(c, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="company-address" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            {isVi ? 'Địa chỉ trụ sở' : 'Office Address'}
          </label>
          <input
            id="company-address"
            type="text"
            disabled={!isAdmin}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={isVi ? 'Tầng X, Toà nhà Y, Đường Z...' : 'Floor X, Building Y, Street Z...'}
            className={fieldCls}
          />
        </div>

        <div>
          <label htmlFor="company-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            {isVi ? 'Giới thiệu công ty' : 'About Company'}
          </label>
          <textarea
            id="company-desc"
            rows={5}
            disabled={!isAdmin}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={isVi ? 'Mô tả về văn hoá, sứ mệnh và môi trường làm việc...' : 'Describe company culture, mission, and work environment...'}
            className={fieldCls}
          />
        </div>

        {isAdmin ? (
          <div className="flex justify-end pt-3">
            <button type="submit" disabled={saving} className={btnPrimary}>
              <Save className="w-4 h-4 stroke-[1.5]" />
              <span>{saving ? (isVi ? 'Đang lưu...' : 'Saving...') : isVi ? 'Lưu thông tin công ty' : 'Save Details'}</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
            {isVi
              ? 'Chỉ Quản trị viên công ty mới có quyền cập nhật thông tin hồ sơ doanh nghiệp.'
              : 'Only company administrators have permission to modify company profile details.'}
          </p>
        )}
      </form>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  Scale,
  Copy,
  Check,
  Download,
  FileText,
  CheckCircle2,
  TrendingUp,
  Briefcase,
  HeartHandshake,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface OfferPackage {
  company: string;
  monthlyBase: number; // VNĐ
  monthsPerYear: number; // e.g. 13 or 14
  annualBonus: number; // KPI bonus in VNĐ
  annualRsu: number; // Equity / Stock in VNĐ
  annualBenefits: number; // Health, allowances in VNĐ
}

export const OfferNegotiationStudio: React.FC<{ onFindMatchingJobs?: () => void }> = ({ onFindMatchingJobs: _onFindMatchingJobs }) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const isVi = language === 'vi';
  const senderName = user?.fullName?.trim() || (isVi ? '[Tên của bạn]' : '[Your Name]');

  // Current package vs Target Offer package
  const [currentOffer, setCurrentOffer] = useState<OfferPackage>({
    company: isVi ? 'Công ty hiện tại' : 'Current Company',
    monthlyBase: 42000000,
    monthsPerYear: 13,
    annualBonus: 40000000,
    annualRsu: 0,
    annualBenefits: 25000000
  });

  const [newOffer, setNewOffer] = useState<OfferPackage>({
    company: 'VNG Corporation',
    monthlyBase: 62000000,
    monthsPerYear: 13,
    annualBonus: 90000000,
    annualRsu: 80000000,
    annualBenefits: 45000000
  });

  const [counterTargetPercent, setCounterTargetPercent] = useState<number>(12); // +12% counter-offer
  const [negotiationTone, setNegotiationTone] = useState<'value' | 'competitive' | 'benefits'>('value');
  const [copied, setCopied] = useState(false);

  // Computations
  const currentTC = useMemo(() => {
    const annualBase = currentOffer.monthlyBase * currentOffer.monthsPerYear;
    return annualBase + currentOffer.annualBonus + currentOffer.annualRsu + currentOffer.annualBenefits;
  }, [currentOffer]);

  const newTC = useMemo(() => {
    const annualBase = newOffer.monthlyBase * newOffer.monthsPerYear;
    return annualBase + newOffer.annualBonus + newOffer.annualRsu + newOffer.annualBenefits;
  }, [newOffer]);

  const tcDiff = newTC - currentTC;
  const tcPercentIncrease = currentTC > 0 ? Math.round((tcDiff / currentTC) * 100) : 0;

  // Counter proposal calculation
  const proposedBase = Math.round(newOffer.monthlyBase * (1 + counterTargetPercent / 100));
  const proposedTC = Math.round(newTC + (proposedBase - newOffer.monthlyBase) * newOffer.monthsPerYear);

  // Split formatted currency into numeric part + localized unit so Vietnamese letters stay in clean sans
  const splitVnd = (num: number): { value: string; unit: string } => {
    const abs = Math.abs(num);
    if (abs >= 1_000_000_000) {
      return { value: (num / 1_000_000_000).toFixed(2), unit: isVi ? 'Tỷ VNĐ' : 'B VND' };
    }
    return { value: (num / 1_000_000).toFixed(0), unit: isVi ? 'Triệu VNĐ' : 'M VND' };
  };

  // Plain-text formatter (for email scripts & prose)
  const formatVnd = (num: number) => {
    const { value, unit } = splitVnd(num);
    return isVi ? `${value} ${unit}` : `${value}${unit}`;
  };

  const renderVnd = (num: number, suffix?: string) => {
    const { value, unit } = splitVnd(num);
    return (
      <>
        <span className="font-mono tabular-nums">{value}</span>
        <span className="font-sans">
          {isVi ? ` ${unit}` : unit}
          {suffix ?? ''}
        </span>
      </>
    );
  };

  // Positive, sensible sign-on bonus proposal (6 months of monthly delta, min 15M VND)
  const suggestedSignOnBonus = Math.max(15_000_000, Math.round(Math.max(0, proposedBase - newOffer.monthlyBase) * 6));

  // AI Generated Counter-Offer Email Script
  const counterScript = useMemo(() => {
    if (isVi) {
      if (negotiationTone === 'value') {
        return `Kính gửi Ban Tuyển dụng & Tech Lead ${newOffer.company},

Trước hết, tôi xin chân thành cảm ơn Quý công ty đã đánh giá cao năng lực và gửi cho tôi thư mời làm việc (Job Offer). Tôi thực sự ấn tượng với định hướng phát triển sản phẩm cũng như văn hóa kỹ thuật cởi mở tại ${newOffer.company}.

Sau khi tìm hiểu kỹ lưỡng về yêu cầu trách nhiệm cũng như dựa trên năng lực chuyên môn và mức đóng góp tôi có thể tạo ra ngay trong quý đầu tiên, tôi xin phép được đề xuất mức lương cơ bản là ${formatVnd(proposedBase)}/tháng (tương đương ${formatVnd(proposedTC)}/năm tổng đãi ngộ).

Với kinh nghiệm xây dựng hệ thống chịu tải cao và kinh nghiệm dẫn dắt các dự án quy mô lớn, tôi tự tin sẽ giúp đội ngũ rút ngắn 30% thời gian triển khai tính năng và đảm bảo chất lượng hệ thống ở mức cao nhất.

Nếu mức điều chỉnh trên được đồng thuận, tôi sẵn sàng xác nhận nhận việc ngay và hoàn tất thủ tục bàn giao để gia nhập đội ngũ sớm nhất.

Rất mong nhận được phản hồi từ Quý công ty.
Trân trọng,
${senderName}`;
      } else if (negotiationTone === 'competitive') {
        return `Kính gửi Ban Tuyển dụng ${newOffer.company},

Tôi xin chân thành cảm ơn Quý công ty đã gửi lời mời gia nhập đội ngũ. ${newOffer.company} luôn là một trong những lựa chọn hàng đầu trong định hướng sự nghiệp của tôi.

Hiện tại, tôi cũng đang nhận được một lời mời làm việc từ một tập đoàn công nghệ lớn khác với gói đãi ngộ ở mức ${formatVnd(proposedTC)}/năm. Tuy nhiên, tôi đánh giá cao môi trường kỹ thuật và các bài toán thách thức tại ${newOffer.company} hơn.

Để có thể an tâm đưa ra quyết định gắn bó lâu dài cùng công ty, tôi hy vọng có thể trao đổi thêm để nâng mức lương cơ bản lên ${formatVnd(proposedBase)}/tháng.

Rất hy vọng chúng ta có thể thống nhất được con số phù hợp cho cả hai bên.
Trân trọng,
${senderName}`;
      } else {
        return `Kính gửi Ban Tuyển dụng ${newOffer.company},

Tôi xin cảm ơn Quý công ty đã gửi thư mời làm việc. Tôi đánh giá rất cao sự chuyên nghiệp và minh bạch trong suốt quy trình phỏng vấn vừa qua.

Về mức lương cơ bản ${formatVnd(newOffer.monthlyBase)}/tháng, tôi hoàn toàn tôn trọng khung ngân sách hiện tại của công ty. Tuy nhiên, để tạo điều kiện làm việc tối ưu và gắn kết lâu dài, tôi xin phép đề xuất bổ sung thêm quyền lợi:
1. Hỗ trợ chế độ Hybrid linh hoạt (2 ngày làm việc từ xa/tuần).
2. Hỗ trợ khoản Sign-on Bonus một lần trị giá ${formatVnd(suggestedSignOnBonus)} hoặc nâng số ngày phép năm lên 16 ngày.

Tôi rất mong sớm có cơ hội được đồng hành và cống hiến cho sự phát triển của ${newOffer.company}.
Trân trọng,
${senderName}`;
      }
    } else if (negotiationTone === 'competitive') {
      return `Dear ${newOffer.company} Hiring Team,

Thank you very much for extending the offer. ${newOffer.company} remains my top choice given the product vision and engineering challenges ahead.

I am currently holding a competing offer valued at approximately ${formatVnd(proposedTC)}/year. That said, I strongly prefer joining ${newOffer.company}. If we could align on a monthly base salary of ${formatVnd(proposedBase)}, I would be delighted to sign and commit immediately.

Thank you for your consideration, and I look forward to hearing from you.
Warm regards,
${senderName}`;
    } else if (negotiationTone === 'benefits') {
      return `Dear ${newOffer.company} Hiring Team,

Thank you for the offer and for the transparent interview process. I respect the proposed base salary of ${formatVnd(newOffer.monthlyBase)}/month within your current band.

To help bridge the overall package, I would love to explore adding:
1. Flexible Hybrid arrangement (2 remote days per week).
2. A one-time sign-on bonus of ${formatVnd(suggestedSignOnBonus)} or 16 annual leave days.

I am genuinely excited to contribute to ${newOffer.company} and look forward to finalizing the details together.
Warm regards,
${senderName}`;
    } else {
      return `Dear ${newOffer.company} Hiring Team,

Thank you very much for extending the offer. I am genuinely excited about the product vision and the high-impact engineering culture at ${newOffer.company}.

Based on my specialized background in scaling high-throughput architectures and the market benchmark for this role, I would like to propose a monthly base salary of ${formatVnd(proposedBase)} (Total Compensation of ${formatVnd(proposedTC)}/year).

At this rate, I am confident in delivering immediate value to the engineering roadmap and would be thrilled to sign the offer promptly.

Thank you for your consideration, and I look forward to your thoughts.
Warm regards,
${senderName}`;
    }
  }, [isVi, negotiationTone, newOffer, proposedBase, proposedTC, suggestedSignOnBonus, senderName]);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(counterScript)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => undefined);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([counterScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Counter_Offer_${newOffer.company.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Short readable VND hint for numeric inputs so users never have to count zeros
  const shortVnd = (n: number) => {
    if (!Number.isFinite(n) || n <= 0) return '0';
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} ${isVi ? 'tỷ' : 'B'}`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)} ${isVi ? 'tr' : 'M'}`;
    return new Intl.NumberFormat('vi-VN').format(n);
  };

  const formatNumericInput = (n: number) =>
    Number.isFinite(n) && n > 0 ? new Intl.NumberFormat(isVi ? 'vi-VN' : 'en-US').format(n) : '0';

  const parseNumericInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    return digits ? Number(digits) : 0;
  };

  const offerFieldCls =
    'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-colors';

  const maxTC = Math.max(currentTC, newTC, 1);
  const currentBarPct = Math.max(8, Math.round((currentTC / maxTC) * 100));
  const newBarPct = Math.max(8, Math.round((newTC / maxTC) * 100));

  return (
    <div className="space-y-6" data-testid="offer-negotiation-studio">
      {/* 1. Architectural Total Compensation Summary Strip (Zero Nested Cards) */}
      <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 shadow-soft-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800">
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl sm:text-[26px] font-normal text-slate-900 dark:text-slate-50 tracking-tight leading-snug">
              {isVi ? 'Đánh giá tổng đãi ngộ & kịch bản trao đổi' : 'Total compensation & counter-offer studio'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {isVi
                ? 'So sánh tổng thu nhập năm (Lương cứng + Thưởng KPI + RSU + Phúc lợi) và tự động tạo thư thương lượng chuyên nghiệp.'
                : 'Compare annual Total Compensation (Base + Bonus + Equity + Perks) and generate structured negotiation drafts.'}
            </p>
          </div>

          {/* Visual A vs B Total Comp Bars */}
          <div className="space-y-2.5 pt-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-medium text-slate-600 dark:text-slate-400 truncate">A · {currentOffer.company}</span>
                <span className="text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                  {renderVnd(currentTC, `/${isVi ? 'năm' : 'yr'}`)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-slate-400 dark:bg-slate-500 transition-[width] duration-300" style={{ width: `${currentBarPct}%` }} />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-medium text-emerald-800 dark:text-emerald-300 truncate">B · {newOffer.company}</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  {renderVnd(newTC, `/${isVi ? 'năm' : 'yr'}`)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-[width] duration-300" style={{ width: `${newBarPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Uplift Readout */}
        <div className="lg:col-span-5 p-6 sm:p-7 bg-[#FAF9F5]/80 dark:bg-[#171614] flex flex-col justify-center">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.6]" />
            <span>{isVi ? 'Chênh lệch tổng đãi ngộ năm' : 'Annual total comp uplift'}</span>
          </span>
          <div className="flex items-baseline gap-2.5 mt-2 flex-wrap">
            <span className={`font-mono tabular-nums text-4xl font-semibold ${tcPercentIncrease >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {tcPercentIncrease >= 0 ? `+${tcPercentIncrease}` : tcPercentIncrease}%
            </span>
            <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">
              ({tcDiff >= 0 ? '+' : ''}{renderVnd(tcDiff, `/${isVi ? 'năm' : 'yr'}`)})
            </span>
          </div>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {isVi
              ? `Đề xuất thương lượng +${counterTargetPercent}% đưa tổng đãi ngộ mục tiêu lên ${formatVnd(proposedTC)}/năm.`
              : `A +${counterTargetPercent}% counter brings target total compensation to ${formatVnd(proposedTC)}/yr.`}
          </p>
        </div>
      </div>

      {/* 2. Side-by-Side Offer Package Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Column A: Current Package */}
        <div className="bg-white dark:bg-[#1C1B19] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-soft-xs space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 font-mono text-xs font-medium">
                A
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {isVi ? 'Thu nhập hiện tại' : 'Current compensation'}
                </h3>
                <p className="text-xs text-slate-500">{currentOffer.company}</p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
              {renderVnd(currentTC, `/${isVi ? 'năm' : 'yr'}`)}
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                {isVi ? 'Tên công ty / Vị trí hiện tại' : 'Company / current role'}
              </label>
              <input
                type="text"
                data-testid="input-current-company"
                value={currentOffer.company}
                onChange={(e) => setCurrentOffer({ ...currentOffer, company: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400">
                    {isVi ? 'Lương cứng/tháng' : 'Base monthly'}
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{shortVnd(currentOffer.monthlyBase)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  data-testid="input-current-base"
                  value={formatNumericInput(currentOffer.monthlyBase)}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, monthlyBase: parseNumericInput(e.target.value) })}
                  className={offerFieldCls}
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Số tháng lương/năm' : 'Months / year'}
                </label>
                <select
                  value={currentOffer.monthsPerYear}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, monthsPerYear: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-colors cursor-pointer"
                >
                  <option value={12}>{isVi ? '12 tháng' : '12 months'}</option>
                  <option value={13}>{isVi ? '13 tháng (+T13)' : '13 mos (+13th)'}</option>
                  <option value={14}>{isVi ? '14 tháng' : '14 months'}</option>
                  <option value={15}>{isVi ? '15 tháng' : '15 months'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400">
                    {isVi ? 'Thưởng KPI/năm' : 'Annual bonus'}
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{shortVnd(currentOffer.annualBonus)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(currentOffer.annualBonus)}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, annualBonus: parseNumericInput(e.target.value) })}
                  className={offerFieldCls}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400">
                    {isVi ? 'Phúc lợi/năm' : 'Annual perks'}
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{shortVnd(currentOffer.annualBenefits)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(currentOffer.annualBenefits)}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, annualBenefits: parseNumericInput(e.target.value) })}
                  className={offerFieldCls}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Column B: New Job Offer */}
        <div className="bg-white dark:bg-[#1C1B19] rounded-2xl p-6 border border-emerald-200 dark:border-emerald-800/70 shadow-soft-xs space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-mono text-xs font-medium">
                B
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {newOffer.company}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">{isVi ? 'Offer đang cân nhắc' : 'Target offer'}</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
              {renderVnd(newTC, `/${isVi ? 'năm' : 'yr'}`)}
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                {isVi ? 'Tên công ty tuyển dụng' : 'Hiring company'}
              </label>
              <input
                type="text"
                data-testid="input-new-company"
                value={newOffer.company}
                onChange={(e) => setNewOffer({ ...newOffer, company: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400">
                    {isVi ? 'Lương cứng/tháng' : 'Base monthly'}
                  </label>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums font-medium">{shortVnd(newOffer.monthlyBase)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  data-testid="input-new-base"
                  value={formatNumericInput(newOffer.monthlyBase)}
                  onChange={(e) => setNewOffer({ ...newOffer, monthlyBase: parseNumericInput(e.target.value) })}
                  className={`${offerFieldCls} font-medium`}
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Số tháng lương/năm' : 'Months / year'}
                </label>
                <select
                  value={newOffer.monthsPerYear}
                  onChange={(e) => setNewOffer({ ...newOffer, monthsPerYear: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-colors cursor-pointer"
                >
                  <option value={12}>{isVi ? '12 tháng' : '12 months'}</option>
                  <option value={13}>{isVi ? '13 tháng (+T13)' : '13 mos (+13th)'}</option>
                  <option value={14}>{isVi ? '14 tháng' : '14 months'}</option>
                  <option value={15}>{isVi ? '15 tháng' : '15 months'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1 gap-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {isVi ? 'Thưởng KPI' : 'Bonus'}
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">{shortVnd(newOffer.annualBonus)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(newOffer.annualBonus)}
                  onChange={(e) => setNewOffer({ ...newOffer, annualBonus: parseNumericInput(e.target.value) })}
                  className={`${offerFieldCls} text-xs`}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1 gap-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {isVi ? 'RSU / Cổ phiếu' : 'Equity / RSU'}
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">{shortVnd(newOffer.annualRsu)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(newOffer.annualRsu)}
                  onChange={(e) => setNewOffer({ ...newOffer, annualRsu: parseNumericInput(e.target.value) })}
                  className={`${offerFieldCls} text-xs`}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between mb-1 gap-1">
                  <label className="font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {isVi ? 'Phúc lợi/năm' : 'Annual perks'}
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">{shortVnd(newOffer.annualBenefits)}</span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumericInput(newOffer.annualBenefits)}
                  onChange={(e) => setNewOffer({ ...newOffer, annualBenefits: parseNumericInput(e.target.value) })}
                  className={`${offerFieldCls} text-xs`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Counter-Offer Negotiation Script (Flattened Hairline Layout) */}
      <div className="bg-white dark:bg-[#1C1B19] rounded-2xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-soft-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400 stroke-[1.6]" />
              <span>{isVi ? 'Kịch bản đàm phán lương (Mẫu gợi ý)' : 'Counter-offer script'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isVi ? 'Lập luận dựa trên đóng góp chuyên môn và định vị thị trường' : 'Clear reasoning anchored on business value and market benchmarks'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="btn-copy-counter-script"
              onClick={handleCopyScript}
              className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors duration-150 cursor-pointer flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" /> : <Copy className="w-4 h-4 stroke-[1.5]" />}
              <span>{copied ? (isVi ? 'Đã sao chép' : 'Copied') : (isVi ? 'Sao chép thư' : 'Copy script')}</span>
            </button>

            <button
              type="button"
              data-testid="btn-download-counter-script"
              onClick={handleDownloadTxt}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium transition-colors duration-150 cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 stroke-[1.5]" />
              <span>{isVi ? 'Tải file TXT' : 'Download TXT'}</span>
            </button>
          </div>
        </div>

        {/* Tone and Target Sliders (Flush Hairline Band) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          {/* Tone Selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
              {isVi ? 'Chiến lược đàm phán chính:' : 'Negotiation approach:'}
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                data-testid="tone-btn-value"
                onClick={() => setNegotiationTone('value')}
                className={`p-2.5 rounded-lg border text-center font-medium transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  negotiationTone === 'value'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FAF9F5] dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
                <span>{isVi ? 'Giá trị cao' : 'Value'}</span>
              </button>

              <button
                type="button"
                data-testid="tone-btn-competitive"
                onClick={() => setNegotiationTone('competitive')}
                className={`p-2.5 rounded-lg border text-center font-medium transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  negotiationTone === 'competitive'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FAF9F5] dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
                <span>{isVi ? 'Cạnh tranh' : 'Competing'}</span>
              </button>

              <button
                type="button"
                data-testid="tone-btn-benefits"
                onClick={() => setNegotiationTone('benefits')}
                className={`p-2.5 rounded-lg border text-center font-medium transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  negotiationTone === 'benefits'
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FAF9F5] dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <HeartHandshake className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
                <span>{isVi ? 'Phúc lợi' : 'Perks'}</span>
              </button>
            </div>
          </div>

          {/* Counter Target % */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>{isVi ? 'Mức đề xuất tăng thêm:' : 'Counter target uplift:'}</span>
              <span className="text-emerald-700 dark:text-emerald-400 text-sm font-semibold whitespace-nowrap">
                <span className="font-mono tabular-nums">+{counterTargetPercent}%</span>{' '}
                <span className="text-xs font-medium">({renderVnd(proposedBase, `/${isVi ? 'tháng' : 'mo'}`)})</span>
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="25"
              step="1"
              value={counterTargetPercent}
              onChange={(e) => setCounterTargetPercent(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              <span><span className="font-mono">+5%</span> {isVi ? '(An toàn)' : '(Safe)'}</span>
              <span><span className="font-mono">+12%</span> {isVi ? '(Khuyến nghị)' : '(Recommended)'}</span>
              <span><span className="font-mono">+25%</span> {isVi ? '(Cao)' : '(High)'}</span>
            </div>
          </div>
        </div>

        {/* Live Script Preview Area */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
            {isVi ? 'Nội dung thư phản hồi sẵn sàng gửi:' : 'Ready-to-send email draft:'}
          </label>
          <div
            data-testid="counter-script-preview"
            className="p-5 sm:p-6 rounded-xl bg-[#FAF9F5] dark:bg-[#161513] text-slate-800 dark:text-[#F2EFE9] font-sans text-sm leading-[1.7] border border-slate-200/80 dark:border-slate-800 whitespace-pre-wrap selectable-text"
          >
            {counterScript}
          </div>
        </div>

        {/* 4 Golden Rules Strip (Hairline-Divided, Zero Nested Cards) */}
        <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 text-xs">
          {[
            {
              title: isVi ? 'Chờ văn bản chính thức' : 'Wait for written offer',
              desc: isVi
                ? 'Chỉ bắt đầu đàm phán khi đã có Written Offer chính thức từ HR.'
                : 'Start negotiating only after receiving the formal written offer from HR.',
            },
            {
              title: isVi ? 'Tính trên tổng đãi ngộ' : 'Focus on total comp',
              desc: isVi
                ? 'Đừng chỉ nhìn lương cơ bản, tính cả thưởng, RSU và chính sách bảo hiểm.'
                : 'Look beyond base salary — factor in bonuses, equity/RSUs, and benefits.',
            },
            {
              title: isVi ? 'Gắn với giá trị tạo ra' : 'Anchor on impact',
              desc: isVi
                ? 'Chứng minh mức đề xuất tương xứng với kết quả bạn mang lại cho đội ngũ.'
                : 'Tie your counter-offer to measurable impact and outcomes you will deliver.',
            },
            {
              title: isVi ? 'Thái độ xây dựng' : 'Stay collaborative',
              desc: isVi
                ? 'Thể hiện sự thiện chí muốn đồng hành và tinh thần trao đổi cởi mở.'
                : 'Express genuine interest in joining while negotiating constructively.',
            },
          ].map((rule) => (
            <div key={rule.title} className="space-y-1">
              <span className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.6]" />
                <span>{rule.title}</span>
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{rule.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

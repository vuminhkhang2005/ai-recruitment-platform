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

  // Formatter (respects active language)
  const formatVnd = (num: number) => {
    const abs = Math.abs(num);
    if (abs >= 1_000_000_000) {
      return (num / 1_000_000_000).toFixed(2) + (isVi ? ' Tỷ VNĐ' : 'B VND');
    }
    return (num / 1_000_000).toFixed(0) + (isVi ? ' Triệu VNĐ' : 'M VND');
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

  return (
    <div className="space-y-6" data-testid="offer-negotiation-studio">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-7 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Scale className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>{isVi ? 'So sánh offer & tổng thu nhập (Total Compensation)' : 'Offer comparison & total compensation'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50 tracking-tight">
              {isVi ? 'Đánh giá gói đãi ngộ toàn diện & kịch bản trao đổi' : 'Comprehensive total compensation & counter-offer scripts'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {isVi
                ? 'Tính tổng thu nhập năm (Lương cứng + Thưởng KPI + Cổ phần RSU + Phúc lợi), so sánh mức tăng trưởng thực tế và tạo mẫu email phản hồi.'
                : 'Calculate annual Total Compensation (Base + Bonus + Equity + Benefits), evaluate income uplift, and prepare clear negotiation drafts.'}
            </p>
          </div>

          {/* Quick TC Delta Card */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-right shrink-0 min-w-[220px]">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              {isVi ? 'Chênh lệch đãi ngộ năm' : 'Annual income uplift'}
            </span>
            <div className="flex items-baseline justify-end gap-1.5 mt-1 font-mono tabular-nums">
              <span className={`text-3xl font-semibold ${tcPercentIncrease >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {tcPercentIncrease >= 0 ? `+${tcPercentIncrease}` : tcPercentIncrease}%
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                ({formatVnd(tcDiff)}/{isVi ? 'năm' : 'yr'})
              </span>
            </div>
            <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium">
              {isVi ? 'Tham chiếu thị trường Việt Nam' : 'Vietnam market benchmark'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Side-by-Side Offer Package Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Column A: Current Package */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200/90 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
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
            <span className="text-xs font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {formatVnd(currentTC)}/{isVi ? 'năm' : 'yr'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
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
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Lương cứng/tháng (VNĐ)' : 'Base monthly (VND)'}
                </label>
                <input
                  type="number"
                  data-testid="input-current-base"
                  step="1000000"
                  value={currentOffer.monthlyBase}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, monthlyBase: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Số tháng lương/năm' : 'Months / year'}
                </label>
                <select
                  value={currentOffer.monthsPerYear}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, monthsPerYear: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                >
                  <option value={12}>{isVi ? '12 tháng (Chuẩn)' : '12 months (Standard)'}</option>
                  <option value={13}>{isVi ? '13 tháng (Tháng 13)' : '13 months (13th bonus)'}</option>
                  <option value={14}>{isVi ? '14 tháng' : '14 months'}</option>
                  <option value={15}>{isVi ? '15 tháng' : '15 months'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Thưởng KPI/năm (VNĐ)' : 'Annual bonus (VND)'}
                </label>
                <input
                  type="number"
                  step="5000000"
                  value={currentOffer.annualBonus}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, annualBonus: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Phúc lợi/năm (Bảo hiểm, phụ cấp)' : 'Annual perks & benefits'}
                </label>
                <input
                  type="number"
                  step="5000000"
                  value={currentOffer.annualBenefits}
                  onChange={(e) => setCurrentOffer({ ...currentOffer, annualBenefits: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Column B: New Job Offer */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800/70 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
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
            <span className="text-sm font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
              {formatVnd(newTC)}/{isVi ? 'năm' : 'yr'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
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
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Lương cứng/tháng (VNĐ)' : 'Base monthly (VND)'}
                </label>
                <input
                  type="number"
                  data-testid="input-new-base"
                  step="1000000"
                  value={newOffer.monthlyBase}
                  onChange={(e) => setNewOffer({ ...newOffer, monthlyBase: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-emerald-600/40 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200 font-mono tabular-nums font-medium focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Số tháng lương/năm' : 'Months / year'}
                </label>
                <select
                  value={newOffer.monthsPerYear}
                  onChange={(e) => setNewOffer({ ...newOffer, monthsPerYear: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                >
                  <option value={12}>{isVi ? '12 tháng (Chuẩn)' : '12 months (Standard)'}</option>
                  <option value={13}>{isVi ? '13 tháng (Tháng 13)' : '13 months (13th bonus)'}</option>
                  <option value={14}>{isVi ? '14 tháng' : '14 months'}</option>
                  <option value={15}>{isVi ? '15 tháng' : '15 months'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Thưởng KPI' : 'Bonus'}
                </label>
                <input
                  type="number"
                  step="5000000"
                  value={newOffer.annualBonus}
                  onChange={(e) => setNewOffer({ ...newOffer, annualBonus: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums text-xs"
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'RSU / Cổ phần' : 'RSU / Stock'}
                </label>
                <input
                  type="number"
                  step="10000000"
                  value={newOffer.annualRsu}
                  onChange={(e) => setNewOffer({ ...newOffer, annualRsu: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums text-xs"
                />
              </div>
              <div>
                <label className="font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  {isVi ? 'Phúc lợi & bảo hiểm' : 'Perks & health'}
                </label>
                <input
                  type="number"
                  step="5000000"
                  value={newOffer.annualBenefits}
                  onChange={(e) => setNewOffer({ ...newOffer, annualBenefits: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 font-mono tabular-nums text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Counter-Offer Negotiation Script */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {isVi ? 'Kịch bản đàm phán lương (Mẫu gợi ý)' : 'Counter-offer script'}
              </h3>
              <p className="text-xs text-slate-500">
                {isVi ? 'Lập luận dựa trên đóng góp chuyên môn và định vị thị trường' : 'Clear reasoning anchored on business value and market benchmarks'}
              </p>
            </div>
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

        {/* Tone and Target Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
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
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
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
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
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
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <HeartHandshake className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
                <span>{isVi ? 'Phúc lợi' : 'Perks'}</span>
              </button>
            </div>
          </div>

          {/* Counter Target % */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>{isVi ? 'Mức đề xuất tăng thêm:' : 'Counter target uplift:'}</span>
              <span className="text-emerald-700 dark:text-emerald-400 text-sm font-mono tabular-nums font-semibold">
                +{counterTargetPercent}% ({formatVnd(proposedBase)}/{isVi ? 'tháng' : 'mo'})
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
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500">
              <span>{isVi ? '+5% (An toàn)' : '+5% (Conservative)'}</span>
              <span>{isVi ? '+12% (Khuyến nghị)' : '+12% (Recommended)'}</span>
              <span>{isVi ? '+25% (Cao)' : '+25% (Ambitious)'}</span>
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
            className="p-5 rounded-xl bg-[#1C1B19] text-[#F2EFE9] font-mono text-xs leading-relaxed border border-slate-800 whitespace-pre-wrap"
          >
            {counterScript}
          </div>
        </div>

        {/* 4 Golden Rules Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1 text-xs">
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
            <div key={rule.title} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                <span>{rule.title}</span>
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">{rule.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

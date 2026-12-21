import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Phone,
  Search,
  Calendar,
  Clock,
  Video,
  Building,
  Plus,
  StickyNote,
  MessageSquare,
  FileText,
  Trash2,
  Lock,
  Globe,
  ExternalLink,
  Star,
  CheckCircle2,
  Send,
  Users,
  XCircle,
  Eye,
  Edit3,
  CheckSquare,
  Square,
  X,
  ArrowRight,
} from 'lucide-react';
import { applicationApi, jobApi, interviewApi, noteApi, messageApi, teamApi, openCvFile, exportApi } from '../../lib/api';
import type { Application, Job, Stage, InterviewDto, NoteDto, MessageDto, TeamMember } from '../../lib/types';
import { STAGES, getCityLabel, getStageLabels, formatDate, formatDateTime, timeAgo } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog, EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary, inputCls } from '../../components/ui/primitives';
import { TierBadge } from '../../components/ui/TierBadge';
import { ExportMenu } from '../../components/ui/ExportMenu';
import { Avatar } from '../../components/layout/Navbar';
import { StageBadge } from '../MyApplicationsPage';
import { usePageTitle } from '../../lib/usePageTitle';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';

const NEXT_STEP_VI: Partial<Record<Stage, { stage: Stage; label: string }>> = {
  APPLIED: { stage: 'SCREENING', label: 'Chuyển sang Sàng lọc' },
  SCREENING: { stage: 'INTERVIEW', label: 'Mời phỏng vấn' },
  INTERVIEW: { stage: 'OFFERED', label: 'Gửi đề nghị Offer' },
  OFFERED: { stage: 'HIRED', label: 'Xác nhận trúng tuyển' },
};

const NEXT_STEP_EN: Partial<Record<Stage, { stage: Stage; label: string }>> = {
  APPLIED: { stage: 'SCREENING', label: 'Move to Screening' },
  SCREENING: { stage: 'INTERVIEW', label: 'Invite to Interview' },
  INTERVIEW: { stage: 'OFFERED', label: 'Send Offer' },
  OFFERED: { stage: 'HIRED', label: 'Confirm Hired' },
};

interface EmailTemplateItem {
  id: string;
  targetStage: Stage;
  titleVi: string;
  titleEn: string;
  badgeVi: string;
  badgeEn: string;
  subjectVi: string;
  subjectEn: string;
  bodyVi: string;
  bodyEn: string;
  defaultRejectionReasonVi?: string;
  defaultRejectionReasonEn?: string;
}

const SYSTEM_EMAIL_TEMPLATES: EmailTemplateItem[] = [
  {
    id: 'SCREENING_PASS',
    targetStage: 'SCREENING',
    titleVi: 'Mẫu 1: Vượt qua vòng Sơ loại CV & Chuyển sang Đánh giá Chuyên môn',
    titleEn: 'Template 1: Passed CV Screening & Moving to Technical Review',
    badgeVi: 'Sàng lọc hồ sơ',
    badgeEn: 'Screening',
    subjectVi: '[{{company_name}}] Cập nhật hồ sơ ứng tuyển vị trí {{job_title}} - {{candidate_name}}',
    subjectEn: '[{{company_name}}] Application Update for {{job_title}} - {{candidate_name}}',
    bodyVi: `Chào {{candidate_name}},

Bộ phận Tuyển dụng {{company_name}} xin chúc mừng bạn! Hồ sơ ứng tuyển của bạn cho vị trí {{job_title}} đã vượt qua vòng Sơ loại CV ban đầu với mức độ phù hợp rất tốt.

Hiện tại, hồ sơ của bạn đã được chuyển sang Hội đồng Chuyên môn để đánh giá chi tiết trước khi bước vào vòng Phỏng vấn tiếp theo. Chúng tôi sẽ liên hệ lại với bạn trong vòng 2-3 ngày làm việc tới để thông báo lịch trình cụ thể.

Cảm ơn bạn đã quan tâm và lựa chọn đồng hành cùng {{company_name}}.

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

Congratulations from the {{company_name}} Talent Acquisition team! Your application for the {{job_title}} role has passed our initial CV screening stage.

Your profile has now been forwarded to our hiring panel for an in-depth technical review prior to the interview round. We will follow up with you within 2-3 business days regarding the next steps.

Thank you for your interest in joining {{company_name}}.

Best regards,
{{company_name}} Recruitment Team`,
  },
  {
    id: 'INTERVIEW_INVITE',
    targetStage: 'INTERVIEW',
    titleVi: 'Mẫu 2: Thư mời tham gia Vòng Phỏng vấn Chuyên môn (Interview)',
    titleEn: 'Template 2: Invitation to Technical / HR Interview Round',
    badgeVi: 'Mời phỏng vấn',
    badgeEn: 'Interview',
    subjectVi: '[{{company_name}}] Thư mời tham gia Vòng Phỏng vấn - Vị trí {{job_title}}',
    subjectEn: '[{{company_name}}] Interview Invitation - {{job_title}}',
    bodyVi: `Chào {{candidate_name}},

Chúc mừng bạn đã xuất sắc vượt qua vòng đánh giá hồ sơ cho vị trí {{job_title}} tại {{company_name}}!

Ấn tượng với kinh nghiệm và kỹ năng chuyên môn của bạn, chúng tôi trân trọng mời bạn tham gia vòng Phỏng vấn tiếp theo cùng đội ngũ chuyên môn của {{company_name}} để trao đổi sâu hơn về định hướng công việc cũng như giải đáp các thắc mắc của bạn.

Vui lòng kiểm tra mục Lịch phỏng vấn trên cổng ứng viên TalentBridge hoặc phản hồi lại tin nhắn này về khung thời gian thuận tiện nhất với bạn trong tuần này.

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

Congratulations on advancing past the profile review for the {{job_title}} position at {{company_name}}!

Impressed by your background and skills, we would love to invite you to the next Interview round with our hiring team to discuss the role in greater detail.

Please check the Interviews section on your TalentBridge portal or reply to this message with your preferred availability this week.

Best regards,
{{company_name}} Recruitment Team`,
  },
  {
    id: 'INTERVIEW_CODING_TEST',
    targetStage: 'INTERVIEW',
    titleVi: 'Mẫu 3: Thư mời làm Bài kiểm tra Kỹ thuật / Coding Test (Vòng tiếp theo)',
    titleEn: 'Template 3: Invitation to Technical Assessment / Coding Test',
    badgeVi: 'Bài Test kỹ thuật',
    badgeEn: 'Coding Test',
    subjectVi: '[{{company_name}}] Mời tham gia Bài đánh giá Kỹ thuật (Vòng tiếp theo) - Vị trí {{job_title}}',
    subjectEn: '[{{company_name}}] Technical Assessment Invitation - {{job_title}}',
    bodyVi: `Chào {{candidate_name}},

Cảm ơn bạn đã ứng tuyển vị trí {{job_title}} tại {{company_name}}. Sau khi xem xét hồ sơ của bạn, Hội đồng Tuyển dụng trân trọng mời bạn bước vào vòng tiếp theo: Bài đánh giá năng lực thực tế (Technical Assessment).

Thông tin vòng đánh giá:
- Vị trí ứng tuyển: {{job_title}}
- Thời lượng hoàn thành dự kiến: 48 giờ kể từ khi nhận đề
- Hình thức: Thực hiện bài tập thực tế và thảo luận kết quả trong buổi phỏng vấn chuyên môn

Nếu bạn có bất kỳ câu hỏi nào trong quá trình chuẩn bị, đừng ngần ngại nhắn tin trực tiếp cho chúng tôi trên hệ thống. Chúc bạn hoàn thành bài thi thật xuất sắc!

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

Thank you for applying for the {{job_title}} position at {{company_name}}. Following our review of your profile, our hiring committee is pleased to invite you to the next stage: our Technical Assessment round.

Assessment details:
- Role: {{job_title}}
- Expected completion window: 48 hours
- Format: Practical take-home assignment followed by a technical walkthrough

Please feel free to message us directly on TalentBridge if you have any questions. Best of luck!

Best regards,
{{company_name}} Recruitment Team`,
  },
  {
    id: 'OFFER_LETTER',
    targetStage: 'OFFERED',
    titleVi: 'Mẫu 4: Thư mời Nhận việc Chính thức (Official Offer Letter)',
    titleEn: 'Template 4: Official Job Offer Letter',
    badgeVi: 'Gửi Offer',
    badgeEn: 'Offer Letter',
    subjectVi: '[{{company_name}}] Chúc mừng trúng tuyển & Thư mời nhận việc (Offer Letter) - {{job_title}}',
    subjectEn: '[{{company_name}}] Congratulations & Official Job Offer - {{job_title}}',
    bodyVi: `Chào {{candidate_name}},

Chúc mừng bạn đã xuất sắc vượt qua các vòng phỏng vấn cho vị trí {{job_title}}! Hội đồng Tuyển dụng {{company_name}} đánh giá rất cao năng lực chuyên môn, tư duy giải quyết vấn đề và sự phù hợp văn hóa của bạn.

Chúng tôi trân trọng gửi tới bạn Thư mời nhận việc (Offer Letter) chính thức để chào đón bạn gia nhập đội ngũ {{company_name}}.

Vui lòng đăng nhập vào cổng ứng viên TalentBridge hoặc phản hồi qua hộp thư để xác nhận quyết định nhận việc và ngày bắt đầu (Onboard) dự kiến của bạn.

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

Congratulations on successfully completing the interview process for the {{job_title}} position! The hiring panel at {{company_name}} was thoroughly impressed by your technical expertise, problem-solving mindset, and cultural alignment.

We are thrilled to extend an official Job Offer to welcome you to the {{company_name}} team.

Please log in to your TalentBridge portal or reply to this message to confirm your acceptance and preferred start date.

Best regards,
{{company_name}} Recruitment Team`,
  },
  {
    id: 'HIRED_WELCOME',
    targetStage: 'HIRED',
    titleVi: 'Mẫu 5: Xác nhận Trúng tuyển & Chào mừng Thành viên mới (Onboarding)',
    titleEn: 'Template 5: Hired Confirmation & Onboarding Welcome',
    badgeVi: 'Trúng tuyển',
    badgeEn: 'Hired / Onboard',
    subjectVi: '[{{company_name}}] Chào mừng {{candidate_name}} chính thức gia nhập đội ngũ {{job_title}}!',
    subjectEn: '[{{company_name}}] Welcome {{candidate_name}} to the {{job_title}} team!',
    bodyVi: `Chào {{candidate_name}},

Chào mừng bạn chính thức trở thành thành viên mới của đại gia đình {{company_name}} ở vị trí {{job_title}}!

Bộ phận Nhân sự đã hoàn tất hồ sơ tiếp nhận của bạn. Các hướng dẫn chi tiết cho ngày làm việc đầu tiên (Onboarding), tài khoản hệ thống và trang thiết bị làm việc đã được chuẩn bị sẵn sàng để đón tiếp bạn.

Chúc bạn có một hành trình sự nghiệp thật rực rỡ và nhiều dấu ấn tại {{company_name}}!

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

Welcome aboard as the newest member of {{company_name}} in the role of {{job_title}}!

Our HR team has finalized your onboarding preparation. Details for your first day, system credentials, and workstation setup are ready for your arrival.

We wish you an inspiring and rewarding career journey at {{company_name}}!

Best regards,
{{company_name}} Recruitment Team`,
  },
  {
    id: 'REJECT_AFTER_CV',
    targetStage: 'REJECTED',
    titleVi: 'Mẫu 6: Thư cảm ơn & Từ chối lịch sự sau vòng Hồ sơ (CV Screening)',
    titleEn: 'Template 6: Polite Rejection after CV Screening',
    badgeVi: 'Từ chối sau CV',
    badgeEn: 'Reject (CV)',
    defaultRejectionReasonVi: 'Định hướng kinh nghiệm hiện tại chưa sát với yêu cầu ưu tiên của dự án',
    defaultRejectionReasonEn: 'Current experience focus does not closely match immediate project priorities',
    subjectVi: '[{{company_name}}] Thông báo kết quả ứng tuyển vị trí {{job_title}}',
    subjectEn: '[{{company_name}}] Update on your application for {{job_title}}',
    bodyVi: `Chào {{candidate_name}},

Lời đầu tiên, Bộ phận Tuyển dụng {{company_name}} xin chân thành cảm ơn bạn đã dành sự quan tâm và thời gian ứng tuyển vào vị trí {{job_title}}.

Chúng tôi đã xem xét kỹ lưỡng hồ sơ của bạn. Tuy nhiên, ở thời điểm hiện tại, chúng tôi đang ưu tiên các ứng viên có định hướng kinh nghiệm sát hơn với yêu cầu đặc thù của dự án trong giai đoạn này ({{rejection_reason}}). Vì vậy, rất tiếc chúng tôi chưa thể đồng hành cùng bạn ở đợt tuyển dụng lần này.

Hồ sơ của bạn đã được lưu vào Talent Pool của {{company_name}} để chúng tôi chủ động liên hệ ngay khi có vị trí mới phù hợp hơn. Chúc bạn luôn nhiều sức khỏe và gặt hái nhiều thành công trên con đường sự nghiệp!

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

First of all, thank you for taking the time and effort to apply for the {{job_title}} position at {{company_name}}.

We have carefully reviewed your application. While your background is impressive, we have decided to move forward with candidates whose experience more closely aligns with our specific project needs at this stage ({{rejection_reason}}).

We have saved your profile in {{company_name}}'s Talent Pool and will reach out when a better-matched opportunity opens up. Wishing you continued success in your career!

Best regards,
{{company_name}} Recruitment Team`,
  },
  {
    id: 'REJECT_AFTER_INTERVIEW',
    targetStage: 'REJECTED',
    titleVi: 'Mẫu 7: Thư cảm ơn & Từ chối sau vòng Phỏng vấn — Lưu Talent Pool',
    titleEn: 'Template 7: Polite Rejection after Interview — Keep in Talent Pool',
    badgeVi: 'Từ chối sau PV',
    badgeEn: 'Reject (Interview)',
    defaultRejectionReasonVi: 'Đã lựa chọn ứng viên khác có độ khớp kỹ thuật cao hơn với giai đoạn hiện tại của dự án',
    defaultRejectionReasonEn: 'Selected another candidate whose technical specialization more closely fits current sprint needs',
    subjectVi: '[{{company_name}}] Phản hồi kết quả sau vòng Phỏng vấn - Vị trí {{job_title}}',
    subjectEn: '[{{company_name}}] Post-Interview Update - {{job_title}}',
    bodyVi: `Chào {{candidate_name}},

Cảm ơn bạn đã dành thời gian tham gia buổi phỏng vấn cho vị trí {{job_title}} cùng Hội đồng Tuyển dụng {{company_name}}. Chúng tôi rất trân trọng sự chuẩn bị nghiêm túc và buổi trò chuyện cởi mở của bạn.

Sau khi cân nhắc kỹ lưỡng giữa các ứng viên trong đợt tuyển dụng này, rất tiếc chúng tôi chưa thể lựa chọn đi tiếp cùng bạn ở vị trí {{job_title}} ({{rejection_reason}}).

Chúng tôi rất hy vọng sẽ có cơ hội hợp tác cùng bạn trong các dự án tiếp theo tại {{company_name}}. Chúc bạn luôn giữ vững đam mê và thành công hơn nữa!

Trân trọng,
Đội ngũ Tuyển dụng {{company_name}}`,
    bodyEn: `Dear {{candidate_name}},

Thank you for taking the time to interview for the {{job_title}} role with the {{company_name}} team. We truly appreciated your thoughtful preparation and engaging conversation.

After careful consideration among our finalists, we regret to inform you that we will not be moving forward with your candidacy for this role at this time ({{rejection_reason}}).

We sincerely hope our paths cross again for future opportunities at {{company_name}}, and we wish you all the best in your career ahead!

Best regards,
{{company_name}} Recruitment Team`,
  },
];

const QUICK_REJECTION_REASONS_VI = [
  'Chưa đáp ứng đủ số năm kinh nghiệm thực tế yêu cầu',
  'Kỹ năng chuyên môn chưa khớp với định hướng công nghệ của dự án',
  'Đã tuyển đủ số lượng nhân sự cho vị trí này',
  'Mức lương kỳ vọng vượt quá ngân sách được phê duyệt',
];

const QUICK_REJECTION_REASONS_EN = [
  'Does not yet meet the required years of hands-on experience',
  'Technical stack does not closely match current project architecture',
  'Position has already been filled by another candidate',
  'Salary expectation exceeds the approved budget for this role',
];

function renderPreviewText(
  rawText: string,
  app: Application | undefined,
  stageLabel: string,
  rejectionReason: string,
  lang: 'vi' | 'en' = 'vi',
): string {
  if (!rawText) return '';
  const isVi = lang === 'vi';
  return rawText
    .replace(/\{\{candidate_name\}\}/g, app?.candidateName || (isVi ? 'Nguyễn Văn An' : 'Alex Nguyen'))
    .replace(/\{\{candidate_email\}\}/g, app?.candidateEmail || 'candidate@email.com')
    .replace(/\{\{job_title\}\}/g, app?.jobTitle || 'Senior Software Engineer')
    .replace(/\{\{company_name\}\}/g, app?.companyName || (isVi ? 'Công ty Công nghệ' : 'Tech Company'))
    .replace(/\{\{stage_name\}\}/g, stageLabel)
    .replace(
      /\{\{rejection_reason\}\}/g,
      rejectionReason.trim() ||
        (isVi
          ? 'Chưa phù hợp với yêu cầu ưu tiên tại thời điểm hiện tại'
          : 'Not aligned with priority requirements at this time'),
    );
}

interface StageEmailComposerModalProps {
  open: boolean;
  mode: 'ADVANCE' | 'REJECT';
  initialStage?: Stage;
  targets: Application[];
  lang: 'vi' | 'en';
  onClose: () => void;
  onSuccess: (updatedApps: Application[]) => void;
}

const StageEmailComposerModal: React.FC<StageEmailComposerModalProps> = ({
  open,
  mode,
  initialStage,
  targets,
  lang,
  onClose,
  onSuccess,
}) => {
  const isVi = lang === 'vi';
  const toast = useToast();
  const { user } = useAuth();
  const stageLabels = getStageLabels(lang);

  const defaultAdvanceStage = useMemo<Stage>(() => {
    if (mode === 'REJECT') return 'REJECTED';
    if (initialStage && initialStage !== 'REJECTED' && initialStage !== 'APPLIED') {
      return initialStage;
    }
    if (targets.length === 1) {
      const curr = targets[0].currentStage;
      if (curr === 'APPLIED') return 'SCREENING';
      if (curr === 'SCREENING') return 'INTERVIEW';
      if (curr === 'INTERVIEW') return 'OFFERED';
      if (curr === 'OFFERED') return 'HIRED';
    }
    return 'INTERVIEW';
  }, [mode, initialStage, targets]);

  const [targetStage, setTargetStage] = useState<Stage>(defaultAdvanceStage);
  const [composeMode, setComposeMode] = useState<'TEMPLATE' | 'CUSTOM'>('TEMPLATE');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [body, setBody] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [sendEmail, setSendEmail] = useState<boolean>(true);
  const [sendChatMessage, setSendChatMessage] = useState<boolean>(true);
  const [previewIndex, setPreviewIndex] = useState<number>(0);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Sync synchronously before paint when modal opens or mode/targets change (prevents 1-frame flash of previous stage)
  useLayoutEffect(() => {
    if (!open) return;
    setError(null);
    setPreviewIndex(0);
    const nextStage = mode === 'REJECT' ? 'REJECTED' : defaultAdvanceStage;
    setTargetStage(nextStage);
    setComposeMode('TEMPLATE');
    setSendEmail(true);
    setSendChatMessage(true);

    const matchingTemplate =
      SYSTEM_EMAIL_TEMPLATES.find((t) => t.targetStage === nextStage) || SYSTEM_EMAIL_TEMPLATES[0];
    setSelectedTemplateId(matchingTemplate.id);
    setSubject(isVi ? matchingTemplate.subjectVi : matchingTemplate.subjectEn);
    setBody(isVi ? matchingTemplate.bodyVi : matchingTemplate.bodyEn);
    if (nextStage === 'REJECTED') {
      setRejectionReason(
        (isVi ? matchingTemplate.defaultRejectionReasonVi : matchingTemplate.defaultRejectionReasonEn) ||
          (isVi ? QUICK_REJECTION_REASONS_VI[0] : QUICK_REJECTION_REASONS_EN[0]),
      );
    } else {
      setRejectionReason('');
    }
  }, [open, mode, defaultAdvanceStage, isVi]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || targets.length === 0) return null;

  const handleStageSelect = (stage: Stage) => {
    setTargetStage(stage);
    if (composeMode === 'TEMPLATE') {
      const tpl = SYSTEM_EMAIL_TEMPLATES.find((t) => t.targetStage === stage);
      if (tpl) {
        setSelectedTemplateId(tpl.id);
        setSubject(isVi ? tpl.subjectVi : tpl.subjectEn);
        setBody(isVi ? tpl.bodyVi : tpl.bodyEn);
        if (stage === 'REJECTED') {
          setRejectionReason(
            (isVi ? tpl.defaultRejectionReasonVi : tpl.defaultRejectionReasonEn) || rejectionReason,
          );
        }
      }
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = SYSTEM_EMAIL_TEMPLATES.find((t) => t.id === templateId);
    if (tpl) {
      setTargetStage(tpl.targetStage);
      setSubject(isVi ? tpl.subjectVi : tpl.subjectEn);
      setBody(isVi ? tpl.bodyVi : tpl.bodyEn);
      if (tpl.targetStage === 'REJECTED') {
        setRejectionReason(
          (isVi ? tpl.defaultRejectionReasonVi : tpl.defaultRejectionReasonEn) || rejectionReason,
        );
      }
    }
  };

  const insertPlaceholder = (token: string) => {
    setComposeMode('CUSTOM');
    setBody((prev) => `${prev}${prev.endsWith(' ') || prev.endsWith('\n') || !prev ? '' : ' '}${token}`);
  };

  const availableTemplates = SYSTEM_EMAIL_TEMPLATES.filter((t) =>
    mode === 'REJECT' ? t.targetStage === 'REJECTED' : t.targetStage !== 'REJECTED',
  );

  const previewTarget = targets[Math.min(previewIndex, targets.length - 1)] || targets[0];
  const stageLabel = stageLabels[targetStage] || targetStage;
  const previewSubject = renderPreviewText(subject, previewTarget, stageLabel, rejectionReason, isVi ? 'vi' : 'en');
  const previewBody = renderPreviewText(body, previewTarget, stageLabel, rejectionReason, isVi ? 'vi' : 'en');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (targetStage === 'REJECTED' && !rejectionReason.trim()) {
      setError(
        isVi
          ? 'Vui lòng nhập hoặc chọn lý do từ chối để phản hồi cho ứng viên.'
          : 'Please enter or select a rejection reason for the candidate.',
      );
      return;
    }

    if (sendEmail && (!subject.trim() || !body.trim())) {
      setError(
        isVi
          ? 'Vui lòng nhập đầy đủ tiêu đề và nội dung email trước khi gửi.'
          : 'Please fill in both email subject and body before sending.',
      );
      return;
    }

    setSubmitting(true);
    try {
      if (targets.length === 1) {
        const single = targets[0];
        const updated = await applicationApi.updateStage(
          single.id,
          targetStage,
          targetStage === 'REJECTED' ? rejectionReason.trim() : undefined,
          {
            note:
              targetStage === 'REJECTED'
                ? rejectionReason.trim()
                : `${isVi ? 'Chuyển sang vòng' : 'Moved to'} ${stageLabel}`,
            sendEmail,
            customEmailSubject: sendEmail ? subject.trim() : undefined,
            customEmailBody: sendEmail ? body.trim() : undefined,
            sendChatMessage,
          },
        );
        onSuccess([updated]);
        toast(
          isVi
            ? `Đã cập nhật ${single.candidateName} sang "${stageLabel}"${sendEmail ? ' và gửi email thành công!' : '.'}`
            : `Updated ${single.candidateName} to "${stageLabel}"${sendEmail ? ' and sent email!' : '.'}`,
        );
      } else {
        const res = await applicationApi.bulkUpdateStage({
          applicationIds: targets.map((t) => t.id),
          currentStage: targetStage,
          rejectionReason: targetStage === 'REJECTED' ? rejectionReason.trim() : undefined,
          note:
            targetStage === 'REJECTED'
              ? rejectionReason.trim()
              : `${isVi ? 'Cập nhật hàng loạt sang vòng' : 'Bulk moved to'} ${stageLabel}`,
          sendEmail,
          customEmailSubject: sendEmail ? subject.trim() : undefined,
          customEmailBody: sendEmail ? body.trim() : undefined,
          sendChatMessage,
        });
        onSuccess(res.updatedApplications);
        toast(
          isVi
            ? `Đã cập nhật ${res.updatedCount}/${res.totalRequested} ứng viên sang "${stageLabel}"${
                sendEmail ? ` và gửi ${res.emailSentCount} email cá nhân hóa!` : '!'
              }`
            : `Updated ${res.updatedCount}/${res.totalRequested} candidates to "${stageLabel}"${
                sendEmail ? ` and sent ${res.emailSentCount} personalized emails!` : '!'
              }`,
        );
      }
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const advanceStages: { stage: Stage; labelVi: string; labelEn: string; descVi: string; descEn: string }[] = [
    {
      stage: 'SCREENING',
      labelVi: 'Vòng Sàng lọc (Screening)',
      labelEn: 'Screening Round',
      descVi: 'Vượt qua sơ loại CV, chuyển đánh giá chuyên môn',
      descEn: 'Passed initial CV check, moving to review',
    },
    {
      stage: 'INTERVIEW',
      labelVi: 'Vòng Phỏng vấn / Test',
      labelEn: 'Interview / Assessment',
      descVi: 'Mời tham gia phỏng vấn hoặc làm bài test kỹ thuật',
      descEn: 'Invite to technical interview or coding test',
    },
    {
      stage: 'OFFERED',
      labelVi: 'Gửi Đề nghị (Offer Letter)',
      labelEn: 'Job Offer Stage',
      descVi: 'Gửi thư mời nhận việc chính thức',
      descEn: 'Extend official offer letter to candidate',
    },
    {
      stage: 'HIRED',
      labelVi: 'Chính thức Trúng tuyển (Hired)',
      labelEn: 'Confirmed Hired',
      descVi: 'Xác nhận nhận việc & chào mừng Onboard',
      descEn: 'Confirm acceptance & welcome onboard',
    },
  ];

  const quickReasons = isVi ? QUICK_REJECTION_REASONS_VI : QUICK_REJECTION_REASONS_EN;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#151513]/65 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'REJECT' ? (isVi ? 'Từ chối hồ sơ' : 'Reject application') : isVi ? 'Chuyển vòng ứng viên' : 'Advance candidate'}
      data-testid="stage-email-modal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-soft-xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-4 bg-[#FAF9F5] dark:bg-[#171614]/80">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                mode === 'REJECT'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                  : 'bg-[#EDF6F2] text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
              }`}
            >
              {mode === 'REJECT' ? <XCircle className="w-5 h-5 stroke-[1.5]" /> : <Mail className="w-5 h-5 stroke-[1.5]" />}
            </div>
            <div>
              <h3 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50 leading-tight">
                {mode === 'REJECT'
                  ? isVi
                    ? 'Từ chối hồ sơ & Gửi Email phản hồi ứng viên'
                    : 'Reject Application & Send Candidate Feedback Email'
                  : isVi
                    ? 'Mời tham gia vòng tiếp theo & Gửi Email thông báo'
                    : 'Invite to Next Round & Send Notification Email'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {targets.length === 1
                  ? isVi
                    ? `Ứng viên: ${targets[0].candidateName} (${targets[0].candidateEmail}) · ${targets[0].jobTitle}`
                    : `Candidate: ${targets[0].candidateName} (${targets[0].candidateEmail}) · ${targets[0].jobTitle}`
                  : isVi
                    ? `Đang chọn gửi hàng loạt cho ${targets.length} ứng viên — Hệ thống tự động cá nhân hóa tên & vị trí cho từng người.`
                    : `Sending bulk email to ${targets.length} candidates — Name & job title are personalized automatically for each recipient.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={isVi ? 'Đóng' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs sm:text-sm">
          {/* Selected Recipients Strip (when multiple candidates selected) */}
          {targets.length > 1 && (
            <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 tabular-nums">
                  <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                  {isVi
                    ? `Danh sách người nhận (${targets.length} ứng viên)`
                    : `Recipients (${targets.length} candidates)`}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isVi ? 'Nhấn vào tên để xem trước nội dung riêng' : 'Click a candidate to preview their email'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {targets.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreviewIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                      previewIndex === idx
                        ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/45 text-emerald-800 dark:text-emerald-200 font-medium'
                        : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#161513] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span>{t.candidateName}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">· {t.jobTitle}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section 1: Target Stage or Rejection Reason */}
          {mode === 'ADVANCE' ? (
            <div>
              <label className="block font-medium text-slate-800 dark:text-slate-200 mb-2">
                {isVi ? '1. Chọn vòng tuyển dụng tiếp theo' : '1. Select Target Hiring Stage'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {advanceStages.map((item) => {
                  const active = targetStage === item.stage;
                  const isCurrentStage = targets.length === 1 && targets[0].currentStage === item.stage;
                  return (
                    <button
                      key={item.stage}
                      type="button"
                      data-testid={`select-stage-${item.stage}`}
                      onClick={() => handleStageSelect(item.stage)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/75 dark:bg-emerald-950/35 ring-1 ring-emerald-600/80 dark:ring-emerald-500/80'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-[#161513]'
                      }`}
                    >
                      <div className="font-medium text-slate-900 dark:text-slate-100 text-xs flex items-start justify-between gap-1.5">
                        <span className="leading-snug">{isVi ? item.labelVi : item.labelEn}</span>
                        {active ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                        ) : isCurrentStage ? (
                          <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                            {isVi ? 'Hiện tại' : 'Current'}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {isVi ? item.descVi : item.descEn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label htmlFor="modal-reject-reason" className="block font-medium text-slate-800 dark:text-slate-200">
                {isVi
                  ? '1. Lý do từ chối (dùng để lưu lịch sử & chèn vào biến {{rejection_reason}})'
                  : '1. Rejection Reason (saved to history & inserted into {{rejection_reason}})'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {quickReasons.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRejectionReason(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                      rejectionReason === r
                        ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-medium'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161513] text-slate-600 dark:text-slate-300 hover:border-rose-300'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                id="modal-reject-reason"
                data-testid="modal-reject-reason"
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={
                  isVi
                    ? 'Nhập lý do từ chối cụ thể...'
                    : 'Enter specific rejection reason...'
                }
                className={inputCls}
              />
            </div>
          )}

          {/* Section 2: Choose System Template vs Custom Compose */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-medium text-slate-800 dark:text-slate-200">
                {isVi ? '2. Nội dung Email gửi ứng viên' : '2. Candidate Email Content'}
              </label>
              <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-[#161513] border border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  data-testid="mode-system-template"
                  onClick={() => setComposeMode('TEMPLATE')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    composeMode === 'TEMPLATE'
                      ? 'bg-white dark:bg-[#1C1B19] text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 stroke-[1.5]" />
                  {isVi ? 'Văn mẫu hệ thống' : 'System Templates'}
                </button>
                <button
                  type="button"
                  data-testid="mode-custom-compose"
                  onClick={() => setComposeMode('CUSTOM')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    composeMode === 'CUSTOM'
                      ? 'bg-white dark:bg-[#1C1B19] text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5 stroke-[1.5]" />
                  {isVi ? 'Tự viết / Chỉnh sửa' : 'Write Custom'}
                </button>
              </div>
            </div>

            {/* Template Selector Cards/Dropdown */}
            {composeMode === 'TEMPLATE' && (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  {isVi ? 'Chọn văn mẫu chuẩn HR:' : 'Select an HR template:'}
                </label>
                <select
                  data-testid="template-selector"
                  value={selectedTemplateId}
                  onChange={(e) => handleTemplateSelect(e.target.value)}
                  className={inputCls}
                >
                  {availableTemplates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {isVi ? tpl.titleVi : tpl.titleEn}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Variable Insertion Bar */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
                {isVi ? 'Chèn biến tự động:' : 'Insert variable:'}
              </span>
              {[
                { token: '{{candidate_name}}', labelVi: '+ Tên ứng viên', labelEn: '+ Candidate Name' },
                { token: '{{job_title}}', labelVi: '+ Vị trí công việc', labelEn: '+ Job Title' },
                { token: '{{company_name}}', labelVi: '+ Tên công ty', labelEn: '+ Company Name' },
                { token: '{{stage_name}}', labelVi: '+ Tên vòng', labelEn: '+ Stage Name' },
                ...(mode === 'REJECT'
                  ? [{ token: '{{rejection_reason}}', labelVi: '+ Lý do từ chối', labelEn: '+ Rejection Reason' }]
                  : []),
              ].map((v) => (
                <button
                  key={v.token}
                  type="button"
                  onClick={() => insertPlaceholder(v.token)}
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white dark:bg-[#161513] border border-slate-200/90 dark:border-slate-800 text-emerald-700 dark:text-emerald-400 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors cursor-pointer"
                >
                  {isVi ? v.labelVi : v.labelEn}
                </button>
              ))}
            </div>

            {/* Subject & Body Editor + Live Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isVi ? 'Tiêu đề email' : 'Email subject'}
                  </label>
                  <input
                    data-testid="email-subject-input"
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      setComposeMode('CUSTOM');
                    }}
                    placeholder={isVi ? 'Nhập tiêu đề email...' : 'Enter email subject...'}
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {isVi ? 'Nội dung email' : 'Email body'}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setComposeMode('CUSTOM');
                        setSubject('');
                        setBody(
                          isVi
                            ? 'Chào {{candidate_name}},\n\n\n\nTrân trọng,\nĐội ngũ Tuyển dụng {{company_name}}'
                            : 'Dear {{candidate_name}},\n\n\n\nBest regards,\n{{company_name}} Recruitment Team',
                        );
                      }}
                      className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {isVi ? 'Xóa trắng để tự viết mới' : 'Clear to write from scratch'}
                    </button>
                  </div>
                  <textarea
                    data-testid="email-body-textarea"
                    rows={10}
                    value={body}
                    onChange={(e) => {
                      setBody(e.target.value);
                      setComposeMode('CUSTOM');
                    }}
                    placeholder={
                      isVi
                        ? 'Soạn nội dung email gửi ứng viên...'
                        : 'Compose email content for candidate...'
                    }
                    className={`${inputCls} font-sans leading-relaxed`}
                  />
                </div>
              </div>

              {/* Live Rendered Email Preview — flat architectural stationery pane */}
              <div className="flex flex-col rounded-xl border border-slate-200/90 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#161513] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between bg-white/80 dark:bg-[#1C1B19]">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                    {isVi ? 'Xem trước Email thực tế' : 'Live Email Preview'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPreview((p) => !p)}
                    className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 lg:hidden cursor-pointer"
                  >
                    {showPreview ? (isVi ? 'Ẩn' : 'Hide') : isVi ? 'Hiện' : 'Show'}
                  </button>
                </div>
                {showPreview && (
                  <div className="p-4 space-y-3.5 flex-1 overflow-y-auto text-xs" data-testid="email-live-preview">
                    <div className="space-y-1.5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-start gap-2 text-slate-500 dark:text-slate-400">
                        <span className="font-medium w-20 shrink-0 whitespace-nowrap">{isVi ? 'Người gửi:' : 'From:'}</span>
                        <span className="font-medium text-emerald-700 dark:text-emerald-400 truncate">
                          {user?.fullName ? `${user.fullName} — ` : ''}
                          {previewTarget?.companyName || (isVi ? 'Phòng Tuyển dụng' : 'Recruitment Team')}
                        </span>
                      </div>
                      {user?.email && (
                        <div className="flex items-start gap-2 text-slate-500 dark:text-slate-400">
                          <span className="font-medium w-20 shrink-0 whitespace-nowrap">Reply-To:</span>
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate">
                            {user.email}
                          </span>
                        </div>
                      )}
                      <div className="flex items-start gap-2 text-slate-500 dark:text-slate-400">
                        <span className="font-medium w-20 shrink-0 whitespace-nowrap">{isVi ? 'Người nhận:' : 'To:'}</span>
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {previewTarget?.candidateName} &lt;{previewTarget?.candidateEmail}&gt;
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-500 dark:text-slate-400">
                        <span className="font-medium w-20 shrink-0 whitespace-nowrap">{isVi ? 'Tiêu đề:' : 'Subject:'}</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-50">{previewSubject}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {previewTarget?.companyName || 'TalentBridge'} · {isVi ? 'Bộ phận Tuyển dụng' : 'Recruitment'}
                      </p>
                      <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-200 leading-relaxed">
                        {previewBody}
                      </div>
                      <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          {isVi ? 'Vị trí:' : 'Role:'}{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-200">{previewTarget?.jobTitle}</span>
                        </span>
                        <span>
                          {isVi ? 'Trạng thái mới:' : 'New Stage:'}{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-200">{stageLabel}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && <ErrorBox message={error} />}
          </div>

          {/* Sticky Footer: Delivery Options + Action Buttons */}
          <div className="shrink-0 px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="rounded border-slate-300 accent-emerald-600 cursor-pointer"
                />
                <span>
                  {isVi
                    ? 'Gửi Email tới hộp thư ứng viên'
                    : 'Send Email to candidate inbox'}
                </span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendChatMessage}
                  onChange={(e) => setSendChatMessage(e.target.checked)}
                  className="rounded border-slate-300 accent-emerald-600 cursor-pointer"
                />
                <span>
                  {isVi
                    ? 'Gửi kèm vào hộp thư Chat hệ thống'
                    : 'Also post to in-app Chat thread'}
                </span>
              </label>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button type="button" onClick={onClose} disabled={submitting} className={btnSecondary}>
                {isVi ? 'Hủy bỏ' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                data-testid="confirm-stage-email-submit"
                className={
                  mode === 'REJECT'
                    ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-50'
                    : btnPrimary
                }
              >
                <Send className="w-4 h-4 stroke-[1.5]" />
                {submitting
                  ? isVi
                    ? 'Đang xử lý & gửi mail...'
                    : 'Updating & sending...'
                  : mode === 'REJECT'
                    ? isVi
                      ? `Xác nhận Từ chối & Gửi mail (${targets.length})`
                      : `Confirm Reject & Send Email (${targets.length})`
                    : isVi
                      ? `Chuyển sang "${stageLabel}" & Gửi mail (${targets.length})`
                      : `Move to "${stageLabel}" & Send Email (${targets.length})`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

const CandidatePanel: React.FC<{
  app: Application;
  onUpdated: (a: Application) => void;
  onOpenComposer: (mode: 'ADVANCE' | 'REJECT', targetStage?: Stage) => void;
}> = ({ app, onUpdated, onOpenComposer }) => {
  const toast = useToast();
  const { user } = useAuth();
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const stageLabels = getStageLabels(lang);
  const nextStepMap = isVi ? NEXT_STEP_VI : NEXT_STEP_EN;
  const [activeTab, setActiveTab] = useState<'profile' | 'interviews' | 'notes' | 'messages'>('profile');

  // Profile Tab state
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Interviews Tab state
  const [interviews, setInterviews] = useState<InterviewDto[]>([]);
  const [loadingInterviews, setLoadingInterviews] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [scheduleData, setScheduleData] = useState({
    roundNumber: 1,
    title: isVi ? 'Phỏng vấn chuyên môn' : 'Technical Interview',
    scheduledStart: '',
    durationMinutes: 45,
    format: 'ONLINE' as 'ONLINE' | 'OFFLINE',
    location: 'https://meet.google.com/demo-interview',
    notesToCandidate: isVi
      ? 'Vui lòng chuẩn bị máy tính có camera và micro ổn định.'
      : 'Please prepare a laptop with a working camera and stable microphone.',
    panelistUserIds: [] as number[],
  });
  const [evaluatingInterview, setEvaluatingInterview] = useState<InterviewDto | null>(null);
  const [evaluationData, setEvaluationData] = useState({
    technical: 4,
    communication: 4,
    problemSolving: 4,
    cultureFit: 4,
    recommendation: 'HIRE' as 'STRONG_HIRE' | 'HIRE' | 'NEUTRAL' | 'NO_HIRE' | 'STRONG_NO_HIRE',
    notes: '',
  });

  // Notes Tab state
  const [notes, setNotes] = useState<NoteDto[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNotePrivate, setNewNotePrivate] = useState(false);
  const [submittingNote, setSubmittingNote] = useState(false);

  // Quick Messages Tab state
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [quickMsg, setQuickMsg] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [tabLoadError, setTabLoadError] = useState<string | null>(null);
  const [pendingDeleteNoteId, setPendingDeleteNoteId] = useState<number | null>(null);

  useEffect(() => {
    if (!showScheduleModal && !evaluatingInterview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowScheduleModal(false);
        setEvaluatingInterview(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showScheduleModal, evaluatingInterview]);

  useEffect(() => {
    setError(null);
    setTabLoadError(null);
    setInterviews([]);
    setNotes([]);
    setMessages([]);
    setActiveTab('profile');
    if (window.innerWidth < 1024) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [app.id]);

  // Load Interviews when tab is active
  useEffect(() => {
    if (activeTab === 'interviews') {
      let active = true;
      setLoadingInterviews(true);
      setTabLoadError(null);
      interviewApi
        .listForApplication(app.id)
        .then((list) => active && setInterviews(list))
        .catch((err: unknown) => {
          if (active) setTabLoadError(err instanceof Error ? err.message : isVi ? 'Không thể tải lịch phỏng vấn' : 'Failed to load interviews');
        })
        .finally(() => active && setLoadingInterviews(false));

      teamApi
        .members()
        .then((members) => active && setTeamMembers(members))
        .catch(() => {});
      return () => {
        active = false;
      };
    }
  }, [activeTab, app.id, isVi]);

  // Load Notes when tab is active
  useEffect(() => {
    if (activeTab === 'notes') {
      let active = true;
      setLoadingNotes(true);
      setTabLoadError(null);
      noteApi
        .list(app.id)
        .then((list) => active && setNotes(list))
        .catch((err: unknown) => {
          if (active) setTabLoadError(err instanceof Error ? err.message : isVi ? 'Không thể tải ghi chú' : 'Failed to load notes');
        })
        .finally(() => active && setLoadingNotes(false));
      return () => {
        active = false;
      };
    }
  }, [activeTab, app.id, isVi]);

  // Load Messages when tab is active
  useEffect(() => {
    if (activeTab === 'messages') {
      let active = true;
      setLoadingMessages(true);
      setTabLoadError(null);
      messageApi
        .list(app.id)
        .then((list) => active && setMessages(list))
        .catch((err: unknown) => {
          if (active) setTabLoadError(err instanceof Error ? err.message : isVi ? 'Không thể tải tin nhắn' : 'Failed to load messages');
        })
        .finally(() => active && setLoadingMessages(false));
      return () => {
        active = false;
      };
    }
  }, [activeTab, app.id, isVi]);

  const move = async (stage: Stage, rejectionReason?: string) => {
    setBusy(true);
    setError(null);
    try {
      const updated = await applicationApi.updateStage(app.id, stage, rejectionReason);
      onUpdated(updated);
      toast(
        isVi
          ? `${app.candidateName}: ${stageLabels[stage]}. Ứng viên đã được thông báo.`
          : `${app.candidateName}: ${stageLabels[stage]}. Candidate notified.`,
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const viewCv = async () => {
    if (!app.cvId) return;
    try {
      await openCvFile(app.cvId);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleData.scheduledStart) {
      toast(isVi ? 'Vui lòng chọn thời gian bắt đầu' : 'Please select a start time', 'error');
      return;
    }

    const startDate = new Date(scheduleData.scheduledStart);
    const endDate = new Date(startDate.getTime() + scheduleData.durationMinutes * 60000);

    setBusy(true);
    try {
      const created = await interviewApi.schedule(app.id, {
        roundNumber: scheduleData.roundNumber,
        title: scheduleData.title,
        scheduledStart: startDate.toISOString(),
        scheduledEnd: endDate.toISOString(),
        format: scheduleData.format,
        location: scheduleData.location,
        notesToCandidate: scheduleData.notesToCandidate,
        panelistUserIds: scheduleData.panelistUserIds,
      });

      setInterviews((prev) => [...prev, created]);
      setShowScheduleModal(false);
      toast(
        isVi
          ? 'Đã lên lịch phỏng vấn và gửi email đính kèm lịch (.ics) cho ứng viên.'
          : 'Interview scheduled and calendar invite (.ics) sent to candidate.',
        'success',
      );
      if (app.currentStage === 'SCREENING' || app.currentStage === 'APPLIED') {
        move('INTERVIEW');
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : isVi ? 'Lỗi lên lịch phỏng vấn' : 'Failed to schedule interview', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleEvaluationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluatingInterview) return;

    setBusy(true);
    try {
      const scorecard = {
        'Kỹ năng chuyên môn': evaluationData.technical,
        'Giao tiếp & Ứng xử': evaluationData.communication,
        'Giải quyết vấn đề': evaluationData.problemSolving,
        'Phù hợp văn hóa': evaluationData.cultureFit,
      };

      const res = await interviewApi.evaluate(evaluatingInterview.id, {
        scorecard,
        recommendation: evaluationData.recommendation,
        notes: evaluationData.notes,
      });

      setInterviews((prev) =>
        prev.map((i) => (i.id === evaluatingInterview.id ? { ...i, myEvaluation: res } : i)),
      );
      setEvaluatingInterview(null);
      toast(isVi ? 'Đã lưu bảng đánh giá phỏng vấn.' : 'Interview scorecard saved.', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : isVi ? 'Lỗi gửi đánh giá' : 'Failed to submit scorecard', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim() || submittingNote) return;

    setSubmittingNote(true);
    try {
      const saved = await noteApi.create(app.id, {
        content: newNoteContent.trim(),
        isPrivate: newNotePrivate,
      });
      setNotes((prev) => [saved, ...prev]);
      setNewNoteContent('');
      setNewNotePrivate(false);
      toast(isVi ? 'Đã thêm ghi chú nội bộ.' : 'Internal note added.', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : isVi ? 'Lỗi thêm ghi chú' : 'Failed to add note', 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleDeleteNote = (noteId: number) => {
    setPendingDeleteNoteId(noteId);
  };

  const confirmDeleteNote = async () => {
    if (pendingDeleteNoteId === null) return;
    const noteId = pendingDeleteNoteId;
    setPendingDeleteNoteId(null);
    try {
      await noteApi.delete(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      toast(isVi ? 'Đã xóa ghi chú.' : 'Note deleted.', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : isVi ? 'Lỗi xóa ghi chú' : 'Failed to delete note', 'error');
    }
  };

  const handleSendQuickMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMsg.trim() || sendingMsg) return;

    setSendingMsg(true);
    try {
      const saved = await messageApi.send(app.id, quickMsg.trim());
      setMessages((prev) => [...prev, saved]);
      setQuickMsg('');
      toast(isVi ? 'Đã gửi tin nhắn.' : 'Message sent.', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : isVi ? 'Lỗi gửi tin nhắn' : 'Failed to send message', 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const next = nextStepMap[app.currentStage];
  const finished = app.currentStage === 'HIRED' || app.currentStage === 'REJECTED';
  const history = [...(app.history ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  return (
    <div
      ref={panelRef}
      className="bg-white dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-soft-xs scroll-mt-24 overflow-hidden"
      data-testid="candidate-panel"
    >
      {/* Candidate Top Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <Avatar name={app.candidateName} size="w-12 h-12" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="font-editorial text-xl font-medium tracking-tight text-slate-900 dark:text-slate-50">{app.candidateName}</h2>
              <TierBadge tier={app.candidatePlanTier} kind="candidate" />
            </div>
            {app.candidateHeadline && (
              <p className="text-sm text-slate-600 dark:text-slate-300">{app.candidateHeadline}</p>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>
                {isVi ? 'Ứng tuyển ' : 'Applied for '}
                <Link
                  to={`/jobs/${app.jobId}`}
                  className="font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  {app.jobTitle}
                </Link>
              </span>
              <span className="tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {formatDate(app.appliedAt, lang)}
              </span>
            </p>
          </div>
          <StageBadge stage={app.currentStage} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
          <a
            href={`mailto:${app.candidateEmail}`}
            className="inline-flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            <Mail className="w-4 h-4" /> {app.candidateEmail}
          </a>
          {app.candidatePhone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-4 h-4" /> {app.candidatePhone}
            </span>
          )}
          {app.candidateCity && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> {getCityLabel(app.candidateCity, language)}
            </span>
          )}
        </div>
        {/* Always-reachable quick decision bar right in candidate header (F22) */}
        {!finished && (
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            {next && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onOpenComposer('ADVANCE', next.stage)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                {next.label}
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => onOpenComposer('REJECT')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5 stroke-[1.5]" />
              {isVi ? 'Chưa phù hợp' : 'Not selected'}
            </button>
          </div>
        )}
      </div>

      {/* Tabs Header */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-slate-200 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]/80 px-2.5 sm:px-5 pt-2 gap-0.5 sm:gap-1 text-xs font-medium">
        <button
          type="button"
          data-testid="tab-profile"
          onClick={() => setActiveTab('profile')}
          className={`pb-2.5 px-2 sm:px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'profile'
              ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5 stroke-[1.5] hidden sm:block" />
          {isVi ? 'Hồ sơ' : 'Profile'}
        </button>
        <button
          type="button"
          data-testid="tab-interviews"
          onClick={() => setActiveTab('interviews')}
          className={`pb-2.5 px-2 sm:px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'interviews'
              ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 stroke-[1.5] hidden sm:block" />
          {isVi ? 'Phỏng vấn' : 'Interviews'} {interviews.length > 0 && `(${interviews.length})`}
        </button>
        <button
          type="button"
          data-testid="tab-notes"
          onClick={() => setActiveTab('notes')}
          className={`pb-2.5 px-2 sm:px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'notes'
              ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <StickyNote className="w-3.5 h-3.5 stroke-[1.5] hidden sm:block" />
          {isVi ? 'Ghi chú' : 'Notes'} {notes.length > 0 && `(${notes.length})`}
        </button>
        <button
          type="button"
          data-testid="tab-messages"
          onClick={() => setActiveTab('messages')}
          className={`pb-2.5 px-2 sm:px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'messages'
              ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 stroke-[1.5] hidden sm:block" />
          {isVi ? 'Tin nhắn' : 'Messages'}
        </button>
      </div>

      {/* TAB 1: PROFILE */}
      {activeTab === 'profile' && (
        <div className="p-5 space-y-5 text-sm">
          {/* Flush 5-Step Pipeline Bar — zero nested card chrome, balanced 2-col mobile + 5-col desktop */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {isVi ? 'Tiến trình tuyển dụng (chọn vòng để chuyển trạng thái & gửi mail)' : 'Hiring pipeline (click a stage to advance & email)'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:items-stretch rounded-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800">
              {(['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFERED', 'HIRED'] as Stage[]).map((st, idx) => {
                const currentIdx = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFERED', 'HIRED'].indexOf(app.currentStage);
                const isCurrent = app.currentStage === st;
                const isPassed = currentIdx > idx;
                const compactLabel =
                  st === 'OFFERED' ? (isVi ? 'Đề nghị' : 'Offer') : stageLabels[st];
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={finished || st === 'APPLIED' || isCurrent}
                    onClick={() => onOpenComposer('ADVANCE', st)}
                    className={`sm:flex-auto px-1.5 xl:px-2.5 py-2.5 text-[11.5px] xl:text-xs font-medium text-center transition-colors whitespace-nowrap truncate ${
                      idx === 4 ? 'col-span-2 sm:col-span-1' : idx % 2 === 1 ? 'border-l sm:border-l-0 border-slate-200/80 dark:border-slate-800' : ''
                    } ${
                      isCurrent
                        ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] font-semibold'
                        : isPassed
                          ? 'bg-[#F3FAF6] dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50 cursor-pointer'
                          : finished
                            ? 'bg-[#FAF9F5] dark:bg-[#171614] text-slate-400 cursor-not-allowed'
                            : 'bg-white dark:bg-[#1C1B19] text-slate-600 dark:text-slate-300 hover:bg-[#FAF9F5] dark:hover:bg-slate-800/50 cursor-pointer'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-70 mr-1">{idx + 1}.</span>
                    {compactLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {app.cvDownloadable ? (
              <button onClick={viewCv} className={btnSecondary} data-testid="view-cv">
                {isVi ? 'Xem CV' : 'View CV'}
                {app.cvFileName ? ` (${app.cvFileName})` : ''}
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                {isVi ? 'CV mẫu từ dữ liệu demo — không có file đính kèm.' : 'Demo CV record — no file attachment.'}
              </span>
            )}
            {app.matchScore !== null && app.matchScore !== undefined && (
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {isVi ? (
                  <>
                    Khớp <span className="font-semibold">{Math.round(app.matchScore)}%</span> kỹ năng yêu cầu
                  </>
                ) : (
                  <>
                    Matched <span className="font-semibold">{Math.round(app.matchScore)}%</span> of required skills
                  </>
                )}
              </span>
            )}
          </div>

          {app.candidateSkills?.length > 0 && (
            <div>
              <p className="font-medium text-slate-900 dark:text-white mb-1.5">{isVi ? 'Kỹ năng' : 'Skills'}</p>
              <div className="flex flex-wrap gap-1.5">
                {app.candidateSkills.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="font-medium text-slate-900 dark:text-white mb-1.5">{isVi ? 'Thư giới thiệu' : 'Cover Letter'}</p>
            <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line selectable-text">
              {app.coverLetter?.trim() || (
                <span className="text-slate-400">
                  {isVi ? 'Ứng viên không gửi thư giới thiệu.' : 'No cover letter provided.'}
                </span>
              )}
            </p>
          </div>

          {app.currentStage === 'REJECTED' && app.rejectionReason && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-slate-700 dark:text-slate-300">
              <span className="font-medium">{isVi ? 'Lý do từ chối: ' : 'Rejection reason: '}</span>
              {app.rejectionReason}
            </div>
          )}

          <div>
            <p className="font-medium text-slate-900 dark:text-white mb-2">{isVi ? 'Lịch sử' : 'History'}</p>
            <ol className="space-y-0">
              {history.map((h, i) => {
                const isLast = i === history.length - 1;
                const dotTone =
                  h.toStage === 'REJECTED'
                    ? 'bg-rose-500 dark:bg-rose-400'
                    : h.toStage === 'INTERVIEW'
                      ? 'bg-sky-500 dark:bg-sky-400'
                      : h.toStage === 'SCREENING'
                        ? 'bg-slate-400 dark:bg-slate-500'
                        : 'bg-emerald-600 dark:bg-emerald-400';
                return (
                  <li key={i} className={`relative pl-5 ${isLast ? '' : 'pb-3'}`}>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[4px] top-3 bottom-0 w-px bg-slate-200 dark:bg-slate-700"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-[#1C1B19] ${dotTone}`}
                    />
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      {h.fromStage ? `${stageLabels[h.fromStage]} → ${stageLabels[h.toStage]}` : isVi ? 'Nộp hồ sơ' : 'Submitted application'}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 ml-2 tabular-nums">
                      {formatDateTime(h.createdAt, lang)}
                    </span>
                    {h.note && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{h.note}</p>}
                  </li>
                );
              })}
            </ol>
          </div>

          {error && <ErrorBox message={error} />}

          {!finished && (
            <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={busy}
                onClick={() => onOpenComposer('ADVANCE', next?.stage)}
                className={btnPrimary}
                data-testid="next-stage"
              >
                <Mail className="w-4 h-4" />
                {isVi
                  ? next
                    ? `Mời vòng ${next.stage === 'OFFERED' ? 'Đề nghị (Offer)' : stageLabels[next.stage]} & Gửi mail`
                    : 'Mời vòng tiếp theo & Gửi mail'
                  : next
                    ? `Invite to ${stageLabels[next.stage]} & Send Email`
                    : 'Invite Next Round & Send Email'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onOpenComposer('REJECT', 'REJECTED')}
                data-testid="reject-stage-btn"
                className={`${btnSecondary} !text-rose-600 dark:!text-rose-400 hover:!border-rose-300`}
              >
                <XCircle className="w-4 h-4" />
                {isVi ? 'Từ chối & Gửi mail phản hồi' : 'Reject & Send Feedback Email'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERVIEWS */}
      {activeTab === 'interviews' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium text-slate-900 dark:text-slate-50 text-sm">
              {isVi ? 'Lịch phỏng vấn ứng viên' : 'Candidate Interview Schedule'}
            </h3>
            <button
              type="button"
              data-testid="btn-open-schedule-interview"
              onClick={() => setShowScheduleModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white dark:text-[#151513] bg-emerald-600 dark:bg-[#F2EFE9] rounded-lg hover:bg-emerald-700 dark:hover:bg-white transition-colors shadow-soft-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.5]" /> {isVi ? 'Lên lịch phỏng vấn' : 'Schedule Interview'}
            </button>
          </div>

          {tabLoadError && <ErrorBox message={tabLoadError} />}

          {loadingInterviews ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              {isVi ? 'Đang tải lịch phỏng vấn...' : 'Loading interviews...'}
            </p>
          ) : interviews.length === 0 ? (
            <div className="border border-dashed border-slate-200 dark:border-slate-800 bg-[#FAF9F5]/60 dark:bg-[#161513] rounded-xl p-6 text-center text-xs text-slate-500">
              <Calendar className="w-7 h-7 mx-auto mb-2 text-slate-400 dark:text-slate-600 stroke-[1.5]" />
              <p className="font-medium text-slate-700 dark:text-slate-300">
                {isVi ? 'Chưa có buổi phỏng vấn nào cho ứng viên này.' : 'No interviews scheduled for this candidate yet.'}
              </p>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                {isVi
                  ? 'Nhấn "Lên lịch phỏng vấn" để gửi thư mời kèm file lịch (.ics) và phân công người phỏng vấn.'
                  : 'Click "Schedule Interview" to send a calendar invite (.ics) and assign panelists.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden">
              {interviews.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-[#FAF9F5]/50 dark:bg-[#161513] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {isVi ? `Vòng ${item.roundNumber}` : `Round ${item.roundNumber}`}
                      </span>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-50 text-sm">
                        {item.title || (isVi ? 'Phỏng vấn' : 'Interview')}
                      </h4>
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {item.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 stroke-[1.5]" />
                      <span className="tabular-nums">{formatDateTime(item.scheduledStart, lang)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.format === 'ONLINE' ? (
                        <Video className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                      ) : (
                        <Building className="w-3.5 h-3.5 text-slate-500 stroke-[1.5]" />
                      )}
                      <span>
                        {item.format === 'ONLINE'
                          ? isVi
                            ? 'Trực tuyến'
                            : 'Online'
                          : isVi
                            ? 'Trực tiếp'
                            : 'In-person'}
                        :{' '}
                        {item.location ? (
                          item.location.startsWith('http') ? (
                            <a
                              href={item.location}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-700 dark:text-emerald-400 hover:underline"
                            >
                              {item.location}
                            </a>
                          ) : (
                            item.location
                          )
                        ) : isVi ? (
                          'Chưa cập nhật'
                        ) : (
                          'TBD'
                        )}
                      </span>
                    </div>
                  </div>

                  {item.panelists && item.panelists.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <p className="text-[11px] font-medium text-slate-500 mb-1">
                        {isVi ? 'Người phỏng vấn:' : 'Panelists:'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.panelists.map((p) => (
                          <span
                            key={p.userId}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#1C1B19] text-[11px] border border-slate-200 dark:border-slate-700"
                          >
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {p.fullName}
                            </span>
                            {p.evaluated && (
                              <span title={isVi ? 'Đã đánh giá' : 'Evaluated'}>
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Evaluation Actions */}
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                    {item.myEvaluation ? (
                      <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 stroke-[1.5]" />{' '}
                        {isVi ? 'Đã gửi đánh giá (Đề xuất: ' : 'Scorecard submitted (Recommendation: '}
                        {item.myEvaluation.recommendation})
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEvaluatingInterview(item)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />{' '}
                        {isVi ? 'Đánh giá ứng viên (Scorecard)' : 'Evaluate Candidate (Scorecard)'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Schedule Form Modal */}
          {showScheduleModal && createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[#151513]/65 backdrop-blur-[2px] p-4"
              role="dialog"
              aria-modal="true"
              aria-label={isVi ? 'Lên lịch phỏng vấn mới' : 'Schedule New Interview'}
              data-testid="schedule-interview-modal"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setShowScheduleModal(false);
              }}
            >
              <div className="bg-white dark:bg-[#1C1B19] rounded-2xl max-w-lg w-full shadow-soft-xl border border-slate-200/90 dark:border-slate-800 max-h-[90vh] flex flex-col overflow-hidden">
                <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]">
                  <h3 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50">
                    {isVi ? 'Lên lịch phỏng vấn mới' : 'Schedule New Interview'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowScheduleModal(false)}
                    aria-label={isVi ? 'Đóng' : 'Close'}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleScheduleSubmit} className="flex flex-col flex-1 min-h-0 text-xs sm:text-sm">
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                        {isVi ? 'Vòng phỏng vấn' : 'Interview Round'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={scheduleData.roundNumber}
                        onChange={(e) =>
                          setScheduleData({ ...scheduleData, roundNumber: Number(e.target.value) })
                        }
                        className={`${inputCls} font-mono tabular-nums`}
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                        {isVi ? 'Thời lượng (phút)' : 'Duration (minutes)'}
                      </label>
                      <input
                        type="number"
                        min={15}
                        step={15}
                        value={scheduleData.durationMinutes}
                        onChange={(e) =>
                          setScheduleData({ ...scheduleData, durationMinutes: Number(e.target.value) })
                        }
                        className={`${inputCls} font-mono tabular-nums`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                      {isVi ? 'Tiêu đề buổi phỏng vấn' : 'Interview Title'}
                    </label>
                    <input
                      type="text"
                      value={scheduleData.title}
                      onChange={(e) => setScheduleData({ ...scheduleData, title: e.target.value })}
                      className={inputCls}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-7">
                      <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                        {isVi ? 'Thời gian bắt đầu' : 'Start Time'}
                      </label>
                      <input
                        type="datetime-local"
                        value={scheduleData.scheduledStart}
                        onChange={(e) => setScheduleData({ ...scheduleData, scheduledStart: e.target.value })}
                        className={`${inputCls} tabular-nums`}
                        required
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                        {isVi ? 'Hình thức' : 'Format'}
                      </label>
                      <select
                        value={scheduleData.format}
                        onChange={(e) =>
                          setScheduleData({
                            ...scheduleData,
                            format: e.target.value as 'ONLINE' | 'OFFLINE',
                          })
                        }
                        className={inputCls}
                      >
                        <option value="ONLINE">{isVi ? 'Trực tuyến (Online)' : 'Online (Video)'}</option>
                        <option value="OFFLINE">{isVi ? 'Trực tiếp (Văn phòng)' : 'In-person (On-site)'}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                      {isVi ? 'Đường dẫn họp / Địa điểm' : 'Meeting Link / Location'}
                    </label>
                    <input
                      type="text"
                      value={scheduleData.location}
                      onChange={(e) => setScheduleData({ ...scheduleData, location: e.target.value })}
                      className={inputCls}
                      placeholder={
                        scheduleData.format === 'ONLINE'
                          ? 'https://meet.google.com/...'
                          : isVi
                            ? 'Địa chỉ văn phòng công ty'
                            : 'Company office address'
                      }
                      required
                    />
                  </div>

                  {teamMembers.length > 0 && (
                    <div>
                      <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                        {isVi ? 'Người phỏng vấn tham gia' : 'Assign Panelists'}
                      </label>
                      <div className="max-h-32 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl p-2 space-y-1">
                        {teamMembers.map((m) => {
                          const checked = scheduleData.panelistUserIds.includes(m.userId);
                          return (
                            <label
                              key={m.userId}
                              className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 rounded-lg cursor-pointer transition-colors"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                className="accent-emerald-600 cursor-pointer"
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...scheduleData.panelistUserIds, m.userId]
                                    : scheduleData.panelistUserIds.filter((id) => id !== m.userId);
                                  setScheduleData({ ...scheduleData, panelistUserIds: next });
                                }}
                              />
                              <span className="text-xs text-slate-700 dark:text-slate-200">
                                <strong className="font-medium text-slate-900 dark:text-[#F2EFE9]">{m.fullName}</strong>{' '}
                                <span className="text-slate-500 dark:text-slate-400">· {m.jobTitle || m.teamRole}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                      {isVi ? 'Ghi chú gửi ứng viên (email)' : 'Notes to Candidate (email)'}
                    </label>
                    <textarea
                      rows={2}
                      value={scheduleData.notesToCandidate}
                      onChange={(e) =>
                        setScheduleData({ ...scheduleData, notesToCandidate: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  </div>

                  <div className="shrink-0 flex justify-end gap-2 px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]">
                    <button
                      type="button"
                      onClick={() => setShowScheduleModal(false)}
                      className={btnSecondary}
                    >
                      {isVi ? 'Hủy' : 'Cancel'}
                    </button>
                    <button type="submit" disabled={busy} className={btnPrimary}>
                      {busy
                        ? isVi
                          ? 'Đang lên lịch...'
                          : 'Scheduling...'
                        : isVi
                          ? 'Xác nhận & Gửi thư mời'
                          : 'Confirm & Send Invite'}
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )}

          {/* Evaluation Form Modal */}
          {evaluatingInterview && createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[#151513]/65 backdrop-blur-[2px] p-4"
              role="dialog"
              aria-modal="true"
              aria-label={isVi ? 'Đánh giá phỏng vấn' : 'Interview Scorecard'}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setEvaluatingInterview(null);
              }}
            >
              <div className="bg-white dark:bg-[#1C1B19] rounded-2xl max-w-lg w-full shadow-soft-xl border border-slate-200/90 dark:border-slate-800 max-h-[90vh] flex flex-col overflow-hidden">
                <div className="shrink-0 flex items-start justify-between gap-3 px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]">
                  <div>
                    <h3 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50">
                      {isVi
                        ? `Đánh giá phỏng vấn — Vòng ${evaluatingInterview.roundNumber}`
                        : `Interview Scorecard — Round ${evaluatingInterview.roundNumber}`}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {isVi
                        ? 'Thang điểm 1 (kém) đến 5 (xuất sắc). Chỉ hiển thị với hội đồng tuyển dụng.'
                        : 'Scale 1 (poor) to 5 (excellent). Visible only to your hiring team.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEvaluatingInterview(null)}
                    aria-label={isVi ? 'Đóng' : 'Close'}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleEvaluationSubmit} className="flex flex-col flex-1 min-h-0 text-xs sm:text-sm">
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3.5">
                  {[
                    { key: 'technical', label: isVi ? '1. Kỹ năng chuyên môn' : '1. Technical Skills' },
                    { key: 'communication', label: isVi ? '2. Giao tiếp & Trình bày' : '2. Communication' },
                    { key: 'problemSolving', label: isVi ? '3. Tư duy giải quyết vấn đề' : '3. Problem Solving' },
                    { key: 'cultureFit', label: isVi ? '4. Phù hợp văn hóa & Thái độ' : '4. Culture Fit' },
                  ].map((field) => (
                    <div key={field.key} className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{field.label}</span>
                      <div className="flex gap-1 shrink-0">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <button
                            key={score}
                            type="button"
                            onClick={() =>
                              setEvaluationData({
                                ...evaluationData,
                                [field.key]: score,
                              })
                            }
                            className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                              (evaluationData as Record<string, unknown>)[field.key] as number >= score
                                ? 'bg-emerald-600 dark:bg-emerald-500 text-white shadow-soft-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="pt-2">
                    <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                      {isVi ? 'Đề xuất tuyển dụng' : 'Hiring Recommendation'}
                    </label>
                    <select
                      value={evaluationData.recommendation}
                      onChange={(e) =>
                        setEvaluationData({
                          ...evaluationData,
                          recommendation: e.target.value as typeof evaluationData.recommendation,
                        })
                      }
                      className={inputCls}
                    >
                      <option value="STRONG_HIRE">{isVi ? 'Rất muốn tuyển (Strong Hire)' : 'Strong Hire'}</option>
                      <option value="HIRE">{isVi ? 'Đồng ý tuyển (Hire)' : 'Hire'}</option>
                      <option value="NEUTRAL">{isVi ? 'Phân vân / Trung lập (Neutral)' : 'Neutral'}</option>
                      <option value="NO_HIRE">{isVi ? 'Không tuyển (No Hire)' : 'No Hire'}</option>
                      <option value="STRONG_NO_HIRE">{isVi ? 'Kiên quyết từ chối (Strong No Hire)' : 'Strong No Hire'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium mb-1 text-slate-700 dark:text-slate-300">
                      {isVi ? 'Nhận xét chi tiết' : 'Detailed Feedback'}
                    </label>
                    <textarea
                      rows={3}
                      value={evaluationData.notes}
                      onChange={(e) =>
                        setEvaluationData({ ...evaluationData, notes: e.target.value })
                      }
                      placeholder={
                        isVi
                          ? 'Ưu điểm, nhược điểm, mức lương đề xuất...'
                          : 'Strengths, gaps, recommended level/offer...'
                      }
                      className={inputCls}
                    />
                  </div>
                  </div>

                  <div className="shrink-0 flex justify-end gap-2 px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]">
                    <button
                      type="button"
                      onClick={() => setEvaluatingInterview(null)}
                      className={btnSecondary}
                    >
                      {isVi ? 'Đóng' : 'Close'}
                    </button>
                    <button type="submit" disabled={busy} className={btnPrimary}>
                      {busy
                        ? isVi
                          ? 'Đang lưu...'
                          : 'Saving...'
                        : isVi
                          ? 'Gửi bảng đánh giá'
                          : 'Submit Scorecard'}
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )}
        </div>
      )}

      {/* TAB 3: NOTES */}
      {activeTab === 'notes' && (
        <div className="p-5 space-y-4">
          <form onSubmit={handleAddNote} className="space-y-2.5">
            <textarea
              data-testid="new-note-textarea"
              rows={2}
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder={
                isVi
                  ? 'Thêm ghi chú nội bộ về ứng viên này (chỉ hội đồng tuyển dụng xem được)...'
                  : 'Add an internal note about this candidate (visible only to your hiring team)...'
              }
              className={inputCls}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newNotePrivate}
                  onChange={(e) => setNewNotePrivate(e.target.checked)}
                  className="accent-emerald-600 cursor-pointer"
                />
                <Lock
                  className={`w-3.5 h-3.5 stroke-[1.5] transition-colors ${
                    newNotePrivate ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>
                  {isVi ? 'Chỉ mình tôi và Quản trị viên xem được' : 'Visible only to me and Admins'}
                </span>
              </label>
              <button
                type="submit"
                disabled={!newNoteContent.trim() || submittingNote}
                className="px-3.5 py-2 text-xs font-medium text-white dark:text-[#151513] bg-emerald-600 dark:bg-[#F2EFE9] rounded-lg hover:bg-emerald-700 dark:hover:bg-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submittingNote ? (isVi ? 'Đang lưu...' : 'Saving...') : isVi ? 'Thêm ghi chú' : 'Add Note'}
              </button>
            </div>
          </form>

          {tabLoadError && <ErrorBox message={tabLoadError} />}

          <div className="border-t border-slate-200/80 dark:border-slate-800 pt-3">
            {loadingNotes ? (
              <p className="text-xs text-slate-400 text-center py-4">
                {isVi ? 'Đang tải ghi chú...' : 'Loading notes...'}
              </p>
            ) : notes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                {isVi ? 'Chưa có ghi chú nào.' : 'No internal notes yet.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 bg-[#FAF9F5]/50 dark:bg-[#161513] text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-slate-900 dark:text-slate-100">{n.authorName}</span>
                        <span className="text-[11px] text-slate-500">· {n.authorRole}</span>
                        {n.isPrivate ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-[#1C1B19] text-slate-700 dark:text-slate-200">
                            <Lock className="w-2.5 h-2.5 stroke-[1.5]" /> {isVi ? 'Riêng tư' : 'Private'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <Globe className="w-2.5 h-2.5 stroke-[1.5]" /> {isVi ? 'Toàn đội ngũ' : 'Team'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-slate-400 tabular-nums">{timeAgo(n.createdAt, lang)}</span>
                        {n.mine && (
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(n.id)}
                            className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                            title={isVi ? 'Xóa ghi chú' : 'Delete note'}
                            aria-label={isVi ? 'Xóa ghi chú' : 'Delete note'}
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: QUICK MESSAGES */}
      {activeTab === 'messages' && (
        <div className="p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
              {isVi ? `Trao đổi nhanh với ${app.candidateName}` : `Quick chat with ${app.candidateName}`}
            </span>
            <Link
              to={`/messages?applicationId=${app.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              {isVi ? 'Mở trang chat đầy đủ' : 'Open full chat'} <ExternalLink className="w-3 h-3 stroke-[1.5]" />
            </Link>
          </div>

          {tabLoadError && <ErrorBox message={tabLoadError} />}

          <div className="max-h-60 overflow-y-auto space-y-2.5 p-3 bg-[#FAF9F5]/75 dark:bg-[#161513] border border-slate-200/80 dark:border-slate-800 rounded-xl">
            {loadingMessages ? (
              <p className="text-xs text-slate-400 text-center py-4">
                {isVi ? 'Đang tải tin nhắn...' : 'Loading messages...'}
              </p>
            ) : messages.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                {isVi ? 'Chưa có tin nhắn nào.' : 'No messages yet.'}
              </p>
            ) : (
              messages.map((m) => {
                const isMe = m.senderUserId === user?.id;
                return (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl text-xs max-w-[85%] ${
                      isMe
                        ? 'ml-auto bg-emerald-600 dark:bg-emerald-700 text-white'
                        : 'mr-auto bg-white dark:bg-[#1C1B19] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800'
                    }`}
                  >
                    <p className="font-medium text-[11px] opacity-80 mb-0.5 tabular-nums">
                      {isMe ? (isVi ? 'Bạn' : 'You') : m.senderName} · {formatDateTime(m.createdAt, lang)}
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSendQuickMsg} className="flex gap-2">
            <input
              type="text"
              value={quickMsg}
              onChange={(e) => setQuickMsg(e.target.value)}
              placeholder={isVi ? 'Nhập tin nhắn gửi ứng viên...' : 'Type a message to candidate...'}
              aria-label={isVi ? 'Nhập tin nhắn gửi ứng viên' : 'Type a message to candidate'}
              className={`${inputCls} text-xs`}
            />
            <button
              type="submit"
              disabled={!quickMsg.trim() || sendingMsg}
              className="px-3.5 py-2 bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] rounded-lg font-medium text-xs hover:bg-emerald-700 dark:hover:bg-white disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 stroke-[1.5]" /> {isVi ? 'Gửi' : 'Send'}
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeleteNoteId !== null}
        title={isVi ? 'Xóa ghi chú nội bộ?' : 'Delete internal note?'}
        message={isVi ? 'Bạn có chắc chắn muốn xóa ghi chú này?' : 'Are you sure you want to delete this internal note?'}
        confirmLabel={isVi ? 'Xóa ghi chú' : 'Delete note'}
        danger
        onConfirm={confirmDeleteNote}
        onCancel={() => setPendingDeleteNoteId(null)}
      />
    </div>
  );
};

export const ApplicantsPage: React.FC = () => {
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const stageLabels = getStageLabels(lang);
  usePageTitle(isVi ? 'Ứng viên' : 'Applicants');
  const [params, setParams] = useSearchParams();
  const jobFilter = params.get('job') ?? params.get('jobId') ?? '';
  const stageFilter = params.get('stage') ?? '';
  const selectedId = params.get('id') ?? params.get('appId');
  const [apps, setApps] = useState<Application[] | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Multi-select & Email Composer state
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [composerState, setComposerState] = useState<{
    open: boolean;
    mode: 'ADVANCE' | 'REJECT';
    initialStage?: Stage;
    targets: Application[];
  }>({
    open: false,
    mode: 'ADVANCE',
    targets: [],
  });

  const load = () => {
    setError(null);
    applicationApi
      .forRecruiter()
      .then(setApps)
      .catch((e: Error) => setError(e.message));
  };

  useEffect(() => {
    load();
    jobApi.mine().then(setJobs).catch(() => undefined);
  }, []);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: 'id' in changes });
  };

  const byJob = useMemo(
    () => (apps ?? []).filter((a) => !jobFilter || String(a.jobId) === jobFilter),
    [apps, jobFilter],
  );
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return byJob
      .filter((a) => !stageFilter || a.currentStage === stageFilter)
      .filter(
        (a) =>
          !q ||
          `${a.candidateName} ${a.candidateEmail} ${a.candidateHeadline ?? ''}`
            .toLowerCase()
            .includes(q),
      )
      .sort(
        (a, b) =>
          (b.candidatePriorityWeight ?? 0) - (a.candidatePriorityWeight ?? 0) ||
          new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
      );
  }, [byJob, stageFilter, query]);

  const eligibleVisible = useMemo(
    () => visible.filter((a) => a.currentStage !== 'HIRED' && a.currentStage !== 'REJECTED'),
    [visible],
  );

  const selectedAppsForBulk = useMemo(
    () => (apps ?? []).filter((a) => checkedIds.includes(a.id) && a.currentStage !== 'HIRED' && a.currentStage !== 'REJECTED'),
    [apps, checkedIds],
  );

  const allEligibleChecked =
    eligibleVisible.length > 0 && eligibleVisible.every((a) => checkedIds.includes(a.id));

  const toggleCheckOne = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCheckAllEligible = () => {
    if (allEligibleChecked) {
      const eligibleSet = new Set(eligibleVisible.map((a) => a.id));
      setCheckedIds((prev) => prev.filter((id) => !eligibleSet.has(id)));
    } else {
      const merged = new Set([...checkedIds, ...eligibleVisible.map((a) => a.id)]);
      setCheckedIds(Array.from(merged));
    }
  };

  const selected =
    (selectedId
      ? visible.find((a) => String(a.id) === selectedId) ??
        (apps ?? []).find((a) => String(a.id) === selectedId)
      : visible[0]) ?? null;

  // J / K keyboard navigation through visible applicants for power recruiters (F22)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (composerState.open || visible.length <= 1) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement as HTMLElement)?.isContentEditable) return;
      if (e.key === 'j' || e.key === 'k') {
        const idx = selected ? visible.findIndex((a) => a.id === selected.id) : 0;
        const nextIdx = e.key === 'j' ? Math.min(visible.length - 1, idx + 1) : Math.max(0, idx - 1);
        if (nextIdx !== idx && visible[nextIdx]) {
          e.preventDefault();
          const nextParams = new URLSearchParams(params);
          nextParams.set('id', String(visible[nextIdx].id));
          setParams(nextParams, { replace: true });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [composerState.open, visible, selected, params, setParams]);

  if (error)
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <ErrorBox message={error} onRetry={load} />
      </div>
    );
  if (!apps) return <PageLoader />;

  const jobOptions = jobs.length
    ? jobs
    : [...new Map(apps.map((a) => [a.jobId, { id: a.jobId, title: a.jobTitle } as Job])).values()];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50">
            {isVi ? 'Quản lý Ứng viên & Gửi phản hồi' : 'Applicants & Candidate Outreach'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isVi
              ? 'Chọn một hoặc nhiều ứng viên để mời tham gia vòng tiếp theo hoặc gửi thư từ chối theo văn mẫu / tự soạn.'
              : 'Select one or multiple candidates to invite to the next round or send polite rejection emails using templates or custom text.'}
          </p>
        </div>
        <ExportMenu
          testId="export-applicants"
          allowPrint={false}
          disabled={apps.length === 0}
          onExportCsv={(l) => exportApi.applications(l, jobFilter ? Number(jobFilter) : null)}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <select
          aria-label={isVi ? 'Lọc theo tin' : 'Filter by job'}
          value={jobFilter}
          onChange={(e) => update({ job: e.target.value, id: '' })}
          className={`${inputCls} w-auto max-w-xs`}
        >
          <option value="">{isVi ? 'Tất cả tin tuyển dụng' : 'All Job Postings'}</option>
          {jobOptions.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isVi ? 'Tìm theo tên, email' : 'Search by name, email'}
            aria-label={isVi ? 'Tìm ứng viên' : 'Search applicants'}
            className={`${inputCls} pl-9 w-64`}
          />
        </div>
      </div>

      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        {['', ...STAGES].map((s) => {
          const count = s ? byJob.filter((a) => a.currentStage === s).length : byJob.length;
          return (
            <button
              key={s || 'all'}
              onClick={() => update({ stage: s, id: '' })}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px ${
                stageFilter === s
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-emerald-600'
              }`}
            >
              {s ? stageLabels[s] : isVi ? 'Tất cả' : 'All'} ({count})
            </button>
          );
        })}
      </div>

      {/* Multi-Select Bulk Action Bar */}
      {selectedAppsForBulk.length > 0 && (
        <div
          data-testid="bulk-action-bar"
          className="mt-4 rounded-xl border border-emerald-200/90 dark:border-emerald-800/70 bg-white dark:bg-[#1C1B19] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-soft-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-mono tabular-nums text-xs font-semibold shrink-0">
              {selectedAppsForBulk.length}
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-[#F2EFE9] tabular-nums">
                {isVi
                  ? `Đã chọn ${selectedAppsForBulk.length} ứng viên đủ điều kiện`
                  : `${selectedAppsForBulk.length} eligible candidates selected`}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isVi
                  ? 'Gửi email hàng loạt với tên ứng viên và vị trí tuyển dụng được cá nhân hóa tự động.'
                  : 'Send bulk emails with candidate name and job title personalized automatically.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="bulk-invite-btn"
              onClick={() =>
                setComposerState({
                  open: true,
                  mode: 'ADVANCE',
                  initialStage: 'INTERVIEW',
                  targets: selectedAppsForBulk,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-[#F2EFE9] dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <Mail className="w-3.5 h-3.5 stroke-[1.5]" />
              {isVi
                ? `Mời vòng tiếp theo & Gửi mail (${selectedAppsForBulk.length})`
                : `Invite Next Round & Email (${selectedAppsForBulk.length})`}
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
            <button
              type="button"
              data-testid="bulk-reject-btn"
              onClick={() =>
                setComposerState({
                  open: true,
                  mode: 'REJECT',
                  initialStage: 'REJECTED',
                  targets: selectedAppsForBulk,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <XCircle className="w-3.5 h-3.5 stroke-[1.5]" />
              {isVi
                ? `Từ chối & Gửi mail (${selectedAppsForBulk.length})`
                : `Reject & Email (${selectedAppsForBulk.length})`}
            </button>
            <button
              type="button"
              data-testid="bulk-clear-btn"
              onClick={() => setCheckedIds([])}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161513] text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isVi ? 'Bỏ chọn' : 'Clear'}
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          {visible.length === 0 ? (
            <EmptyState
              title={isVi ? 'Không có ứng viên nào' : 'No applicants found'}
              description={
                apps.length === 0
                  ? isVi
                    ? 'Hồ sơ ứng tuyển vào tin của bạn sẽ xuất hiện ở đây.'
                    : 'Applications submitted to your job postings will appear here.'
                  : isVi
                    ? 'Thử bỏ bớt bộ lọc.'
                    : 'Try clearing some filters.'
              }
            />
          ) : (
            <div className="space-y-2.5">
              {/* Select All Eligible Bar */}
              {eligibleVisible.length > 0 && (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1C1B19] text-xs">
                  <button
                    type="button"
                    data-testid="select-all-applicants"
                    onClick={toggleCheckAllEligible}
                    className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
                  >
                    {allEligibleChecked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                    <span>
                      {isVi
                        ? `Chọn tất cả ứng viên đang xử lý (${eligibleVisible.length})`
                        : `Select all active applicants (${eligibleVisible.length})`}
                    </span>
                  </button>
                  {selectedAppsForBulk.length > 0 && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {isVi ? `Đã chọn ${selectedAppsForBulk.length}` : `${selectedAppsForBulk.length} selected`}
                    </span>
                  )}
                </div>
              )}

              <ul className="space-y-2" data-testid="applicant-list">
                {visible.map((a) => {
                  const isFinal = a.currentStage === 'HIRED' || a.currentStage === 'REJECTED';
                  const isChecked = checkedIds.includes(a.id);
                  const isVipCandidate = (a.candidatePlanTier ?? '').toUpperCase() === 'VIP' || Boolean(a.candidateFeatured);
                  return (
                    <li key={a.id}>
                      <div
                        onClick={() => update({ id: String(a.id) })}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            update({ id: String(a.id) });
                          }
                        }}
                        className={`w-full text-left border rounded-2xl p-3.5 flex items-center gap-3 hover:border-emerald-300 transition-colors cursor-pointer ${
                          selected?.id === a.id
                            ? 'border-emerald-500 ring-1 ring-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                            : isChecked
                              ? 'border-emerald-400/70 bg-emerald-50/20 dark:bg-emerald-950/10'
                              : isVipCandidate
                                ? 'bg-amber-50/40 dark:bg-[#1C1B19] border-amber-300/85 dark:border-amber-700/60'
                                : 'bg-white dark:bg-[#1C1B19] border-slate-200/90 dark:border-slate-800'
                        }`}
                        data-testid="applicant-item"
                        data-candidate-tier={(a.candidatePlanTier ?? 'FREE').toUpperCase()}
                      >
                        <button
                          type="button"
                          disabled={isFinal}
                          data-testid={`select-applicant-${a.id}`}
                          onClick={(e) => toggleCheckOne(a.id, e)}
                          title={
                            isFinal
                              ? isVi
                                ? 'Hồ sơ đã kết thúc (Đã tuyển / Đã từ chối)'
                                : 'Application finalized (Hired / Rejected)'
                              : isVi
                                ? 'Chọn ứng viên để gửi mail hàng loạt'
                                : 'Select candidate for bulk email'
                          }
                          className={`p-1 rounded-lg transition-colors shrink-0 ${
                            isFinal
                              ? 'opacity-30 cursor-not-allowed text-slate-400'
                              : isChecked
                                ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100/60 cursor-pointer'
                                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer'
                          }`}
                        >
                          {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                        </button>
                        <Avatar name={a.candidateName} size="w-10 h-10" />
                        <span className="flex-1 min-w-0">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span className="font-medium text-slate-900 dark:text-white truncate">
                              {a.candidateName}
                            </span>
                            <TierBadge tier={a.candidatePlanTier} kind="candidate" />
                          </span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                            {a.jobTitle} · {timeAgo(a.appliedAt, lang)}
                          </span>
                        </span>
                        <span className="flex flex-col items-end gap-1 shrink-0">
                          <StageBadge stage={a.currentStage} />
                          {a.matchScore !== null && a.matchScore !== undefined && (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {isVi ? (
                                <>
                                  Khớp <span className="font-mono font-medium">{Math.round(a.matchScore)}%</span>
                                </>
                              ) : (
                                <>
                                  <span className="font-mono font-medium">{Math.round(a.matchScore)}%</span> Match
                                </>
                              )}
                            </span>
                          )}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
        <div className="lg:sticky lg:top-20 h-fit">
          {selected ? (
            <CandidatePanel
              app={selected}
              onUpdated={(u) =>
                setApps((list) => list?.map((x) => (x.id === u.id ? u : x)) ?? null)
              }
              onOpenComposer={(mode, targetStage) =>
                setComposerState({
                  open: true,
                  mode,
                  initialStage: targetStage,
                  targets: [selected],
                })
              }
            />
          ) : (
            <div className="hidden lg:block border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {isVi ? 'Chọn một ứng viên để xem hồ sơ.' : 'Select an applicant to view their profile.'}
            </div>
          )}
        </div>
      </div>

      {/* Stage & Email Composer Modal (Single & Bulk) */}
      <StageEmailComposerModal
        open={composerState.open}
        mode={composerState.mode}
        initialStage={composerState.initialStage}
        targets={composerState.targets}
        lang={lang}
        onClose={() => setComposerState((prev) => ({ ...prev, open: false }))}
        onSuccess={(updatedList) => {
          const updatedMap = new Map(updatedList.map((u) => [u.id, u]));
          setApps((prev) => prev?.map((item) => updatedMap.get(item.id) ?? item) ?? null);
          setCheckedIds((prev) => prev.filter((id) => !updatedMap.has(id)));
        }}
      />
    </div>
  );
};

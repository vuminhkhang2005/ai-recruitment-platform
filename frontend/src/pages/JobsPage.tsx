import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Compass,
  Crown,
  FileText,
  Flame,
  Lightbulb,
  SlidersHorizontal,
  Target,
  X,
} from 'lucide-react';
import { ApiError, candidateApi, companyApi, jobApi, aiApi } from '../lib/api';
import type {
  Company,
  CvItem,
  Job,
  JobFilterOptions,
  JobSortBy,
  Page,
  RecommendedJob,
  SkillMatchMode,
} from '../lib/types';
import { getCityLabel, getExpLevels, getJobTypes } from '../lib/format';
import { SearchBar } from '../components/jobs/SearchBar';
import { JobCard } from '../components/jobs/JobCard';
import { JobDetailPanel } from '../components/jobs/JobDetailPanel';
import { JobAdvancedFilterDrawer } from '../components/jobs/JobAdvancedFilterDrawer';
import { EmptyState, ErrorBox, Pagination, Spinner } from '../components/ui/primitives';
import { MultiSkillSelector } from '../components/ui/MultiSkillSelector';
import { useMatchScores } from '../lib/useMatchScores';
import { useMyApplications } from '../context/MyApplicationsContext';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { NotFoundPage } from './NotFoundPage';

const PAGE_SIZE = 12;
const getSalaryOptions = (lang: string) => [
  { value: '', label: lang === 'vi' ? 'Mọi mức lương' : 'All Salary Ranges' },
  { value: '10', label: lang === 'vi' ? 'Từ 10 triệu' : 'From 10M' },
  { value: '20', label: lang === 'vi' ? 'Từ 20 triệu' : 'From 20M' },
  { value: '30', label: lang === 'vi' ? 'Từ 30 triệu' : 'From 30M' },
  { value: '50', label: lang === 'vi' ? 'Từ 50 triệu' : 'From 50M' },
];
const getSorts = (lang: string): { value: JobSortBy; label: string }[] => [
  { value: 'newest', label: lang === 'vi' ? 'Mới nhất · VIP' : 'Newest · VIP' },
  { value: 'salary', label: lang === 'vi' ? 'Lương cao nhất' : 'Highest Salary' },
  { value: 'salary_asc', label: lang === 'vi' ? 'Lương thấp → cao' : 'Lowest Salary' },
  { value: 'deadline', label: lang === 'vi' ? 'Sắp hết hạn' : 'Closing Soon' },
  { value: 'views', label: lang === 'vi' ? 'Xem nhiều nhất' : 'Most Viewed' },
  { value: 'applicants', label: lang === 'vi' ? 'Nhiều người quan tâm' : 'Most Applied' },
];

const splitCsv = (raw: string | null) =>
  (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const splitPipe = (raw: string | null) =>
  (raw ?? '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

const selectCls =
  'h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 cursor-pointer transition-colors duration-150';

export const JobsPage: React.FC = () => {
  const { id: routeJobId } = useParams<{ id?: string }>();
  const [params, setParams] = useSearchParams();
  const latestParamsRef = useRef<URLSearchParams>(new URLSearchParams(params));
  const paramsString = params.toString();
  useEffect(() => {
    latestParamsRef.current = new URLSearchParams(paramsString);
  }, [paramsString]);
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguage();
  const isVi = language === 'vi';

  const q = params.get('q') ?? params.get('keyword') ?? '';
  const skillsParam = params.get('skills') ?? '';
  const selectedSkills = useMemo(() => splitCsv(skillsParam), [skillsParam]);
  const skillMode: SkillMatchMode =
    params.get('skillMode')?.toUpperCase() === 'ANY' ? 'ANY' : 'ALL';

  const city = params.get('city') ?? '';
  const citiesParam = params.get('cities') ?? '';
  const selectedCities = useMemo(() => {
    const merged = [...splitCsv(citiesParam), ...(city ? [city] : [])];
    return Array.from(new Set(merged));
  }, [citiesParam, city]);

  const level = params.get('level') ?? '';
  const levelsParam = params.get('levels') ?? '';
  const selectedLevels = useMemo(() => {
    const merged = [...splitCsv(levelsParam), ...(level ? [level] : [])].map((s) => s.toUpperCase());
    return Array.from(new Set(merged));
  }, [levelsParam, level]);

  const type = params.get('type') ?? '';
  const typesParam = params.get('types') ?? '';
  const selectedTypes = useMemo(() => {
    const merged = [...splitCsv(typesParam), ...(type ? [type] : [])].map((s) => s.toUpperCase());
    return Array.from(new Set(merged));
  }, [typesParam, type]);

  const industriesParam = params.get('industries') ?? '';
  const selectedIndustries = useMemo(() => splitPipe(industriesParam), [industriesParam]);

  const sizesParam = params.get('sizes') ?? '';
  const selectedSizes = useMemo(() => splitPipe(sizesParam), [sizesParam]);

  const salary = params.get('salary') ?? '';
  const maxSalary = params.get('maxSalary') ?? '';
  const disclosedSalaryOnly = params.get('disclosed') === '1';
  const postedWithinDays = params.get('posted') ?? '';
  const urgentOnly = params.get('urgent') === '1';
  const featuredOnly = params.get('featured') === '1';
  const verifiedCompanyOnly = params.get('verified') === '1';

  const sort = (params.get('sort') ?? 'newest') as JobSortBy;
  const page = Math.max(0, Number(params.get('page') ?? '1') - 1);

  const [facets, setFacets] = useState<JobFilterOptions | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(() => params.get('filters') === 'open');

  useEffect(() => {
    jobApi.filterOptions().then(setFacets).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (params.get('filters') === 'open') {
      setAdvancedOpen(true);
    }
  }, [params]);

  const [result, setResult] = useState<Page<Job> | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedJobId, setSelectedJobId] = useState<number | null>(routeJobId ? Number(routeJobId) : null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<{ status: number; message: string } | null>(null);

  const [reload, setReload] = useState(0);

  const { isAuthenticated, isRecruiter } = useAuth();
  const [showAiRecommendations, setShowAiRecommendations] = useState(() => params.get('recommended') === '1');
  const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJob[]>([]);
  const [loadingAiRecs, setLoadingAiRecs] = useState(false);
  const [candidateCvs, setCandidateCvs] = useState<CvItem[]>([]);
  const [selectedRecCvId, setSelectedRecCvId] = useState<number | null>(null);
  const [recFilter, setRecFilter] = useState<'all' | 'strong' | 'level' | 'unapplied'>('all');

  useEffect(() => {
    if (params.get('recommended') === '1') {
      setShowAiRecommendations(true);
    }
  }, [params]);

  useEffect(() => {
    if (isAuthenticated && !isRecruiter) {
      candidateApi
        .listCvs()
        .then((cvs) => {
          setCandidateCvs(cvs);
        })
        .catch(() => {});
    }
  }, [isAuthenticated, isRecruiter]);

  const fetchedRecCvRef = useRef<number | null | undefined>(undefined);

  useEffect(() => {
    if (!isAuthenticated || isRecruiter) return;
    if (fetchedRecCvRef.current === selectedRecCvId && selectedRecCvId !== null) return;
    let active = true;
    setLoadingAiRecs(true);
    aiApi
      .getRecommendedJobs(50, selectedRecCvId, 0)
      .then((recs) => {
        if (!active) return;
        setRecommendedJobs(recs);
        const resolvedCvId = selectedRecCvId ?? (recs.length > 0 ? recs[0].analyzedCvId ?? null : null);
        fetchedRecCvRef.current = resolvedCvId;
        if (selectedRecCvId === null && resolvedCvId != null) {
          setSelectedRecCvId(resolvedCvId);
        }
        const topLocalRecs = recs.filter((r) => r.matchScore >= 52 && r.locationMatched !== false);
        const firstRec = topLocalRecs[0] ?? recs[0];
        if (showAiRecommendations && firstRec && !routeJobId) {
          setSelectedJobId(firstRec.job.id);
          setSelectedJob(firstRec.job);
        }
      })
      .catch(() => {})
      .finally(() => active && setLoadingAiRecs(false));
    return () => {
      active = false;
    };
  }, [isAuthenticated, isRecruiter, selectedRecCvId]);

  const activeJobId = routeJobId ? Number(routeJobId) : selectedJobId;

  const handleSelectJob = (nextJob: Job) => {
    setSelectedJobId(nextJob.id);
    setSelectedJob(nextJob);
    if (routeJobId) {
      navigate(`/jobs/${nextJob.id}${location.search}`, { replace: true });
    }
  };

  // Title: If viewing a job, show job title, otherwise show search query
  usePageTitle(
    selectedJob
      ? `${selectedJob.title} - ${selectedJob.companyName}`
      : q
        ? (isVi ? `Việc làm ${q}` : `Jobs for ${q}`)
        : (isVi ? 'Tìm việc làm' : 'Job Search')
  );

  // Match scores for current page items + selected job
  const allJobIds = Array.from(
    new Set([...(result?.items.map((j) => j.id) ?? []), ...(activeJobId ? [activeJobId] : [])])
  );
  const scores = useMatchScores(allJobIds);
  const { appliedJobIds } = useMyApplications();

  const recMatchMap = useMemo(() => {
    const map: Record<number, { jobId: number; score: number; matchedSkills: string[]; missingSkills: string[] }> = {};
    for (const r of recommendedJobs) {
      map[r.job.id] = {
        jobId: r.job.id,
        score: r.matchScore,
        matchedSkills: r.matchedSkills,
        missingSkills: r.missingSkills,
      };
    }
    return map;
  }, [recommendedJobs]);

  const topRecommendedJobs = useMemo(() => {
    // Only recommend jobs in the candidate's area (or remote); other-city jobs still show their score in the main list.
    return recommendedJobs
      .filter((r) => r.matchScore >= 52 && r.locationMatched !== false)
      .slice(0, 12);
  }, [recommendedJobs]);

  const recCandidateCity = useMemo(
    () => recommendedJobs.find((r) => r.candidateCity)?.candidateCity ?? null,
    [recommendedJobs]
  );

  const filteredRecommendedJobs = useMemo(() => {
    return topRecommendedJobs.filter((rec) => {
      if (recFilter === 'strong') return rec.matchScore >= 80;
      if (recFilter === 'level') return Boolean(rec.levelMatched);
      if (recFilter === 'unapplied') return !appliedJobIds.has(rec.job.id) && !rec.alreadyApplied;
      return true;
    });
  }, [topRecommendedJobs, recFilter, appliedJobIds]);

  // 1. Fetch search list
  useEffect(() => {
    let active = true;
    setLoadingList(true);
    setListError(null);
    jobApi
      .search({
        keyword: q || undefined,
        skills: selectedSkills.length > 0 ? selectedSkills : undefined,
        skillMatchMode: selectedSkills.length > 0 ? skillMode : undefined,
        cities: selectedCities.length > 0 ? selectedCities : undefined,
        expLevels: selectedLevels.length > 0 ? selectedLevels : undefined,
        jobTypes: selectedTypes.length > 0 ? selectedTypes : undefined,
        industries: selectedIndustries.length > 0 ? selectedIndustries : undefined,
        companySizes: selectedSizes.length > 0 ? selectedSizes : undefined,
        minSalary: salary ? Number(salary) * 1_000_000 : undefined,
        maxSalary: maxSalary ? Number(maxSalary) * 1_000_000 : undefined,
        disclosedSalaryOnly: disclosedSalaryOnly || undefined,
        postedWithinDays: postedWithinDays ? Number(postedWithinDays) : undefined,
        urgentOnly: urgentOnly || undefined,
        featuredOnly: featuredOnly || undefined,
        verifiedCompanyOnly: verifiedCompanyOnly || undefined,
        sortBy: sort,
        page,
        size: PAGE_SIZE,
      })
      .then((r) => {
        if (!active) return;
        setResult(r);
      })
      .catch((e: Error) => active && setListError(e.message))
      .finally(() => active && setLoadingList(false));
    return () => {
      active = false;
    };
  }, [
    q,
    skillsParam,
    skillMode,
    city,
    citiesParam,
    level,
    levelsParam,
    type,
    typesParam,
    industriesParam,
    sizesParam,
    salary,
    maxSalary,
    disclosedSalaryOnly,
    postedWithinDays,
    urgentOnly,
    featuredOnly,
    verifiedCompanyOnly,
    sort,
    page,
    reload,
  ]);

  // 2. Default selection when list loads and no route job ID (skip overriding while browsing AI Recommendations)
  useEffect(() => {
    if (showAiRecommendations || routeJobId || !result) return;
    if (result.items.length > 0) {
      const stillInList = selectedJobId != null && result.items.some((j) => j.id === selectedJobId);
      if (!stillInList) {
        setSelectedJobId(result.items[0].id);
        setSelectedJob(result.items[0]);
      }
    } else {
      setSelectedJobId(null);
      setSelectedJob(null);
    }
  }, [routeJobId, selectedJobId, result, showAiRecommendations]);

  // 3. Fetch detail for active job ID
  useEffect(() => {
    let active = true;
    if (!activeJobId) {
      setSelectedJob(null);
      setSelectedCompany(null);
      return;
    }

    // If current selectedJob matches activeJobId and already has company, skip full reload
    if (selectedJob && selectedJob.id === activeJobId && selectedCompany && selectedCompany.id === selectedJob.companyId) {
      return;
    }

    setLoadingDetail(true);
    setDetailError(null);

    jobApi
      .get(String(activeJobId))
      .then((j) => {
        if (!active) return;
        setSelectedJob(j);
        companyApi
          .get(j.companyId)
          .then((c) => active && setSelectedCompany(c))
          .catch(() => undefined);
      })
      .catch((e: ApiError) => {
        if (!active) return;
        setDetailError({ status: e.status || 500, message: e.message || (isVi ? 'Lỗi tải chi tiết' : 'Failed to load details') });
      })
      .finally(() => active && setLoadingDetail(false));

    return () => {
      active = false;
    };
  }, [activeJobId, reload]);

  const dynamicCities = useMemo(() => facets?.cities.map((c) => c.value) ?? [], [facets]);

  // If a nonexistent job was requested directly via URL (/jobs/999999), show 404 page
  if (routeJobId && detailError && (detailError.status === 404 || detailError.status === 400)) {
    return <NotFoundPage message={isVi ? "Tin tuyển dụng không tồn tại hoặc đã bị gỡ." : "This job post does not exist or has been removed."} />;
  }

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(latestParamsRef.current);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    latestParamsRef.current = next;
    if (routeJobId) {
      // If user filters or searches while in a detail route, navigate to /jobs with query params
      navigate(`/jobs?${next.toString()}`);
    } else {
      setParams(next);
      if ('page' in changes) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleMultiParam = (
    paramKey: string,
    value: string,
    opts?: { legacyKey?: string; delimiter?: ',' | '|' }
  ) => {
    const delimiter = opts?.delimiter ?? ',';
    const legacyKey = opts?.legacyKey;
    const next = new URLSearchParams(latestParamsRef.current);
    const splitter = delimiter === '|' ? splitPipe : splitCsv;
    const existing = [
      ...splitter(next.get(paramKey)),
      ...(legacyKey && next.get(legacyKey) ? [next.get(legacyKey)!] : []),
    ];
    const deduped = Array.from(new Set(existing));
    const hasVal = deduped.some((x) => x.toLowerCase() === value.toLowerCase());
    const updated = hasVal
      ? deduped.filter((x) => x.toLowerCase() !== value.toLowerCase())
      : [...deduped, value];
    if (legacyKey) next.delete(legacyKey);
    if (updated.length > 0) next.set(paramKey, updated.join(delimiter));
    else next.delete(paramKey);
    next.delete('page');
    latestParamsRef.current = next;
    setShowAiRecommendations(false);
    if (routeJobId) {
      navigate(`/jobs?${next.toString()}`);
    } else {
      setParams(next);
    }
  };

  const activeAdvancedCount =
    selectedIndustries.length +
    selectedSizes.length +
    (selectedCities.length > 1 ? selectedCities.length : 0) +
    (selectedLevels.length > 1 ? selectedLevels.length : 0) +
    (selectedTypes.length > 1 ? selectedTypes.length : 0) +
    (maxSalary ? 1 : 0) +
    (disclosedSalaryOnly ? 1 : 0) +
    (postedWithinDays ? 1 : 0) +
    (urgentOnly ? 1 : 0) +
    (featuredOnly ? 1 : 0) +
    (verifiedCompanyOnly ? 1 : 0);

  const hasFilters = !!(
    q ||
    selectedSkills.length > 0 ||
    selectedCities.length > 0 ||
    selectedLevels.length > 0 ||
    selectedTypes.length > 0 ||
    selectedIndustries.length > 0 ||
    selectedSizes.length > 0 ||
    salary ||
    maxSalary ||
    disclosedSalaryOnly ||
    postedWithinDays ||
    urgentOnly ||
    featuredOnly ||
    verifiedCompanyOnly
  );

  const resetAllFilters = () => {
    if (routeJobId) navigate('/jobs');
    else setParams(new URLSearchParams());
  };

  const resetAdvancedOnly = () => {
    update({
      cities: '',
      levels: '',
      types: '',
      industries: '',
      sizes: '',
      maxSalary: '',
      disclosed: '',
      posted: '',
      urgent: '',
      featured: '',
      verified: '',
      filters: '',
    });
  };

  const salaryOptions = getSalaryOptions(language);
  const sorts = getSorts(language);
  const expLevels = getExpLevels(isVi ? 'vi' : 'en');
  const jobTypes = getJobTypes(isVi ? 'vi' : 'en');

  // Build removable active filter chips for clear visibility
  const activeChips: { key: string; label: string; onRemove: () => void; tone?: 'emerald' | 'amber' | 'rose' }[] = [];
  selectedCities.forEach((c) =>
    activeChips.push({
      key: `city-${c}`,
      label: `${isVi ? 'Địa điểm' : 'City'}: ${getCityLabel(c, language)}`,
      onRemove: () => {
        const rest = selectedCities.filter((x) => x !== c);
        update({ cities: rest.join(','), city: '' });
      },
    })
  );
  selectedLevels.forEach((lv) =>
    activeChips.push({
      key: `lvl-${lv}`,
      label: `${isVi ? 'Cấp bậc' : 'Level'}: ${expLevels[lv] ?? lv}`,
      onRemove: () => {
        const rest = selectedLevels.filter((x) => x !== lv);
        update({ levels: rest.join(','), level: '' });
      },
    })
  );
  selectedTypes.forEach((tp) =>
    activeChips.push({
      key: `type-${tp}`,
      label: `${isVi ? 'Hình thức' : 'Type'}: ${jobTypes[tp] ?? tp}`,
      onRemove: () => {
        const rest = selectedTypes.filter((x) => x !== tp);
        update({ types: rest.join(','), type: '' });
      },
    })
  );
  selectedIndustries.forEach((ind) =>
    activeChips.push({
      key: `ind-${ind}`,
      label: `${isVi ? 'Ngành' : 'Industry'}: ${ind}`,
      onRemove: () => {
        const rest = selectedIndustries.filter((x) => x !== ind);
        update({ industries: rest.join('|') });
      },
    })
  );
  selectedSizes.forEach((sz) =>
    activeChips.push({
      key: `size-${sz}`,
      label: `${isVi ? 'Quy mô' : 'Size'}: ${sz}`,
      onRemove: () => {
        const rest = selectedSizes.filter((x) => x !== sz);
        update({ sizes: rest.join('|') });
      },
    })
  );
  if (salary || maxSalary) {
    const salLabel =
      salary && maxSalary
        ? `${salary} – ${maxSalary} ${isVi ? 'triệu' : 'M'}`
        : salary
          ? `${isVi ? 'Từ' : 'From'} ${salary} ${isVi ? 'triệu' : 'M'}`
          : `${isVi ? 'Đến' : 'Up to'} ${maxSalary} ${isVi ? 'triệu' : 'M'}`;
    activeChips.push({
      key: 'salary-range',
      label: `${isVi ? 'Lương' : 'Salary'}: ${salLabel}`,
      onRemove: () => update({ salary: '', maxSalary: '' }),
    });
  }
  if (disclosedSalaryOnly) {
    activeChips.push({
      key: 'disclosed',
      label: isVi ? 'Công khai lương' : 'Disclosed Salary',
      onRemove: () => update({ disclosed: '' }),
    });
  }
  if (postedWithinDays) {
    activeChips.push({
      key: 'posted',
      label: isVi ? `Đăng trong ${postedWithinDays} ngày` : `Posted within ${postedWithinDays}d`,
      onRemove: () => update({ posted: '' }),
    });
  }
  if (urgentOnly) {
    activeChips.push({
      key: 'urgent',
      label: isVi ? 'Tuyển gấp' : 'Urgent',
      tone: 'rose',
      onRemove: () => update({ urgent: '' }),
    });
  }
  if (featuredOnly) {
    activeChips.push({
      key: 'featured',
      label: isVi ? 'VIP Nổi bật' : 'VIP Spotlight',
      tone: 'amber',
      onRemove: () => update({ featured: '' }),
    });
  }
  if (verifiedCompanyOnly) {
    activeChips.push({
      key: 'verified',
      label: isVi ? 'Công ty xác thực' : 'Verified Employer',
      onRemove: () => update({ verified: '' }),
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* 1. Multi-Option Search & Filter Console */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-2.5">
          {/* Row 1: Upgraded SearchBar with Suggestions + All Live Cities */}
          <SearchBar
            compact
            keyword={q}
            city={selectedCities.length === 1 ? selectedCities[0] : ''}
            cities={dynamicCities}
            onSearch={(k, c) => update({ q: k, city: c, cities: '' })}
          />

          {/* Row 2: Multi-Skill Input + Compact Quick Selects + Advanced Filter Trigger */}
          <div className="flex flex-col xl:flex-row xl:items-start gap-2">
            {/* Compact Multi-Skill Filter (collapsed on <lg unless skills active so mobile cards stay above the fold) */}
            <div className={`${selectedSkills.length > 0 ? 'block' : 'hidden lg:block'} flex-1 min-w-0`}>
              <MultiSkillSelector
                selectedSkills={selectedSkills}
                matchMode={skillMode}
                onChangeSkills={(nextSkills) => {
                  setShowAiRecommendations(false);
                  update({
                    skills: nextSkills.join(','),
                    skillMode: nextSkills.length > 0 ? skillMode : '',
                  });
                }}
                onChangeMatchMode={(nextMode) => {
                  setShowAiRecommendations(false);
                  update({ skillMode: nextMode });
                }}
                tone="emerald"
                compact
                testIdPrefix="jobs-skill-filter"
              />
            </div>

            {/* Quick Selects (desktop >= lg) + Always-visible Sort & Advanced Filter Trigger */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0 text-xs">
              <select
                aria-label={isVi ? 'Cấp bậc' : 'Level'}
                value={selectedLevels.length === 1 ? selectedLevels[0] : ''}
                onChange={(e) => update({ level: e.target.value, levels: '' })}
                className={`hidden lg:block ${selectCls}`}
              >
                <option value="">
                  {selectedLevels.length > 1
                    ? isVi
                      ? `Cấp bậc (${selectedLevels.length})`
                      : `Levels (${selectedLevels.length})`
                    : isVi
                      ? 'Cấp bậc'
                      : 'Level'}
                </option>
                {Object.entries(expLevels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>

              <select
                aria-label={isVi ? 'Hình thức' : 'Work Type'}
                value={selectedTypes.length === 1 ? selectedTypes[0] : ''}
                onChange={(e) => update({ type: e.target.value, types: '' })}
                className={`hidden lg:block ${selectCls}`}
              >
                <option value="">
                  {selectedTypes.length > 1
                    ? isVi
                      ? `Hình thức (${selectedTypes.length})`
                      : `Types (${selectedTypes.length})`
                    : isVi
                      ? 'Hình thức'
                      : 'Work Type'}
                </option>
                {Object.entries(jobTypes).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>

              <select
                aria-label={isVi ? 'Mức lương' : 'Salary'}
                value={salaryOptions.some((o) => o.value === salary) && !maxSalary ? salary : ''}
                onChange={(e) => update({ salary: e.target.value, maxSalary: '' })}
                className={`hidden lg:block ${selectCls}`}
              >
                {salaryOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              <select
                aria-label={isVi ? 'Sắp xếp' : 'Sort by'}
                data-testid="jobs-sort-select"
                value={sort}
                onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}
                className={selectCls}
              >
                {sorts.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                data-testid="btn-toggle-advanced-filters"
                aria-expanded={advancedOpen}
                onClick={() => {
                  const next = !advancedOpen;
                  setAdvancedOpen(next);
                  if (!next && params.get('filters') === 'open') {
                    update({ filters: '' });
                  }
                }}
                className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  advancedOpen || activeAdvancedCount > 0
                    ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] border-emerald-600 dark:border-[#F2EFE9]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" />
                <span>{isVi ? 'Bộ lọc nâng cao' : 'More filters'}</span>
                {activeAdvancedCount > 0 && (
                  <span
                    data-testid="advanced-filter-count-badge"
                    className="min-w-4 h-4 px-1 rounded-md bg-white/95 dark:bg-[#151513] text-emerald-700 dark:text-[#F2EFE9] font-mono tabular-nums text-[11px] font-semibold inline-flex items-center justify-center"
                  >
                    {activeAdvancedCount}
                  </span>
                )}
              </button>

              {hasFilters && (
                <button
                  type="button"
                  data-testid="btn-reset-all-filters"
                  onClick={resetAllFilters}
                  className="h-9 px-2.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  {isVi ? 'Đặt lại' : 'Reset'}
                </button>
              )}
            </div>
          </div>

          {/* Expandable Advanced Filter Drawer */}
          <JobAdvancedFilterDrawer
            open={advancedOpen}
            onClose={() => {
              setAdvancedOpen(false);
              if (params.get('filters') === 'open') update({ filters: '' });
            }}
            facets={facets}
            state={{
              cities: selectedCities,
              expLevels: selectedLevels,
              jobTypes: selectedTypes,
              industries: selectedIndustries,
              companySizes: selectedSizes,
              minSalaryM: salary,
              maxSalaryM: maxSalary,
              disclosedSalaryOnly,
              postedWithinDays,
              urgentOnly,
              featuredOnly,
              verifiedCompanyOnly,
            }}
            onUpdate={(changes) => {
              setShowAiRecommendations(false);
              update(changes);
            }}
            onToggleMulti={toggleMultiParam}
            onResetAdvanced={resetAdvancedOnly}
            activeAdvancedCount={activeAdvancedCount}
            totalMatching={result?.totalElements}
          />

          {/* Active Filter Chips Strip */}
          {activeChips.length > 0 && (
            <div
              data-testid="active-filter-chips"
              className="flex flex-wrap items-center gap-1.5 pt-1 text-xs"
            >
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-0.5">
                {isVi ? 'Đang lọc:' : 'Active:'}
              </span>
              {activeChips.map((chip) => (
                <span
                  key={chip.key}
                  data-testid={`active-chip-${chip.key}`}
                  className={`inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-md text-xs font-medium border ${
                    chip.tone === 'rose'
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                      : chip.tone === 'amber'
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300/80 dark:border-amber-700/60'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {chip.tone === 'rose' && <Flame className="w-3 h-3 shrink-0 stroke-[1.5]" />}
                  {chip.tone === 'amber' && <Crown className="w-3 h-3 shrink-0 stroke-[1.5]" />}
                  {chip.key === 'verified' && <BadgeCheck className="w-3 h-3 shrink-0 stroke-[1.5]" />}
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    aria-label={isVi ? `Xóa bộ lọc ${chip.label}` : `Remove ${chip.label}`}
                    onClick={chip.onRemove}
                    className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {activeChips.length >= 2 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline ml-1 cursor-pointer"
                >
                  {isVi ? 'Xóa tất cả' : 'Clear all'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. Master-Detail Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5 mb-12">

        {/* Master-Detail Content Grid */}
        <div className="mt-2">
          {listError ? (
            <ErrorBox message={listError} onRetry={() => setReload((r) => r + 1)} />
          ) : loadingList && !result ? (
            <div className="py-20 flex justify-center">
              <Spinner />
            </div>
          ) : result && result.items.length === 0 ? (
            <EmptyState
              title={isVi ? 'Không tìm thấy việc làm phù hợp' : 'No matching jobs found'}
              description={isVi ? 'Thử bỏ bớt bộ lọc hoặc dùng từ khóa khác để khám phá cơ hội mới.' : 'Try adjusting your filters or search keywords to discover new opportunities.'}
              action={
                <button
                  type="button"
                  onClick={() => {
                    if (routeJobId) navigate('/jobs');
                    else setParams(new URLSearchParams());
                  }}
                  className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {isVi ? 'Xem tất cả việc làm' : 'View all jobs'}
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT COLUMN: Master Job List (5 cols ~42%) */}
              <div className={`lg:col-span-5 space-y-3 ${routeJobId ? 'hidden lg:block' : 'block'}`}>
                {/* Result count & active query */}
                <div className="flex items-center justify-between lg:pr-1.5">
                  <h1 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2 tabular-nums" data-testid="result-count">
                    <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-slate-100">
                      {result
                        ? (isVi
                            ? `${result.totalElements} việc làm${q ? ` cho "${q}"` : ''}${selectedCities.length > 0 ? ` tại ${selectedCities.map((c) => getCityLabel(c, language)).join(', ')}` : ''}`
                            : `${result.totalElements} jobs${q ? ` for "${q}"` : ''}${selectedCities.length > 0 ? ` in ${selectedCities.map((c) => getCityLabel(c, language)).join(', ')}` : ''}`)
                        : (isVi ? 'Đang tìm việc làm…' : 'Searching for jobs...')}
                    </span>
                  </h1>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {isVi ? `Trang ${page + 1}/${result?.totalPages || 1}` : `Page ${page + 1} / ${result?.totalPages || 1}`}
                  </span>
                </div>

                {/* AI Recommendation Console for Candidate */}
                {isAuthenticated && !isRecruiter && (
                  <div className="bg-white dark:bg-[#1C1B19] border border-emerald-200/90 dark:border-emerald-800/60 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          <Compass className="w-4 h-4 stroke-[1.5]" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h2 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {isVi ? 'Gợi ý phù hợp với CV' : 'Matched to your CV'}
                            </h2>
                            <span className="hidden sm:inline-flex shrink-0 whitespace-nowrap text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              Hybrid AI
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                            {loadingAiRecs
                              ? isVi
                                ? 'Đang phân tích CV và hồ sơ của bạn...'
                                : 'Analyzing your CV and profile...'
                              : isVi
                                ? `${topRecommendedJobs.length} công việc khớp với CV & kỹ năng${recCandidateCity ? ` · ${getCityLabel(recCandidateCity, language)}` : ''}`
                                : `${topRecommendedJobs.length} jobs matched with your CV & skills${recCandidateCity ? ` · ${getCityLabel(recCandidateCity, language)}` : ''}`}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextVal = !showAiRecommendations;
                          setShowAiRecommendations(nextVal);
                          const firstRec = topRecommendedJobs[0] ?? recommendedJobs[0];
                          if (nextVal && firstRec && !routeJobId) {
                            setSelectedJobId(firstRec.job.id);
                            setSelectedJob(firstRec.job);
                          }
                        }}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums ${
                          showAiRecommendations
                            ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] hover:bg-emerald-700 dark:hover:bg-white'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                        }`}
                        data-testid="toggle-ai-recommendations"
                      >
                        {showAiRecommendations
                          ? isVi
                            ? 'Xem tất cả việc'
                            : 'Show all jobs'
                          : isVi
                            ? `Xem gợi ý (${topRecommendedJobs.length})`
                            : `Matches (${topRecommendedJobs.length})`}
                      </button>
                    </div>

                    {/* CV Selector & Sub-filter Pills when AI Recommendations are active */}
                    {showAiRecommendations && (
                      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                        {candidateCvs.length > 0 && (
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400 shrink-0">
                              <FileText className="w-3.5 h-3.5 text-slate-400 stroke-[1.5]" />
                              {isVi ? 'Theo CV:' : 'CV:'}
                            </span>
                            <select
                              aria-label={isVi ? 'Chọn CV gợi ý' : 'Select CV for recommendations'}
                              value={selectedRecCvId ?? ''}
                              onChange={(e) => setSelectedRecCvId(e.target.value ? Number(e.target.value) : null)}
                              className="flex-1 min-w-0 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151513] px-2.5 pr-7 text-xs font-medium text-slate-800 dark:text-slate-200 truncate focus:outline-none focus:ring-1 focus:ring-emerald-600 cursor-pointer"
                            >
                              {candidateCvs.map((cv) => (
                                <option key={cv.id} value={cv.id}>
                                  {cv.title || cv.fileName} {cv.isDefault ? (isVi ? '(Mặc định)' : '(Default)') : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-1.5">
                          {[
                            {
                              key: 'all' as const,
                              label: isVi ? `Tất cả (${topRecommendedJobs.length})` : `All (${topRecommendedJobs.length})`,
                            },
                            {
                              key: 'strong' as const,
                              label: isVi
                                ? `Rất hợp ≥80% (${topRecommendedJobs.filter((r) => r.matchScore >= 80).length})`
                                : `Strong ≥80% (${topRecommendedJobs.filter((r) => r.matchScore >= 80).length})`,
                            },
                            {
                              key: 'level' as const,
                              label: isVi
                                ? `Đúng cấp bậc (${topRecommendedJobs.filter((r) => r.levelMatched).length})`
                                : `Right level (${topRecommendedJobs.filter((r) => r.levelMatched).length})`,
                            },
                            {
                              key: 'unapplied' as const,
                              label: isVi ? 'Chưa ứng tuyển' : 'Not applied',
                            },
                          ].map((pill) => (
                            <button
                              key={pill.key}
                              type="button"
                              onClick={() => setRecFilter(pill.key)}
                              className={`px-2 py-1 rounded-md text-[11.5px] font-medium tabular-nums whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                                recFilter === pill.key
                                  ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
                                  : 'bg-[#FAF9F5] dark:bg-[#161513] text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              {pill.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Scrollable Master Job List */}
                <div className="lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto pr-1.5 space-y-3 custom-scrollbar">
                  {showAiRecommendations ? (
                    loadingAiRecs ? (
                      <div className="p-10 flex justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                        <Spinner />
                      </div>
                    ) : filteredRecommendedJobs.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                        <p>
                          {isVi
                            ? 'Không có việc làm nào khớp với bộ lọc gợi ý này.'
                            : 'No recommended jobs match this sub-filter.'}
                        </p>
                        {recFilter !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setRecFilter('all')}
                            className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            {isVi ? 'Xem tất cả gợi ý phù hợp' : 'Show all recommended jobs'}
                          </button>
                        )}
                      </div>
                    ) : (
                      filteredRecommendedJobs.map((rec) => {
                        const j = rec.job;
                        const isSelected = activeJobId === j.id;
                        const ratingVi =
                          rec.matchScore >= 82
                            ? isVi
                              ? 'Rất phù hợp'
                              : 'Strong match'
                            : rec.matchScore >= 65
                              ? isVi
                                ? 'Phù hợp tốt'
                                : 'Good match'
                              : isVi
                                ? 'Tiềm năng'
                                : 'Potential fit';
                        return (
                          <div key={j.id} className="relative">
                            <div className="relative z-10">
                              <JobCard
                                job={j}
                                match={{
                                  jobId: j.id,
                                  score: rec.matchScore,
                                  matchedSkills: rec.matchedSkills,
                                  missingSkills: rec.missingSkills,
                                }}
                                applied={appliedJobIds.has(j.id) || Boolean(rec.alreadyApplied)}
                                selected={isSelected}
                                compact
                                preserveSearch
                                onClick={() => handleSelectJob(j)}
                              />
                            </div>
                            {/* Attached Explainable AI Breakdown Tray */}
                            <div
                              className={`-mt-2.5 pt-4 pb-2.5 px-3.5 rounded-b-xl border-x border-b text-xs space-y-2 ${
                                isSelected
                                  ? 'bg-[#F3FAF6]/80 dark:bg-emerald-950/20 border-emerald-500/60 dark:border-emerald-700/60'
                                  : 'bg-[#FAF9F5]/95 dark:bg-[#171614] border-slate-200/85 dark:border-slate-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-medium text-slate-700 dark:text-slate-200 flex items-start gap-1.5 min-w-0 leading-snug">
                                  <Target className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                                  <span className="line-clamp-2">{rec.recommendationReason}</span>
                                </span>
                                <span
                                  className={`shrink-0 inline-flex items-center gap-1 font-medium px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap ${
                                    rec.matchScore >= 82
                                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                                      : rec.matchScore >= 65
                                        ? 'bg-white dark:bg-[#1C1B19] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                                        : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60'
                                  }`}
                                >
                                  <span className="font-mono tabular-nums font-semibold">{rec.matchScore}%</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{ratingVi}</span>
                                </span>
                              </div>

                              {/* Matched Skills & Tags */}
                              <div className="flex flex-wrap items-center gap-1">
                                {rec.matchedSkills.slice(0, 4).map((sk) => (
                                  <span
                                    key={sk}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                                  >
                                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                                    {sk}
                                  </span>
                                ))}
                                {rec.levelMatched && (
                                  <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                                    {isVi
                                      ? `Đúng cấp bậc ${j.expLevel ? (expLevels[j.expLevel] ?? j.expLevel) : ''}`
                                      : `Fits ${j.expLevel ? (expLevels[j.expLevel] ?? j.expLevel) : ''}`}
                                  </span>
                                )}
                                {(rec.locationStatus === 'SAME_CITY' || rec.locationStatus === 'REMOTE') && (
                                  <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                                    {rec.locationStatus === 'REMOTE'
                                      ? 'Remote'
                                      : isVi
                                        ? `Gần bạn · ${getCityLabel(j.locationCity, language)}`
                                        : `Near you · ${getCityLabel(j.locationCity, language)}`}
                                  </span>
                                )}
                              </div>

                              {rec.improvementTip && rec.missingSkills.length > 0 && (
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 truncate">
                                  <Lightbulb className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                                  <span className="truncate">{rec.improvementTip}</span>
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )
                  ) : (
                    result?.items.map((j) => {
                      const isSelected = activeJobId === j.id;
                      return (
                        <JobCard
                          key={j.id}
                          job={j}
                          match={recMatchMap[j.id] ?? scores[j.id]}
                          applied={appliedJobIds.has(j.id)}
                          selected={isSelected}
                          compact
                          preserveSearch
                          highlightedSkills={selectedSkills}
                          onClick={() => handleSelectJob(j)}
                        />
                      );
                    })
                  )}
                </div>

                {/* Pagination Controls */}
                {!showAiRecommendations && result && result.totalPages > 1 && (
                  <div className="pt-2">
                    <Pagination
                      page={result.page}
                      totalPages={result.totalPages}
                      onChange={(p) => update({ page: String(p + 1) })}
                    />
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: Sticky Detail Panel (7 cols ~58%) */}
              <div
                className={`lg:col-span-7 lg:sticky lg:top-20 lg:max-h-[calc(100vh-140px)] flex flex-col ${
                  routeJobId ? 'block' : 'hidden lg:flex'
                }`}
              >
                {/* Mobile Back Button: Only shown on small screens when viewing detail */}
                {routeJobId && (
                  <div className="lg:hidden mb-4">
                    <Link
                      to={`/jobs${location.search}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
                      {isVi ? 'Quay lại danh sách việc làm' : 'Back to job list'}
                    </Link>
                  </div>
                )}

                {/* Detail Panel */}
                {selectedJob ? (
                  <JobDetailPanel
                    job={selectedJob}
                    company={selectedCompany}
                    match={recMatchMap[selectedJob.id] ?? scores[selectedJob.id]}
                    recommendedJobs={topRecommendedJobs}
                    selectedCvId={selectedRecCvId}
                    onSelectJob={handleSelectJob}
                    onApplied={() => setReload((r) => r + 1)}
                  />
                ) : loadingDetail ? (
                  <div className="p-20 flex justify-center items-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 min-h-[400px]">
                    <Spinner />
                  </div>
                ) : (
                  <div className="p-16 text-center text-sm text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    {isVi ? 'Chọn một việc làm bên danh sách để xem chi tiết' : 'Select a job from the list to view details'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

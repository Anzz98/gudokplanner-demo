import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CategoryDoughnutChart from './components/CategoryDoughnutChart';
import CustomSubscriptionModal from './components/CustomSubscriptionModal';
import SubscriptionCard from './components/SubscriptionCard';
import {
  cloneDefaultSubscriptions,
  generateDietTips,
  getActualPriceNative,
  getBasePriceKRW,
  getBasePriceNative,
  getItemPriceKRW,
  getItemPriceUSD,
  getTierLabel,
  hasPersonalAdjustment,
  loadInitialFxState,
  loadInitialSubscriptions,
} from './data/subscriptions';
import {
  BillingCurrency,
  CategoryId,
  CurrencyDisplay,
  FilterCategory,
  FxMode,
  FxState,
  SubscriptionItem,
} from './types/subscription';

const CATEGORY_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: '전체보기' },
  { id: 'ott', label: 'OTT/영상' },
  { id: 'music', label: '음악' },
  { id: 'life', label: '쇼핑/멤버십' },
  { id: 'ai', label: 'AI/생산성' },
];

const FX_PRESETS = [1300, 1350, 1400, 1450];

const TONE_STYLES = {
  error: {
    wrap: 'bg-error-soft/45 border-error/20',
    title: 'text-error-deep',
    icon: 'fa-circle-exclamation',
  },
  warning: {
    wrap: 'bg-warning-soft/65 border-warning/30',
    title: 'text-warning-deep',
    icon: 'fa-triangle-exclamation',
  },
  link: {
    wrap: 'bg-link-soft/55 border-link/25',
    title: 'text-link-deep',
    icon: 'fa-circle-info',
  },
  violet: {
    wrap: 'bg-violet-soft/45 border-violet/25',
    title: 'text-violet-deep',
    icon: 'fa-wand-magic-sparkles',
  },
} as const;

export default function App() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(() =>
    loadInitialSubscriptions()
  );
  const [fxState, setFxState] = useState<FxState>(() => loadInitialFxState());
  const [currentCurrency, setCurrentCurrency] = useState<CurrencyDisplay>('KRW');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [expandedDrawerId, setExpandedDrawerId] = useState<string | null>(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const [isFetchingFx, setIsFetchingFx] = useState(false);
  const [fxDraftInput, setFxDraftInput] = useState<string>(() =>
    String(loadInitialFxState().exchangeRate)
  );
  const [isFxInputFocused, setIsFxInputFocused] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const fxInputRef = useRef<HTMLInputElement | null>(null);
  const fxModeRef = useRef<FxMode>(fxState.mode);

  useEffect(() => {
    fxModeRef.current = fxState.mode;
  }, [fxState.mode]);

  useEffect(() => {
    if (!isFxInputFocused) {
      setFxDraftInput(String(fxState.exchangeRate));
    }
  }, [fxState.exchangeRate, isFxInputFocused]);

  useEffect(() => {
    localStorage.setItem('gudokplanner_items', JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem('gudokplanner_fx_config', JSON.stringify(fxState));
  }, [fxState]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const fetchRealtimeExchangeRate = useCallback(
    async (isManualTrigger = false) => {
      setIsFetchingFx(true);
      let fetchedRate: number | null = null;
      let sourceName = '';

      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 5000);
        const res = await fetch('https://open.er-api.com/v6/latest/USD', {
          signal: controller.signal,
        });
        window.clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (
            data &&
            data.result === 'success' &&
            data.rates &&
            typeof data.rates.KRW === 'number'
          ) {
            fetchedRate = Math.round(data.rates.KRW * 100) / 100;
            sourceName = 'Open ER API';
          }
        }
      } catch {
        // Fallback to Frankfurter below
      }

      if (!fetchedRate) {
        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 5000);
          const res = await fetch(
            'https://api.frankfurter.dev/v1/latest?base=USD&symbols=KRW',
            { signal: controller.signal }
          );
          window.clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            if (data && data.rates && typeof data.rates.KRW === 'number') {
              fetchedRate = Math.round(data.rates.KRW * 100) / 100;
              sourceName = 'Frankfurter ECB';
            }
          }
        } catch {
          // Keep existing fallback rate
        }
      }

      setIsFetchingFx(false);

      if (fetchedRate) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
        });

        setFxState((prev) => {
          const shouldSwitchToAuto = isManualTrigger && prev.mode === 'manual';
          const nextMode: FxMode = shouldSwitchToAuto ? 'auto' : prev.mode;
          return {
            ...prev,
            mode: nextMode,
            liveRate: fetchedRate!,
            source: sourceName,
            lastUpdated: timeStr,
            exchangeRate:
              nextMode === 'auto' ? fetchedRate! : prev.exchangeRate,
          };
        });

        if (isManualTrigger) {
          showToast(`실시간 환율 반영 완료: $1 = ₩${fetchedRate.toLocaleString()}`);
        }
      } else if (isManualTrigger) {
        showToast('실시간 환율 조회에 실패해 기준 환율을 유지합니다.');
      }
    },
    [showToast]
  );

  useEffect(() => {
    void fetchRealtimeExchangeRate(false);
  }, [fetchRealtimeExchangeRate]);

  const handleSetFxMode = (mode: FxMode) => {
    if (mode === 'auto') {
      setFxState((prev) => ({
        ...prev,
        mode: 'auto',
        exchangeRate: prev.liveRate,
      }));
      showToast(
        `실시간 환율(₩${fxState.liveRate.toLocaleString()})을 적용했습니다.`
      );
      void fetchRealtimeExchangeRate(false);
    } else {
      const parsedInput = parseFloat(fxDraftInput);
      const nextManual =
        !Number.isNaN(parsedInput) && parsedInput > 0
          ? parsedInput
          : fxState.exchangeRate;
      setFxState((prev) => ({
        ...prev,
        mode: 'manual',
        manualRate: nextManual,
        exchangeRate: nextManual,
      }));
      window.setTimeout(() => {
        fxInputRef.current?.focus();
      }, 0);
    }
  };

  const handleManualRateInput = (val: string) => {
    setFxDraftInput(val);
    const parsed = parseFloat(val);
    if (Number.isNaN(parsed) || parsed <= 0) return;

    setFxState((prev) => ({
      ...prev,
      mode: 'manual',
      manualRate: parsed,
      exchangeRate: parsed,
    }));
  };

  const applyManualRatePreset = (rate: number) => {
    setFxDraftInput(String(rate));
    setFxState((prev) => ({
      ...prev,
      mode: 'manual',
      manualRate: rate,
      exchangeRate: rate,
    }));
    showToast(`수동 환율 $1 = ₩${rate.toLocaleString()} 적용됨`);
  };

  const toggleSubscription = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const toggleCardDrawer = (id: string) => {
    setExpandedDrawerId((prev) => (prev === id ? null : id));
  };

  const selectTier = (itemId: string, tierId: string) => {
    setSubscriptions((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              selectedTierId: tierId,
              selected: true,
              customSharePrice: null,
            }
          : item
      )
    );
  };

  const setSplitCount = (itemId: string, count: number) => {
    setSubscriptions((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              splitCount: count > 1 ? count : null,
              customSharePrice: null,
              selected: true,
            }
          : item
      )
    );
  };

  const resetPersonalShare = (itemId: string) => {
    setSubscriptions((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              splitCount: null,
              customSharePrice: null,
            }
          : item
      )
    );
  };

  const handlePersonalShareInput = (itemId: string, rawValue: string) => {
    if (rawValue === '' || rawValue === null) {
      setSubscriptions((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, customSharePrice: null, splitCount: null }
            : item
        )
      );
      return;
    }

    const parsed = parseFloat(rawValue);
    if (Number.isNaN(parsed) || parsed < 0) return;

    setSubscriptions((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              customSharePrice: parsed,
              splitCount: null,
              selected: true,
            }
          : item
      )
    );
  };

  const handleFilterCategory = (cat: FilterCategory) => {
    setActiveCategory(cat);
    setExpandedDrawerId(null);
  };

  const handleAddCustomSubscription = (payload: {
    name: string;
    category: CategoryId;
    billingCurrency: BillingCurrency;
    price: number;
  }) => {
    const newItem: SubscriptionItem = {
      id: `custom_${Date.now()}`,
      name: payload.name,
      category: payload.category,
      icon: 'fa-cube',
      billingCurrency: payload.billingCurrency,
      priceKRW: payload.billingCurrency === 'KRW' ? payload.price : 0,
      priceUSD: payload.billingCurrency === 'USD' ? payload.price : 0,
      tier: '직접 입력',
      selected: true,
      isCustom: true,
    };
    setSubscriptions((prev) => [newItem, ...prev]);
  };

  const resetSelections = () => {
    setSubscriptions(cloneDefaultSubscriptions());
    setExpandedDrawerId(null);
    showToast('기본 구독 서비스 목록으로 초기화되었습니다.');
  };

  const filteredSubscriptions = useMemo(
    () =>
      subscriptions.filter(
        (item) => activeCategory === 'all' || item.category === activeCategory
      ),
    [subscriptions, activeCategory]
  );

  const selectedItems = useMemo(
    () => subscriptions.filter((s) => s.selected),
    [subscriptions]
  );

  const metrics = useMemo(() => {
    const rate = fxState.exchangeRate;
    const totalKRW = selectedItems.reduce(
      (acc, item) => acc + getItemPriceKRW(item, rate),
      0
    );
    const totalBaseKRW = selectedItems.reduce(
      (acc, item) => acc + getBasePriceKRW(item, rate),
      0
    );
    const dutchSavingsKRW = Math.max(0, totalBaseKRW - totalKRW);
    const totalAnnualKRW = totalKRW * 12;

    const usdItems = selectedItems.filter((s) => s.billingCurrency === 'USD');
    const totalExposureUSD = usdItems.reduce(
      (acc, item) => acc + getItemPriceUSD(item, rate),
      0
    );
    const totalExposureKRW = usdItems.reduce(
      (acc, item) => acc + getItemPriceKRW(item, rate),
      0
    );

    let ottSum = 0;
    let musicSum = 0;
    let lifeSum = 0;
    let aiSum = 0;
    selectedItems.forEach((item) => {
      const p = getItemPriceKRW(item, rate);
      if (item.category === 'ott') ottSum += p;
      else if (item.category === 'music') musicSum += p;
      else if (item.category === 'life') lifeSum += p;
      else if (item.category === 'ai') aiSum += p;
    });

    const tips = generateDietTips(
      selectedItems,
      totalKRW,
      totalExposureUSD,
      rate
    );

    return {
      totalKRW,
      dutchSavingsKRW,
      totalAnnualKRW,
      totalExposureUSD,
      totalExposureKRW,
      chartData: [ottSum, musicSum, lifeSum, aiSum] as [
        number,
        number,
        number,
        number,
      ],
      tips,
    };
  }, [selectedItems, fxState.exchangeRate]);

  const fallbackCopyText = (text: string) => {
    const dummy = document.createElement('textarea');
    document.body.appendChild(dummy);
    dummy.value = text;
    dummy.select();
    document.execCommand('copy');
    document.body.removeChild(dummy);
    showToast('요약 결과가 클립보드에 복사되었습니다!');
  };

  const shareSummary = () => {
    const rate = fxState.exchangeRate;
    const rateModeLabel = fxState.mode === 'auto' ? '실시간' : '수동';

    const itemLabels = selectedItems
      .map((s) => {
        const tierName = getTierLabel(s);
        const baseLabel = Array.isArray(s.tiers)
          ? `${s.name} ${tierName}`
          : s.name;
        if (
          hasPersonalAdjustment(s) &&
          getActualPriceNative(s) !== getBasePriceNative(s)
        ) {
          return `${baseLabel}(실부담 ₩${getItemPriceKRW(
            s,
            rate
          ).toLocaleString()})`;
        }
        if (s.billingCurrency === 'USD') {
          return `${baseLabel}($${getItemPriceUSD(s, rate)})`;
        }
        return baseLabel;
      })
      .join(', ');

    const summaryText = `[구독플래너 구독 정리 결과]\n• 적용 환율 (${rateModeLabel}): $1 = ₩${rate.toLocaleString()}\n• 선택한 구독 (${selectedItems.length}개): ${itemLabels}\n• 월 실부담 구독료: ₩${metrics.totalKRW.toLocaleString()}${
      metrics.dutchSavingsKRW > 0
        ? ` (정가 대비 -₩${metrics.dutchSavingsKRW.toLocaleString()})`
        : ''
    }\n• 1년 예상 실지출: ₩${metrics.totalAnnualKRW.toLocaleString()}\n스마트한 구독 정리: https://gudokplanner.demo`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(summaryText)
        .then(() => {
          showToast('요약 결과가 클립보드에 복사되었습니다!');
        })
        .catch(() => fallbackCopyText(summaryText));
    } else {
      fallbackCopyText(summaryText);
    }
  };

  const monthlyCostDisplay =
    currentCurrency === 'KRW'
      ? `₩${metrics.totalKRW.toLocaleString()}`
      : `$${(metrics.totalKRW / fxState.exchangeRate).toFixed(2)}`;

  const annualCostDisplay =
    currentCurrency === 'KRW'
      ? `₩${metrics.totalAnnualKRW.toLocaleString()}`
      : `$${((metrics.totalKRW / fxState.exchangeRate) * 12).toFixed(2)}`;

  const savingsDisplay =
    currentCurrency === 'KRW'
      ? `-₩${metrics.dutchSavingsKRW.toLocaleString()} / 월`
      : `-$${(metrics.dutchSavingsKRW / fxState.exchangeRate).toFixed(2)} / 월`;

  const fxStatusText =
    fxState.mode === 'auto'
      ? isFetchingFx
        ? '실시간 환율 조회 중...'
        : fxState.lastUpdated
          ? `실시간 반영 (${fxState.source} · ${fxState.lastUpdated})`
          : '실시간 기준 환율 적용 중'
      : '수동 입력 환율 적용 중';

  return (
    <>
      {/* Sticky Navigation Bar (nav-bar: 64px, pure canvas, 1px hairline) */}
      <header className="sticky top-0 z-40 h-16 bg-canvas/90 backdrop-blur-md border-b border-hairline px-4 md:px-6 flex items-center">
        <div className="max-w-[1400px] w-full mx-auto flex justify-between items-center gap-4">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-ink text-canvas flex items-center justify-center shrink-0">
              <i className="fa-solid fa-receipt text-xs" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-semibold text-[18px] tracking-[-0.6px] text-ink">
                구독플래너
              </span>
              <span className="hidden sm:inline-flex items-center px-2 h-5 rounded-full bg-canvas-soft border border-hairline text-[12px] text-body type-caption-mono">
                All-in-One
              </span>
            </div>
          </div>

          {/* Nav Controls: Read-Only FX Display + Display Currency Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Header Read-Only FX Status Badge (Non-editable) */}
            <div
              className="hidden md:flex items-center h-8 px-2.5 rounded-sm bg-canvas-soft border border-hairline text-[12px] text-body gap-1.5 select-none pointer-events-none"
              aria-label="현재 적용 환율 (읽기 전용)"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  fxState.mode === 'auto' ? 'bg-cyan-deep' : 'bg-warning'
                }`}
              />
              <span className="type-caption-mono text-mute">USD/KRW</span>
              <span className="type-caption-mono font-medium text-ink tabular-nums">
                {fxState.exchangeRate.toLocaleString()}
              </span>
              <span className="type-caption-mono text-mute">원</span>
              <span
                className={
                  fxState.mode === 'auto'
                    ? 'type-caption-mono text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-soft/50 border border-cyan-deep/30 text-ink'
                    : 'type-caption-mono text-[10px] px-1.5 py-0.5 rounded-full bg-warning-soft/70 border border-warning/30 text-warning-deep'
                }
              >
                {fxState.mode === 'auto' ? 'LIVE' : 'MANUAL'}
              </span>
            </div>

            {/* Display Currency Switcher */}
            <div className="flex items-center p-0.5 rounded-sm bg-canvas-soft border border-hairline gap-0.5">
              <button
                type="button"
                onClick={() => setCurrentCurrency('KRW')}
                className={`h-7 px-2.5 rounded-[4px] text-[13px] font-medium tracking-[-0.28px] transition-colors ${
                  currentCurrency === 'KRW'
                    ? 'bg-ink text-canvas'
                    : 'text-body hover:text-ink'
                }`}
              >
                KRW (₩)
              </button>
              <button
                type="button"
                onClick={() => setCurrentCurrency('USD')}
                className={`h-7 px-2.5 rounded-[4px] text-[13px] font-medium tracking-[-0.28px] transition-colors ${
                  currentCurrency === 'USD'
                    ? 'bg-ink text-canvas'
                    : 'text-body hover:text-ink'
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Atmospheric Hero Band */}
      <section className="hero-mesh-backdrop border-b border-hairline py-12 md:py-14 px-4 md:px-6">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-canvas/80 border border-hairline text-body type-caption-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-link" />
              <span>SUBSCRIPTION TELEMETRY // MULTI-TIER &amp; SPLIT</span>
            </div>
            <h1 className="text-[32px] leading-[38px] tracking-[-1.28px] md:text-[44px] md:leading-[48px] md:tracking-[-2px] font-semibold text-ink">
              모든 구독을 한눈에, 스마트한 구독 다이어트.
            </h1>
            <p className="text-[16px] md:text-[18px] leading-[26px] md:leading-[28px] font-normal text-body">
              원화·달러 결제를 정확히 구분하고, 단체 요금제를 나눠 내고 있다면 본인이 실제로 내는 금액만 입력해 실지출을 계산하세요.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="h-10 px-5 rounded-pill bg-ink hover:bg-[#333333] text-canvas text-[14px] font-medium transition-colors flex items-center gap-2"
            >
              <i className="fa-solid fa-plus text-xs" />
              <span>구독 직접 추가</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area (1400px max container, 24px gap) */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Subscriptions Catalog (7 Cols) */}
        <section className="lg:col-span-7 space-y-5">
          {/* Section Eyebrow & Category Filter Row */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="type-caption-mono text-mute uppercase">
                01 / ACTIVE SUBSCRIPTIONS
              </span>
              <span className="type-caption-mono text-mute">
                EXPAND MENU FOR TIER &amp; SHARE
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas p-2 rounded-lg shadow-level-1">
              <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar w-full sm:w-auto pb-1 sm:pb-0">
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleFilterCategory(tab.id)}
                      className={
                        isActive
                          ? 'cat-btn active h-8 px-4 rounded-pill-sm text-[14px] tracking-[-0.28px] font-medium whitespace-nowrap transition-all bg-ink text-canvas'
                          : 'cat-btn h-8 px-4 rounded-pill-sm text-[14px] tracking-[-0.28px] font-normal whitespace-nowrap transition-all bg-canvas text-body hover:text-ink hover:bg-canvas-soft-2'
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subscription Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            {filteredSubscriptions.map((item) => (
              <SubscriptionCard
                key={item.id}
                item={item}
                currentCurrency={currentCurrency}
                exchangeRate={fxState.exchangeRate}
                isExpanded={expandedDrawerId === item.id}
                onToggleSelect={toggleSubscription}
                onToggleDrawer={toggleCardDrawer}
                onSelectTier={selectTier}
                onSetSplitCount={setSplitCount}
                onResetPersonalShare={resetPersonalShare}
                onChangePersonalShare={handlePersonalShareInput}
              />
            ))}
          </div>
        </section>

        {/* RIGHT COLUMN: Telemetry Dashboard, FX Control & Insights (5 Cols) */}
        <section className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="type-caption-mono text-mute uppercase">
              02 / SPENDING &amp; FX ENGINE
            </span>
            <span className="type-caption-mono text-mute">
              REALTIME CALCULATION
            </span>
          </div>

          {/* Spending Summary KPI Card */}
          <div className="bg-ink text-canvas rounded-lg p-7 md:p-8 shadow-level-4">
            <div className="flex justify-between items-center mb-4">
              <span className="type-caption-mono text-white/60 uppercase">
                MONTHLY ACTUAL SPEND
              </span>
              <span className="type-caption-mono px-2.5 py-0.5 rounded-full bg-white/10 text-canvas border border-white/15">
                {selectedItems.length}개 선택됨
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-5">
              <h2 className="type-display-xl text-canvas tabular-nums">
                {monthlyCostDisplay}
              </h2>
              <span className="text-[14px] text-white/60 font-normal">/ 월</span>
            </div>

            {metrics.dutchSavingsKRW > 0 && (
              <div className="flex items-center justify-between py-3 border-t border-white/15 text-[13px]">
                <span className="text-white/65 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                  <span>정가 대비 절감액</span>
                </span>
                <span className="type-caption-mono text-cyan tabular-nums">
                  {savingsDisplay}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between py-3 border-t border-white/15 text-[13px]">
              <span className="text-white/65 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-link" />
                <span>해외 달러($) 결제분</span>
              </span>
              <span className="type-caption-mono text-white/90 tabular-nums">
                ${metrics.totalExposureUSD.toFixed(2)} (₩
                {metrics.totalExposureKRW.toLocaleString()})
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/15">
              <span className="text-[14px] text-white/70">
                1년 누적 실지출 예상
              </span>
              <span className="text-[18px] font-semibold tracking-[-0.6px] text-cyan tabular-nums">
                {annualCostDisplay}
              </span>
            </div>
          </div>

          {/* Exchange Rate Controller Card */}
          <div className="bg-canvas rounded-lg p-5 md:p-6 shadow-level-3 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="type-caption-mono text-mute block mb-0.5">
                  EXCHANGE RATE // USD → KRW
                </span>
                <h3 className="text-[16px] font-semibold tracking-[-0.28px] text-ink">
                  달러 결제 환율 설정
                </h3>
              </div>

              <div className="flex items-center p-0.5 rounded-sm bg-canvas-soft border border-hairline gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSetFxMode('auto')}
                  className={
                    fxState.mode === 'auto'
                      ? 'h-7 px-2.5 rounded-[4px] text-[12px] font-medium transition-colors bg-ink text-canvas'
                      : 'h-7 px-2.5 rounded-[4px] text-[12px] font-medium transition-colors text-body hover:text-ink'
                  }
                >
                  실시간 자동
                </button>
                <button
                  type="button"
                  onClick={() => handleSetFxMode('manual')}
                  className={
                    fxState.mode === 'manual'
                      ? 'h-7 px-2.5 rounded-[4px] text-[12px] font-medium transition-colors bg-ink text-canvas'
                      : 'h-7 px-2.5 rounded-[4px] text-[12px] font-medium transition-colors text-body hover:text-ink'
                  }
                >
                  직접 입력
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center h-10 bg-canvas-soft border border-hairline focus-within:border-ink focus-within:bg-canvas rounded-sm px-3 transition-colors">
                <span className="type-caption-mono text-mute mr-2 shrink-0">
                  $1 USD =
                </span>
                <input
                  ref={fxInputRef}
                  type="number"
                  step="0.1"
                  min="500"
                  max="5000"
                  value={fxDraftInput}
                  onFocus={() => setIsFxInputFocused(true)}
                  onBlur={() => {
                    setIsFxInputFocused(false);
                    setFxDraftInput(String(fxState.exchangeRate));
                  }}
                  onChange={(e) => handleManualRateInput(e.target.value)}
                  aria-label="달러 원 환율 입력"
                  className="w-full bg-transparent text-[15px] font-medium text-ink text-right focus:outline-none tabular-nums"
                />
                <span className="type-caption-mono text-mute ml-2 shrink-0">
                  원
                </span>
              </div>

              <button
                type="button"
                onClick={() => void fetchRealtimeExchangeRate(true)}
                title="실시간 환율 새로고침"
                className="w-10 h-10 rounded-full border border-hairline bg-canvas hover:bg-canvas-soft-2 text-ink flex items-center justify-center transition-colors shrink-0"
              >
                <i
                  className={`fa-solid fa-arrows-rotate text-xs ${
                    isFetchingFx ? 'fa-spin' : ''
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="type-caption-mono text-[11px] text-mute mr-0.5">
                  빠른 적용:
                </span>
                {FX_PRESETS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => applyManualRatePreset(rate)}
                    className="px-2 py-0.5 rounded-full bg-canvas-soft hover:bg-canvas-soft-2 border border-hairline text-[11px] type-caption-mono text-body hover:text-ink transition-colors"
                  >
                    {rate.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-hairline text-[12px]">
              <div className="flex items-center gap-1.5 text-body">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    fxState.mode === 'auto' ? 'bg-cyan-deep' : 'bg-warning'
                  }`}
                />
                <span className="type-caption-mono text-[11px]">
                  {fxStatusText}
                </span>
              </div>
              <span className="type-caption-mono text-[11px] text-mute">
                {fxState.mode === 'manual'
                  ? `실시간: ₩${fxState.liveRate.toLocaleString()}`
                  : ''}
              </span>
            </div>
          </div>

          {/* Visual Category Breakdown */}
          <div className="bg-canvas rounded-lg p-6 shadow-level-3">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="type-caption-mono text-mute block mb-0.5">
                  BREAKDOWN // SHARE
                </span>
                <h3 className="text-[16px] font-semibold tracking-[-0.28px] text-ink">
                  카테고리별 지출 비중
                </h3>
              </div>
            </div>
            <CategoryDoughnutChart data={metrics.chartData} />
          </div>

          {/* Smart Optimization Tips Engine */}
          <div className="bg-canvas rounded-lg p-6 shadow-level-3">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="type-caption-mono text-mute block mb-0.5">
                  DIAGNOSTICS // OPTIMIZATION
                </span>
                <h3 className="text-[16px] font-semibold tracking-[-0.28px] text-ink">
                  스마트 구독 다이어트 팁
                </h3>
              </div>
              <span className="type-caption-mono px-2 py-0.5 rounded-full bg-canvas-soft border border-hairline text-body">
                자동 진단
              </span>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto custom-scrollbar pr-1">
              {metrics.tips.length === 0 ? (
                <div className="text-center py-6 px-4 rounded-md bg-canvas-soft border border-hairline text-body text-[13px]">
                  <i className="fa-solid fa-circle-check text-cyan-deep text-base mb-1.5 block" />
                  현재 구독 지출 상태가 매우 슬림하고 알찹니다.
                </div>
              ) : (
                metrics.tips.map((tip, idx) => {
                  const style = TONE_STYLES[tip.tone] || TONE_STYLES.link;
                  return (
                    <div
                      key={`${tip.title}-${idx}`}
                      className={`p-3.5 rounded-md border ${style.wrap}`}
                    >
                      <div
                        className={`text-[13px] font-medium ${style.title} mb-1 flex items-center gap-1.5`}
                      >
                        <i className={`fa-solid ${style.icon} text-xs`} />
                        <span>{tip.title}</span>
                      </div>
                      <p className="text-body leading-[18px] text-[12px]">
                        {tip.desc}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={shareSummary}
              className="flex-1 h-11 px-5 bg-ink hover:bg-[#333333] text-canvas rounded-pill font-medium text-[15px] transition-colors flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-share-nodes text-xs" />
              <span>요약 결과 공유하기</span>
            </button>
            <button
              type="button"
              onClick={resetSelections}
              className="h-11 px-5 bg-canvas hover:bg-canvas-soft-2 text-ink rounded-pill font-medium text-[15px] transition-colors shadow-level-1 flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-rotate-right text-xs text-body" />
              <span>초기화</span>
            </button>
          </div>
        </section>
      </main>

      {/* Footer Band */}
      <footer className="bg-canvas border-t border-hairline pt-8 pb-6 px-4 md:px-6 mt-8">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-[14px] text-ink tracking-[-0.28px]">
              구독플래너
            </span>
            <span className="text-hairline-strong">/</span>
            <span className="type-caption-mono text-mute">
              PERSONAL SUBSCRIPTION AUDIT
            </span>
          </div>
          <p className="text-[12px] text-body">
            입력한 구독, 실부담금 및 환율 설정은 브라우저 로컬 스토리지에만 저장되며, 해외 달러 결제 시 카드사 수수료에 따라 실제 청구액과 소폭 차이가 있을 수 있습니다.
          </p>
        </div>

        {/* Subtle Credit Line */}
        <div className="max-w-[1400px] mx-auto mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-[11px] text-mute">
          <span>© 2026 구독플래너 (gudokplanner) · 제작: 유준서</span>
          <span className="type-caption-mono text-[11px] text-mute">
            Built with Google AI Studio · FX Data by Open ER API &amp; Frankfurter
          </span>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-canvas text-ink px-4 py-2.5 rounded-md shadow-level-4 text-[14px] font-normal flex items-center gap-2.5">
          <i className="fa-solid fa-circle-check text-link text-sm" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Custom Subscription Add Modal */}
      <CustomSubscriptionModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onAdd={handleAddCustomSubscription}
      />
    </>
  );
}

import {
  CategoryId,
  DietTip,
  FxState,
  SubscriptionItem,
  SubscriptionTier,
} from '../types/subscription';

export const FALLBACK_RATE = 1334;

export const defaultSubscriptions: SubscriptionItem[] = [
  // OTT & Video (Domestic KRW direct billing)
  {
    id: 'netflix',
    name: '넷플릭스',
    category: 'ott',
    icon: 'fa-film',
    billingCurrency: 'KRW',
    selectedTierId: 'standard',
    tiers: [
      { id: 'ad_standard', name: '광고형 스탠다드', desc: '1080p · 2대 · 광고 포함', priceKRW: 7000 },
      { id: 'standard', name: '스탠다드', desc: '1080p · 2대 · 광고 없음', priceKRW: 13500 },
      { id: 'premium', name: '프리미엄', desc: '4K UHD · 4대 · 공간 음향', priceKRW: 17000, sharedHint: true },
    ],
    selected: true,
  },
  {
    id: 'youtube',
    name: '유튜브 프리미엄',
    category: 'ott',
    icon: 'fa-play',
    billingCurrency: 'KRW',
    selectedTierId: 'premium',
    tiers: [
      { id: 'lite', name: '프리미엄 라이트', desc: '영상 광고 제거 (뮤직 제외)', priceKRW: 8500 },
      { id: 'music_only', name: '유튜브 뮤직 프리미엄', desc: '음악 전용 무제한', priceKRW: 11990 },
      { id: 'premium', name: '개인 프리미엄', desc: '모든 광고 제거 + 유튜브 뮤직', priceKRW: 14900 },
    ],
    selected: true,
  },
  {
    id: 'disney',
    name: '디즈니+',
    category: 'ott',
    icon: 'fa-tv',
    billingCurrency: 'KRW',
    selectedTierId: 'standard',
    tiers: [
      { id: 'ad_standard', name: '광고형 스탠다드', desc: '1080p · 2대 · 광고 포함', priceKRW: 7000 },
      { id: 'standard', name: '스탠다드', desc: '1080p · 2대 · 광고 없음', priceKRW: 11500 },
      { id: 'premium', name: '프리미엄', desc: '4K UHD · 4대 · Dolby Atmos', priceKRW: 16500, sharedHint: true },
    ],
    selected: false,
  },
  {
    id: 'tving',
    name: '티빙 (TVING)',
    category: 'ott',
    icon: 'fa-clapperboard',
    billingCurrency: 'KRW',
    selectedTierId: 'standard',
    tiers: [
      { id: 'ad_standard', name: '광고형 스탠다드', desc: '1080p · 2대 · 광고 포함', priceKRW: 5500 },
      { id: 'basic', name: '베이직', desc: '720p · 1대 · 광고 없음', priceKRW: 9500 },
      { id: 'standard', name: '스탠다드', desc: '1080p · 2대 · 광고 없음', priceKRW: 13500 },
      { id: 'premium', name: '프리미엄', desc: '4K · 4대 · 광고 없음', priceKRW: 17000, sharedHint: true },
    ],
    selected: false,
  },
  {
    id: 'coupang_play',
    name: '쿠팡플레이',
    category: 'ott',
    icon: 'fa-video',
    billingCurrency: 'KRW',
    priceKRW: 0,
    tier: '와우 회원 포함',
    selected: false,
  },

  // Music (Domestic KRW direct billing)
  {
    id: 'melon',
    name: '멜론 (Melon)',
    category: 'music',
    icon: 'fa-music',
    billingCurrency: 'KRW',
    selectedTierId: 'streaming_club',
    tiers: [
      { id: 'mobile', name: '모바일 스트리밍', desc: '모바일 기기 무제한 듣기', priceKRW: 6900 },
      { id: 'streaming_club', name: '스트리밍 클럽', desc: '전 기기 무제한 스트리밍', priceKRW: 7900 },
      { id: 'streaming_plus', name: '스트리밍 플러스', desc: '무제한 듣기 + 오프라인 저장', priceKRW: 10900 },
    ],
    selected: false,
  },
  {
    id: 'spotify',
    name: '스포티파이',
    category: 'music',
    icon: 'fa-spotify',
    billingCurrency: 'KRW',
    selectedTierId: 'individual',
    tiers: [
      { id: 'basic', name: '베이직', desc: '1계정 · 광고 없는 감상', priceKRW: 7900 },
      { id: 'individual', name: '개인 요금제', desc: '1계정 · 오프라인 재생', priceKRW: 10900 },
      { id: 'duo', name: '듀오', desc: '2계정 · 동거인 공유', priceKRW: 16350, sharedHint: true },
    ],
    selected: true,
  },
  {
    id: 'apple_music',
    name: '애플 뮤직',
    category: 'music',
    icon: 'fa-apple',
    billingCurrency: 'KRW',
    selectedTierId: 'individual',
    tiers: [
      { id: 'individual', name: '개인 요금제', desc: '1인 · 무손실 공간 음향', priceKRW: 8900 },
      { id: 'family', name: '가족 요금제', desc: '최대 6인 공유', priceKRW: 13500, sharedHint: true },
    ],
    selected: false,
  },

  // Shopping & Lifestyle (Domestic KRW direct billing)
  {
    id: 'coupang_wow',
    name: '쿠팡 와우 멤버십',
    category: 'life',
    icon: 'fa-truck-fast',
    billingCurrency: 'KRW',
    priceKRW: 7890,
    tier: '월 정기결제',
    selected: true,
  },
  {
    id: 'naver_plus',
    name: '네이버플러스 멤버십',
    category: 'life',
    icon: 'fa-n',
    billingCurrency: 'KRW',
    priceKRW: 4900,
    tier: '월간 이용권',
    selected: true,
  },
  {
    id: 't_universe',
    name: '우주패스 (T universe)',
    category: 'life',
    icon: 'fa-rocket',
    billingCurrency: 'KRW',
    priceKRW: 9900,
    tier: 'Standard',
    selected: false,
  },

  // AI & Productivity
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'ai',
    icon: 'fa-robot',
    billingCurrency: 'KRW',
    selectedTierId: 'plus',
    tiers: [
      { id: 'go', name: 'Go', desc: '메시지·이미지·메모리 한도 확대', priceKRW: 13000 },
      { id: 'plus', name: 'Plus', desc: '고급 추론·Codex·20GB 저장 공간', priceKRW: 29000 },
      { id: 'pro_100', name: 'Pro 100', desc: '프런티어 Pro 모델·에이전트 (100)', priceKRW: 159000 },
      { id: 'pro_200', name: 'Pro 200', desc: '프런티어 Pro 모델 확장 (200)', priceKRW: 299000 },
      { id: 'pro_500', name: 'Pro 500', desc: '프런티어 Pro 최대 한도 (500)', priceKRW: 790000 },
    ],
    selected: true,
  },
  {
    id: 'claude',
    name: 'Claude',
    category: 'ai',
    icon: 'fa-brain',
    billingCurrency: 'USD',
    selectedTierId: 'pro',
    tiers: [
      { id: 'pro', name: 'Pro', desc: '기본 대비 5배 사용량 · Claude Code', priceUSD: 20 },
      { id: 'max_5x', name: 'Max 5x', desc: 'Pro 대비 5배 사용 한도', priceUSD: 100 },
      { id: 'max_20x', name: 'Max 20x', desc: 'Pro 대비 20배 사용 한도', priceUSD: 200 },
    ],
    selected: false,
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'ai',
    icon: 'fa-note-sticky',
    billingCurrency: 'KRW',
    selectedTierId: 'plus',
    tiers: [
      { id: 'plus', name: 'Plus', desc: '무제한 블록·파일·30일 기록', priceKRW: 14000 },
      { id: 'business', name: 'Business + AI', desc: '노션 AI 에이전트·AI 노트 포함', priceKRW: 30000 },
    ],
    selected: false,
  },
  {
    id: 'cursor',
    name: 'Cursor',
    category: 'ai',
    icon: 'fa-code',
    billingCurrency: 'USD',
    selectedTierId: 'pro',
    tiers: [
      { id: 'plus', name: 'Plus', desc: '입문용 AI 에디터 기본 한도', priceUSD: 8 },
      { id: 'pro', name: 'Pro (기존)', desc: '월 500회 고속 요청 · 모든 모델', priceUSD: 20 },
      { id: 'premium', name: 'Premium', desc: 'Plus 4배 · 클라우드 에이전트', priceUSD: 30 },
      { id: 'pro_plus', name: 'Pro+ (기존)', desc: 'Pro 대비 3배 모델 사용량', priceUSD: 60 },
      { id: 'super', name: 'Super', desc: 'Plus 15배 · 피크 타임 우선 접근', priceUSD: 100 },
      { id: 'ultra', name: 'Ultra', desc: '최상위 20~50배 한도', priceUSD: 200 },
    ],
    selected: false,
  },
];

export const categoryDotColor: Record<CategoryId, string> = {
  ott: 'bg-pink',
  music: 'bg-cyan-deep',
  life: 'bg-link',
  ai: 'bg-violet',
};

export function cloneDefaultSubscriptions(): SubscriptionItem[] {
  return JSON.parse(JSON.stringify(defaultSubscriptions));
}

export function getIconPrefix(icon: string): string {
  return icon === 'fa-spotify' || icon === 'fa-apple' ? 'fa-brands' : 'fa-solid';
}

export function getActiveTier(item: SubscriptionItem): SubscriptionTier | null {
  if (Array.isArray(item.tiers) && item.tiers.length > 0) {
    return item.tiers.find((t) => t.id === item.selectedTierId) || item.tiers[0];
  }
  return null;
}

export function getBasePriceNative(item: SubscriptionItem): number {
  const activeTier = getActiveTier(item);
  if (item.billingCurrency === 'USD') {
    return activeTier ? activeTier.priceUSD || 0 : item.priceUSD || 0;
  }
  return activeTier ? activeTier.priceKRW || 0 : item.priceKRW || 0;
}

export function getActualPriceNative(item: SubscriptionItem): number {
  const base = getBasePriceNative(item);
  if (
    item.customSharePrice !== null &&
    item.customSharePrice !== undefined &&
    !Number.isNaN(item.customSharePrice)
  ) {
    return Math.max(0, Number(item.customSharePrice));
  }
  if (item.splitCount && item.splitCount > 1) {
    if (item.billingCurrency === 'USD') {
      return Math.round((base / item.splitCount) * 100) / 100;
    }
    return Math.round(base / item.splitCount);
  }
  return base;
}

export function hasPersonalAdjustment(item: SubscriptionItem): boolean {
  const hasCustom =
    item.customSharePrice !== null &&
    item.customSharePrice !== undefined &&
    !Number.isNaN(item.customSharePrice);
  const hasSplit = Boolean(item.splitCount && item.splitCount > 1);
  return hasCustom || hasSplit;
}

export function getBasePriceKRW(item: SubscriptionItem, exchangeRate: number): number {
  const base = getBasePriceNative(item);
  return item.billingCurrency === 'USD' ? Math.round(base * exchangeRate) : base;
}

export function getItemPriceKRW(item: SubscriptionItem, exchangeRate: number): number {
  const actual = getActualPriceNative(item);
  if (item.billingCurrency === 'USD') {
    return Math.round(actual * exchangeRate);
  }
  return Math.round(actual);
}

export function getItemPriceUSD(item: SubscriptionItem, exchangeRate: number): number {
  const actual = getActualPriceNative(item);
  if (item.billingCurrency === 'USD') {
    return actual;
  }
  return actual / exchangeRate;
}

export function getTierLabel(item: SubscriptionItem): string {
  const activeTier = getActiveTier(item);
  return activeTier ? activeTier.name : item.tier || '기본 플랜';
}

export function generateDietTips(
  selected: SubscriptionItem[],
  totalKRW: number,
  totalExposureUSD: number,
  exchangeRate: number
): DietTip[] {
  const tips: DietTip[] = [];
  const selectedIds = selected.map((s) => s.id);
  const ottCount = selected.filter(
    (s) => s.category === 'ott' && getItemPriceKRW(s, exchangeRate) > 0
  ).length;

  if (ottCount >= 3) {
    tips.push({
      title: 'OTT 3개 이상 중복 이용 중',
      desc: '영상 스트리밍 서비스가 3개 이상입니다. 자주 안 보는 OTT 1개를 일시정지하거나 광고형 요금제로 낮추면 월 6,000~11,000원 이상 절약됩니다.',
      tone: 'error',
    });
  }

  const unsplitSharedItems = selected.filter((item) => {
    const activeTier = getActiveTier(item);
    return activeTier && activeTier.sharedHint && !hasPersonalAdjustment(item);
  });
  if (unsplitSharedItems.length > 0) {
    const names = unsplitSharedItems.map((i) => i.name).join(', ');
    tips.push({
      title: `단체/공유 요금제 전액 부담 중 (${names})`,
      desc: '다인 동시접속 또는 가족 요금제를 혼자 전액 부담하고 있습니다. 지인과 나눠 내고 있다면 카드 메뉴를 펼쳐 실제 본인 부담금을 설정해 보세요.',
      tone: 'link',
    });
  }

  const musicCount = selected.filter((s) => s.category === 'music').length;
  if (musicCount >= 2) {
    tips.push({
      title: '음악 스트리밍 서비스 중복',
      desc: '멜론, 스포티파이, 애플뮤직 등 음악 서비스가 중복 선택되었습니다. 하나의 플랫폼으로 통합을 권장합니다.',
      tone: 'warning',
    });
  }

  const ytItem = selected.find((s) => s.id === 'youtube');
  if (ytItem && ytItem.selectedTierId === 'premium' && musicCount >= 1) {
    tips.push({
      title: '유튜브 뮤직 + 별도 음악 앱 중복',
      desc: '별도 음악 앱을 쓰고 계시다면 유튜브 프리미엄(₩14,900) 대신 유튜브 뮤직이 빠진 라이트(₩8,500)로 내려 월 ₩6,400을 아낄 수 있습니다.',
      tone: 'warning',
    });
  }

  if (selectedIds.includes('coupang_wow') && selectedIds.includes('naver_plus')) {
    tips.push({
      title: '쇼핑 멤버십 다중 이용',
      desc: '쿠팡 와우와 네이버플러스가 동시에 이용 중입니다. 주요 사용 쇼핑몰을 체크해 하나에 집중해 보세요.',
      tone: 'link',
    });
  }

  const gptItem = selected.find(
    (s) => s.id === 'chatgpt' && getItemPriceKRW(s, exchangeRate) > 0
  );
  const claudeItem = selected.find(
    (s) => s.id === 'claude' && getItemPriceKRW(s, exchangeRate) > 0
  );
  if (gptItem && claudeItem) {
    const minSaving = Math.min(
      getItemPriceKRW(gptItem, exchangeRate),
      getItemPriceKRW(claudeItem, exchangeRate)
    );
    tips.push({
      title: 'AI 유료 플랜 중복 (ChatGPT + Claude)',
      desc: `두 AI 유료 플랜을 모두 구독 중입니다. 주력 서비스 하나만 유지해도 월 최소 ₩${minSaving.toLocaleString()}을 아낄 수 있습니다.`,
      tone: 'violet',
    });
  }

  if (totalExposureUSD >= 20) {
    tips.push({
      title: `해외 달러($) 결제 월 $${totalExposureUSD.toFixed(0)} 발생`,
      desc: '일반 신용카드로 해외 결제 시 약 1~2.5%의 브랜드/해외이용 수수료가 추가됩니다. 해외결제 수수료 면제 카드를 연결해 보세요.',
      tone: 'link',
    });
  }

  if (totalKRW >= 70000) {
    tips.push({
      title: '고비용 구독 경보 (실지출 월 7만원 이상)',
      desc: '1년에 84만원 이상의 실지출이 발생하고 있습니다. 요금제 단계를 한 단계 낮추거나 저빈도 서비스를 정리해 보세요.',
      tone: 'error',
    });
  }

  return tips;
}

export function loadInitialSubscriptions(): SubscriptionItem[] {
  const savedItems = localStorage.getItem('gudokplanner_items');
  if (savedItems) {
    try {
      const parsed = JSON.parse(savedItems);
      if (Array.isArray(parsed)) {
        const savedMap = new Map<string, SubscriptionItem>(
          parsed.map((item: SubscriptionItem) => [item.id, item])
        );
        const mergedPresets = defaultSubscriptions.map((preset) => {
          const saved = savedMap.get(preset.id);
          const copy: SubscriptionItem = JSON.parse(JSON.stringify(preset));
          if (!saved) return copy;
          copy.selected = typeof saved.selected === 'boolean' ? saved.selected : preset.selected;
          if (
            saved.selectedTierId &&
            Array.isArray(copy.tiers) &&
            copy.tiers.some((t) => t.id === saved.selectedTierId)
          ) {
            copy.selectedTierId = saved.selectedTierId;
          }
          if (saved.splitCount && saved.splitCount > 1) {
            copy.splitCount = saved.splitCount;
          }
          if (
            saved.customSharePrice !== null &&
            saved.customSharePrice !== undefined &&
            !Number.isNaN(saved.customSharePrice)
          ) {
            copy.customSharePrice = Number(saved.customSharePrice);
          }
          return copy;
        });
        const customItems = parsed.filter((item: SubscriptionItem) => item.isCustom);
        return [...customItems, ...mergedPresets];
      }
    } catch {
      return cloneDefaultSubscriptions();
    }
  }
  return cloneDefaultSubscriptions();
}

export function loadInitialFxState(): FxState {
  const baseFx: FxState = {
    mode: 'auto',
    exchangeRate: FALLBACK_RATE,
    liveRate: FALLBACK_RATE,
    manualRate: FALLBACK_RATE,
    lastUpdated: null,
    source: '기본 기준',
  };

  const savedFx = localStorage.getItem('gudokplanner_fx_config');
  if (savedFx) {
    try {
      const parsedFx = JSON.parse(savedFx);
      if (parsedFx && typeof parsedFx.exchangeRate === 'number') {
        const merged: FxState = { ...baseFx, ...parsedFx };
        if (merged.mode === 'manual' && merged.manualRate > 0) {
          merged.exchangeRate = merged.manualRate;
        }
        return merged;
      }
    } catch {
      return baseFx;
    }
  }
  return baseFx;
}

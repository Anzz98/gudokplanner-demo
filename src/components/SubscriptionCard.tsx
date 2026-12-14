import { useEffect, useState } from 'react';
import { CurrencyDisplay, SubscriptionItem } from '../types/subscription';
import {
  categoryDotColor,
  getActiveTier,
  getActualPriceNative,
  getBasePriceKRW,
  getBasePriceNative,
  getIconPrefix,
  getItemPriceKRW,
  getItemPriceUSD,
  getTierLabel,
  hasPersonalAdjustment,
} from '../data/subscriptions';

interface SubscriptionCardProps {
  item: SubscriptionItem;
  currentCurrency: CurrencyDisplay;
  exchangeRate: number;
  isExpanded: boolean;
  onToggleSelect: (id: string) => void;
  onToggleDrawer: (id: string) => void;
  onSelectTier: (itemId: string, tierId: string) => void;
  onSetSplitCount: (itemId: string, count: number) => void;
  onResetPersonalShare: (itemId: string) => void;
  onChangePersonalShare: (itemId: string, value: string) => void;
}

const SPLIT_OPTIONS = [
  { count: 1, label: '전액' },
  { count: 2, label: '1/2' },
  { count: 3, label: '1/3' },
  { count: 4, label: '1/4' },
  { count: 6, label: '1/6' },
];

export default function SubscriptionCard({
  item,
  currentCurrency,
  exchangeRate,
  isExpanded,
  onToggleSelect,
  onToggleDrawer,
  onSelectTier,
  onSetSplitCount,
  onResetPersonalShare,
  onChangePersonalShare,
}: SubscriptionCardProps) {
  const isSelected = item.selected;
  const isUsdBilled = item.billingCurrency === 'USD';
  const hasTiers = Array.isArray(item.tiers) && item.tiers.length > 1;
  const baseNative = getBasePriceNative(item);
  const actualNative = getActualPriceNative(item);
  const personalAdjusted = hasPersonalAdjustment(item);
  const adjusted = personalAdjusted && actualNative !== baseNative;

  const itemKRW = getItemPriceKRW(item, exchangeRate);
  const itemUSD = getItemPriceUSD(item, exchangeRate);
  const baseKRW = getBasePriceKRW(item, exchangeRate);
  const baseUSD = isUsdBilled ? baseNative : baseKRW / exchangeRate;

  const activeTier = getActiveTier(item);
  const tierLabel = getTierLabel(item);

  const displayPrice =
    currentCurrency === 'KRW'
      ? `₩${itemKRW.toLocaleString()}`
      : `$${itemUSD.toFixed(2)}`;

  const baseDisplayPrice =
    currentCurrency === 'KRW'
      ? `정가 ₩${baseKRW.toLocaleString()}`
      : `정가 $${baseUSD.toFixed(2)}`;

  const subMetaText = isUsdBilled
    ? `${tierLabel} · $${Number(activeTier ? activeTier.priceUSD : item.priceUSD).toFixed(2)}`
    : tierLabel;

  const splitBadgeLabel =
    item.splitCount && item.splitCount > 1
      ? `1/${item.splitCount} 부담`
      : '실부담금';

  const iconPrefix = getIconPrefix(item.icon);
  const dotColor = categoryDotColor[item.category] || 'bg-ink';

  const canExpandDrawer = hasTiers || baseNative > 0 || personalAdjusted;
  const drawerTriggerText = hasTiers
    ? subMetaText
    : personalAdjusted
      ? `${tierLabel} · ${splitBadgeLabel}`
      : tierLabel;

  const syncedInputValue =
    item.customSharePrice !== null && item.customSharePrice !== undefined
      ? String(item.customSharePrice)
      : item.splitCount && item.splitCount > 1
        ? String(actualNative)
        : '';

  const [draftInput, setDraftInput] = useState<string>(syncedInputValue);
  const [isInputFocused, setIsInputFocused] = useState(false);

  useEffect(() => {
    if (!isInputFocused) {
      setDraftInput(syncedInputValue);
    }
  }, [syncedInputValue, isInputFocused]);

  const unitSymbol = isUsdBilled ? '$' : '₩';
  const unitLabel = isUsdBilled ? 'USD' : '원';
  const inputStep = isUsdBilled ? '0.01' : '10';

  return (
    <div
      onClick={() => onToggleSelect(item.id)}
      className={`relative cursor-pointer p-4 rounded-md transition-all duration-150 group ${
        isSelected
          ? 'bg-canvas shadow-card-selected'
          : 'bg-canvas-soft hover:bg-canvas shadow-level-1 opacity-80 hover:opacity-100'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-sm flex items-center justify-center text-sm shrink-0 transition-colors ${
              isSelected
                ? 'bg-ink text-canvas'
                : 'bg-canvas-soft-2 text-body border border-hairline'
            }`}
          >
            <i className={`${iconPrefix} ${item.icon}`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
              <h4 className="text-[14px] font-medium tracking-[-0.28px] text-ink truncate">
                {item.name}
              </h4>
              {isUsdBilled && (
                <span className="type-caption-mono text-[10px] bg-link-soft/65 text-link-deep border border-link/20 px-1.5 rounded-full shrink-0">
                  USD 결제
                </span>
              )}
              <span
                className={`${
                  personalAdjusted ? '' : 'hidden'
                } type-caption-mono text-[10px] bg-cyan-soft/65 text-ink border border-cyan-deep/30 px-1.5 rounded-full shrink-0`}
              >
                {splitBadgeLabel}
              </span>
              {item.isCustom && (
                <span className="type-caption-mono text-[10px] bg-canvas-soft-2 text-body border border-hairline px-1.5 rounded-full shrink-0">
                  CUSTOM
                </span>
              )}
            </div>
            <div className="pl-3 mt-1 flex items-center gap-1.5">
              {canExpandDrawer ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleDrawer(item.id);
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium border transition-colors ${
                    isExpanded
                      ? 'bg-ink text-canvas border-ink'
                      : 'bg-canvas-soft-2 hover:bg-hairline/60 text-body hover:text-ink border-hairline'
                  }`}
                >
                  <span className="truncate max-w-[155px]">{drawerTriggerText}</span>
                  <i
                    className={`fa-solid fa-chevron-${
                      isExpanded ? 'up' : 'down'
                    } text-[9px]`}
                  />
                </button>
              ) : (
                <span
                  className={`text-[12px] text-mute truncate ${
                    isUsdBilled ? 'type-caption-mono' : ''
                  }`}
                >
                  {subMetaText}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0 pl-2">
          <div
            className={`text-[14px] font-medium tracking-[-0.28px] tabular-nums ${
              isSelected ? 'text-ink' : 'text-body'
            }`}
          >
            {displayPrice}
          </div>
          <div
            className={`${
              adjusted ? '' : 'hidden'
            } type-caption-mono text-[10px] text-mute line-through tabular-nums`}
          >
            {baseDisplayPrice}
          </div>
          <span className="type-caption-mono text-[11px] text-mute">
            {isUsdBilled && currentCurrency === 'KRW' ? '환산 / 월' : '/ 월'}
          </span>
        </div>
      </div>

      {canExpandDrawer && isExpanded && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3 pt-3 border-t border-hairline space-y-3"
        >
          {hasTiers && item.tiers && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="type-caption-mono text-[10px] text-mute uppercase">
                  요금제 단계 선택
                </span>
                <span className="type-caption-mono text-[10px] text-mute">
                  {isUsdBilled ? 'USD 해외결제' : 'KRW 원화결제'}
                </span>
              </div>
              <div className="space-y-1.5">
                {item.tiers.map((t) => {
                  const isActiveTier = t.id === (activeTier ? activeTier.id : '');
                  let tierPriceText = '';
                  if (isUsdBilled) {
                    const krwVal = Math.round((t.priceUSD || 0) * exchangeRate);
                    tierPriceText =
                      currentCurrency === 'KRW'
                        ? `₩${krwVal.toLocaleString()} ($${t.priceUSD})`
                        : `$${Number(t.priceUSD).toFixed(2)}`;
                  } else {
                    tierPriceText =
                      currentCurrency === 'KRW'
                        ? `₩${(t.priceKRW || 0).toLocaleString()}`
                        : `$${((t.priceKRW || 0) / exchangeRate).toFixed(2)}`;
                  }

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTier(item.id, t.id);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-sm flex items-center justify-between gap-2 transition-colors ${
                        isActiveTier
                          ? 'bg-ink text-canvas'
                          : 'bg-canvas hover:bg-canvas-soft-2 text-ink border border-hairline'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] font-medium truncate">
                            {t.name}
                          </span>
                          {isActiveTier && (
                            <i className="fa-solid fa-check text-[10px]" />
                          )}
                        </div>
                        {t.desc && (
                          <span
                            className={`text-[11px] block truncate ${
                              isActiveTier ? 'text-white/70' : 'text-mute'
                            }`}
                          >
                            {t.desc}
                          </span>
                        )}
                      </div>
                      <span
                        className={`type-caption-mono text-[11px] shrink-0 tabular-nums ${
                          isActiveTier ? 'text-canvas' : 'text-body'
                        }`}
                      >
                        {tierPriceText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(baseNative > 0 || personalAdjusted) && (
            <div
              className={`${
                hasTiers ? 'pt-3 border-t border-hairline' : ''
              } space-y-2`}
            >
              <div className="flex items-center justify-between px-0.5">
                <span className="type-caption-mono text-[10px] text-mute uppercase">
                  실제 본인 부담금
                </span>
                {personalAdjusted && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDraftInput('');
                      onResetPersonalShare(item.id);
                    }}
                    className="text-[11px] text-link hover:underline font-medium"
                  >
                    정가 복원
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                {SPLIT_OPTIONS.map((opt) => {
                  const isFull = opt.count === 1 && !personalAdjusted;
                  const isActiveSplit =
                    opt.count > 1 &&
                    item.splitCount === opt.count &&
                    (item.customSharePrice === null ||
                      item.customSharePrice === undefined);
                  const active = isFull || isActiveSplit;
                  return (
                    <button
                      key={opt.count}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetSplitCount(item.id, opt.count);
                      }}
                      className={`h-7 px-2 rounded-[4px] text-[11px] type-caption-mono transition-colors ${
                        active
                          ? 'bg-ink text-canvas'
                          : 'bg-canvas hover:bg-canvas-soft-2 text-body border border-hairline'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center h-8 bg-canvas border border-hairline focus-within:border-ink rounded-sm px-2.5 transition-colors">
                <span className="text-[11px] text-mute mr-2 shrink-0">
                  내 부담금 직접 입력
                </span>
                <span className="type-caption-mono text-[11px] text-mute mr-1">
                  {unitSymbol}
                </span>
                <input
                  type="number"
                  step={inputStep}
                  min="0"
                  value={draftInput}
                  placeholder={String(baseNative)}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => {
                    setIsInputFocused(false);
                    setDraftInput(syncedInputValue);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraftInput(val);
                    onChangePersonalShare(item.id, val);
                  }}
                  aria-label={`${item.name} 실제 부담 금액`}
                  className="w-full bg-transparent text-[13px] font-medium text-ink text-right focus:outline-none tabular-nums"
                />
                <span className="type-caption-mono text-[11px] text-mute ml-1 shrink-0">
                  {unitLabel}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Selected Indicator Badge */}
      <div
        className={`absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full ${
          isSelected ? 'bg-ink text-canvas flex' : 'hidden'
        } items-center justify-center text-[9px] shadow-level-2`}
      >
        <i className="fa-solid fa-check" />
      </div>
    </div>
  );
}

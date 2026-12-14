import { FormEvent, useState } from 'react';
import { BillingCurrency, CategoryId } from '../types/subscription';

interface CustomSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (payload: {
    name: string;
    category: CategoryId;
    billingCurrency: BillingCurrency;
    price: number;
  }) => void;
}

export default function CustomSubscriptionModal({
  isOpen,
  onClose,
  onAdd,
}: CustomSubscriptionModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('ott');
  const [billingCurrency, setBillingCurrency] = useState<BillingCurrency>('KRW');
  const [price, setPrice] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const parsedPrice = parseFloat(price);
    if (!trimmed || Number.isNaN(parsedPrice)) return;

    onAdd({
      name: trimmed,
      category,
      billingCurrency,
      price: parsedPrice,
    });

    setName('');
    setPrice('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-canvas rounded-lg w-full max-w-md p-6 md:p-8 shadow-level-5 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-5 right-5 w-8 h-8 rounded-full border border-hairline bg-canvas text-body hover:text-ink flex items-center justify-center transition-colors"
        >
          <i className="fa-solid fa-xmark text-sm" />
        </button>

        <span className="type-caption-mono text-mute block mb-1">
          NEW ENTRY // CUSTOM
        </span>
        <h3 className="type-display-sm text-ink mb-5">구독 서비스 직접 추가.</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="customName"
              className="block text-[13px] font-medium text-ink mb-1.5"
            >
              서비스 이름
            </label>
            <input
              type="text"
              id="customName"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: Midjourney, Perplexity Pro, 밀리의 서재"
              className="w-full h-10 bg-canvas border border-hairline rounded-sm px-3 text-[14px] text-ink placeholder:text-mute focus:outline-none focus:border-ink transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="customCategory"
              className="block text-[13px] font-medium text-ink mb-1.5"
            >
              카테고리
            </label>
            <select
              id="customCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className="w-full h-10 bg-canvas border border-hairline rounded-sm px-3 text-[14px] text-ink focus:outline-none focus:border-ink transition-colors"
            >
              <option value="ott">OTT/영상</option>
              <option value="music">음악 스트리밍</option>
              <option value="life">쇼핑/멤버십</option>
              <option value="ai">AI/생산성</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="customBillingCurrency"
                className="block text-[13px] font-medium text-ink mb-1.5"
              >
                결제 통화
              </label>
              <select
                id="customBillingCurrency"
                value={billingCurrency}
                onChange={(e) =>
                  setBillingCurrency(e.target.value as BillingCurrency)
                }
                className="w-full h-10 bg-canvas border border-hairline rounded-sm px-3 text-[14px] text-ink focus:outline-none focus:border-ink transition-colors"
              >
                <option value="KRW">원화 결제 (KRW ₩)</option>
                <option value="USD">달러 결제 (USD $)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="customPrice"
                className="block text-[13px] font-medium text-ink mb-1.5"
              >
                {billingCurrency === 'USD'
                  ? '월 구독료 (USD $)'
                  : '월 구독료 (KRW ₩)'}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                id="customPrice"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={billingCurrency === 'USD' ? '20' : '9900'}
                className="w-full h-10 bg-canvas border border-hairline rounded-sm px-3 text-[14px] text-ink placeholder:text-mute focus:outline-none focus:border-ink transition-colors"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 bg-canvas hover:bg-canvas-soft-2 text-ink shadow-level-1 rounded-pill text-[14px] font-medium transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="h-9 px-5 bg-ink hover:bg-[#333333] text-canvas rounded-pill text-[14px] font-medium transition-colors"
            >
              추가하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

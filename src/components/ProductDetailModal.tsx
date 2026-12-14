import { Bookmark, Check, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GarmentItem, GarmentSize } from '../types/market';
import { GarmentVisual } from './GarmentVisual';

interface ProductDetailModalProps {
  item: GarmentItem | null;
  isSaved: boolean;
  currentUserId: string | null;
  onClose: () => void;
  onAddToBag: (item: GarmentItem, size: GarmentSize) => void;
  onToggleSave: (item: GarmentItem) => void;
  onMarkSold?: (item: GarmentItem) => Promise<void>;
  onDeleteListing?: (item: GarmentItem) => Promise<void>;
}

export function ProductDetailModal({
  item,
  isSaved,
  currentUserId,
  onClose,
  onAddToBag,
  onToggleSave,
  onMarkSold,
  onDeleteListing,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<GarmentSize>('M');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    if (item) {
      setSelectedSize(item.sizes[0] ?? 'M');
      setAddedFeedback(false);
      setBusyAction(false);
    }
  }, [item]);

  if (!item) return null;

  const isOwner =
    Boolean(currentUserId) &&
    item.isCommunityListing &&
    item.sellerId === currentUserId;
  const isAvailable = item.status === 'active' && item.stock > 0;

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToBag(item, selectedSize);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-black/10 rounded-xl max-w-4xl w-full overflow-hidden shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left: Garment Visual */}
          <div className="md:col-span-6 bg-[#EEF0F2] aspect-[4/3] md:aspect-auto md:min-h-[460px]">
            <GarmentVisual
              imageUrl={item.imageUrl}
              title={item.title}
              brand={item.brand}
              category={item.category}
              colorHex={item.colorHex}
              colorName={item.colorName}
            />
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="text-xs uppercase tracking-wider text-[#63615C]">
                  {item.brand} · {item.category} · {item.condition}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close product details"
                  className="w-10 h-10 -mt-2 -mr-2 rounded-lg flex items-center justify-center text-[#4B5563] hover:bg-black/5 hover:text-[#111315] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h2
                id="pdp-title"
                className="font-display text-2xl md:text-3xl font-semibold text-[#111315] mt-2 leading-tight"
              >
                {item.title}
              </h2>

              <div className="mt-3 flex items-baseline justify-between gap-4">
                <span className="text-2xl font-semibold text-[#111315] tabular-nums">
                  ${item.price.toLocaleString()}
                </span>
                <span className="text-xs font-medium text-[#4B5563] tabular-nums">
                  {isAvailable
                    ? `In Stock (${item.stock} available)`
                    : 'Sold Out'}
                </span>
              </div>

              <p className="mt-4 text-sm text-[#4B5563] leading-relaxed">
                {item.description}
              </p>

              <dl className="mt-5 pt-4 border-t border-black/[0.08] space-y-2 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Fabric</dt>
                  <dd className="text-[#111315] font-medium text-right">{item.fabric}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Colorway</dt>
                  <dd className="text-[#111315] font-medium flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full border border-black/20"
                      style={{ backgroundColor: item.colorHex }}
                      aria-hidden="true"
                    />
                    {item.colorName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Seller</dt>
                  <dd className="text-[#111315] font-medium">{item.sellerName}</dd>
                </div>
              </dl>

              {/* Size Selector */}
              <div className="mt-6">
                <span className="block text-xs font-medium text-[#111315] mb-2">
                  Select Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {item.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#111315] border-black/15 hover:border-black/40'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-7 pt-5 border-t border-black/[0.08] space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] disabled:bg-[#D1D5DB] disabled:text-[#6B7280] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : isAvailable ? (
                    <span>Add to Bag — ${(item.price).toLocaleString()}</span>
                  ) : (
                    <span>Unavailable</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(item)}
                  aria-label={isSaved ? 'Remove from saved' : 'Save garment'}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSaved
                      ? 'bg-[#F2F3F5] border-[#111315] text-[#111315]'
                      : 'bg-white border-black/15 text-[#111315] hover:border-black/40'
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              {isOwner && (
                <div className="flex items-center justify-between gap-3 pt-2 text-xs">
                  {isAvailable && onMarkSold && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={async () => {
                        setBusyAction(true);
                        try {
                          await onMarkSold(item);
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="px-3 py-2 font-medium text-[#111315] bg-[#F2F3F5] hover:bg-[#E5E7EB] rounded-lg cursor-pointer"
                    >
                      Mark Listing Sold
                    </button>
                  )}
                  {onDeleteListing && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={async () => {
                        setBusyAction(true);
                        try {
                          await onDeleteListing(item);
                          onClose();
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 font-medium text-red-700 hover:bg-red-50 rounded-lg cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove Listing</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

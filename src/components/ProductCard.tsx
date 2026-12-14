import { Bookmark, Plus } from 'lucide-react';
import type { GarmentItem, GarmentSize } from '../types/market';
import { GarmentVisual } from './GarmentVisual';

interface ProductCardProps {
  item: GarmentItem;
  isSaved: boolean;
  onSelect: (item: GarmentItem) => void;
  onToggleSave: (item: GarmentItem) => void;
  onQuickAdd: (item: GarmentItem, size: GarmentSize) => void;
}

export function ProductCard({
  item,
  isSaved,
  onSelect,
  onToggleSave,
  onQuickAdd,
}: ProductCardProps) {
  const defaultSize = item.sizes[0] ?? 'M';

  return (
    <article className="group bg-white border border-black/[0.08] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-[#EEF0F2] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E40AF]"
          aria-label={`View ${item.title} by ${item.brand}`}
        >
          <GarmentVisual
            imageUrl={item.imageUrl}
            title={item.title}
            brand={item.brand}
            category={item.category}
            colorHex={item.colorHex}
            colorName={item.colorName}
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(item);
          }}
          aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 w-10 h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#111315] text-white'
              : 'bg-white/90 text-[#111315] hover:bg-white border border-black/10'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {/* Line 1: Clean unboxed metadata */}
        <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#63615C] truncate">
          <span className="truncate">{item.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{item.category}</span>
          {item.isCommunityListing && (
            <>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 text-[#1E40AF] font-medium">Member Listing</span>
            </>
          )}
        </div>

        {/* Line 2: Product Title */}
        <h3 className="mt-1.5 text-base font-semibold text-[#111315] leading-snug">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="text-left hover:underline underline-offset-4 cursor-pointer line-clamp-1"
          >
            {item.title}
          </button>
        </h3>

        {/* Line 3: Colorway & Condition */}
        <p className="mt-1 text-xs text-[#63615C] truncate">
          {item.colorName} · {item.condition}
        </p>

        {/* Line 4: Price + Quick Add aligned on baseline */}
        <div className="mt-auto pt-4 border-t border-black/[0.06] flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold text-[#111315] tabular-nums">
            ${item.price.toLocaleString()}
          </span>

          {item.status === 'sold' || item.stock <= 0 ? (
            <span className="text-xs font-medium text-[#63615C] whitespace-nowrap shrink-0">
              Sold Out
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onQuickAdd(item, defaultSize)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#111315] bg-[#F2F3F5] hover:bg-[#111315] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add ({defaultSize})</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

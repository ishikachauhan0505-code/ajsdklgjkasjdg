import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  APPAREL_CATEGORIES,
  GARMENT_CONDITIONS,
  GARMENT_SIZES,
  validateListingInput,
  type ListingInput,
} from '../lib/validation';
import type {
  ApparelCategory,
  GarmentCondition,
  GarmentSize,
} from '../types/market';
import { GarmentVisual } from './GarmentVisual';

interface SellGarmentModalProps {
  open: boolean;
  isSignedIn: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onCreateListing: (input: ListingInput) => Promise<void>;
}

const SWATCH_PRESETS = [
  { name: 'Charcoal Slate', hex: '#2C2E33' },
  { name: 'Deep Indigo', hex: '#1E2B44' },
  { name: 'Forest Pine', hex: '#1E4635' },
  { name: 'Raw Oatmeal', hex: '#D6CFC2' },
  { name: 'Espresso Leather', hex: '#4A3329' },
  { name: 'Atelier Cobalt', hex: '#253D6B' },
];

export function SellGarmentModal({
  open,
  isSignedIn,
  onClose,
  onSignIn,
  onCreateListing,
}: SellGarmentModalProps) {
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ApparelCategory>('Outerwear');
  const [condition, setCondition] =
    useState<GarmentCondition>('Archival Mint');
  const [price, setPrice] = useState('185');
  const [stock, setStock] = useState('1');
  const [sizes, setSizes] = useState<GarmentSize[]>(['M', 'L']);
  const [colorName, setColorName] = useState('Charcoal Slate');
  const [colorHex, setColorHex] = useState('#2C2E33');
  const [fabric, setFabric] = useState('100% Virgin Wool');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleSize = (size: GarmentSize) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload: ListingInput = {
      title: title.trim(),
      brand: brand.trim(),
      category,
      condition,
      price: Number(price),
      sizes,
      colorName: colorName.trim(),
      colorHex,
      fabric: fabric.trim(),
      description: description.trim(),
      stock: Number.parseInt(stock, 10),
    };

    const validationError = validateListingInput(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await onCreateListing(payload);
      setTitle('');
      setBrand('');
      setDescription('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not publish listing.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sell-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-black/10 rounded-xl max-w-3xl w-full overflow-hidden shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-black/[0.08] flex items-center justify-between">
          <div>
            <h2
              id="sell-modal-title"
              className="font-display text-xl font-semibold text-[#111315]"
            >
              List a Garment on the Market
            </h2>
            <p className="text-xs text-[#63615C] mt-0.5">
              Publish archival, unworn, or studio-made apparel to the live marketplace catalog.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sell garment dialog"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#4B5563] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isSignedIn ? (
          <div className="p-8 text-center space-y-4">
            <h3 className="font-display text-xl font-medium text-[#111315]">
              Sign in to list clothing
            </h3>
            <p className="text-sm text-[#63615C] max-w-md mx-auto">
              Verified seller accounts keep garment provenance, sizing, and inventory accurate across the marketplace.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-6 py-3 text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Live Card Preview */}
            <div className="md:col-span-4 space-y-3">
              <span className="block text-xs font-medium text-[#4B5563]">
                Studio Card Preview
              </span>
              <div className="border border-black/10 rounded-xl overflow-hidden bg-white">
                <div className="aspect-[4/3] bg-[#EEF0F2]">
                  <GarmentVisual
                    title={title || 'Untitled Garment'}
                    brand={brand || 'Atelier'}
                    category={category}
                    colorHex={colorHex}
                    colorName={colorName || 'Custom Shade'}
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#63615C] truncate">
                    {brand || 'Brand'} · {category}
                  </p>
                  <p className="text-sm font-semibold text-[#111315] truncate mt-1">
                    {title || 'Garment Title'}
                  </p>
                  <p className="text-xs text-[#63615C] mt-1 tabular-nums">
                    ${Number(price) > 0 ? Number(price).toLocaleString() : '0'} · {condition}
                  </p>
                </div>
              </div>
            </div>

            {/* Listing Form Fields */}
            <div className="md:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sell-title" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Garment Title
                  </label>
                  <input
                    id="sell-title"
                    type="text"
                    required
                    maxLength={80}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Waxed Cotton Field Jacket"
                    className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
                <div>
                  <label htmlFor="sell-brand" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Brand or Maker
                  </label>
                  <input
                    id="sell-brand"
                    type="text"
                    required
                    maxLength={50}
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Marlow Foundry"
                    className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="sell-category" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Category
                  </label>
                  <select
                    id="sell-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ApparelCategory)}
                    className="w-full px-2.5 py-2 text-sm border border-black/15 rounded-lg bg-white focus:outline-none focus:border-[#1E40AF]"
                  >
                    {APPAREL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sell-condition" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Condition
                  </label>
                  <select
                    id="sell-condition"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as GarmentCondition)}
                    className="w-full px-2.5 py-2 text-sm border border-black/15 rounded-lg bg-white focus:outline-none focus:border-[#1E40AF]"
                  >
                    {GARMENT_CONDITIONS.map((cond) => (
                      <option key={cond} value={cond}>
                        {cond}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sell-price" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Price (USD)
                  </label>
                  <input
                    id="sell-price"
                    type="number"
                    min={1}
                    max={25000}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg tabular-nums focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>

                <div>
                  <label htmlFor="sell-stock" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Quantity
                  </label>
                  <input
                    id="sell-stock"
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg tabular-nums focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#4B5563] mb-1.5">
                  Available Sizes
                </span>
                <div className="flex flex-wrap gap-2">
                  {GARMENT_SIZES.map((s) => {
                    const selected = sizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(s)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#4B5563] border-black/15 hover:border-black/40'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sell-color" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Colorway &amp; Swatch
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="sell-color"
                      type="text"
                      required
                      maxLength={40}
                      value={colorName}
                      onChange={(e) => setColorName(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                    <div className="flex items-center gap-1">
                      {SWATCH_PRESETS.map((preset) => (
                        <button
                          key={preset.hex}
                          type="button"
                          title={preset.name}
                          aria-label={`Select ${preset.name}`}
                          onClick={() => {
                            setColorHex(preset.hex);
                            setColorName(preset.name);
                          }}
                          className={`w-6 h-6 rounded-full border cursor-pointer ${
                            colorHex === preset.hex
                              ? 'ring-2 ring-offset-1 ring-[#111315] border-black/30'
                              : 'border-black/20'
                          }`}
                          style={{ backgroundColor: preset.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="sell-fabric" className="block text-xs font-medium text-[#4B5563] mb-1">
                    Fabric Composition
                  </label>
                  <input
                    id="sell-fabric"
                    type="text"
                    required
                    maxLength={80}
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    placeholder="100% Organic Cotton Canvas"
                    className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sell-desc" className="block text-xs font-medium text-[#4B5563] mb-1">
                  Fit &amp; Condition Notes
                </label>
                <textarea
                  id="sell-desc"
                  required
                  rows={3}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe measurements, weave weight, and garment wear history..."
                  className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#4B5563] hover:text-[#111315] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 min-h-[42px] text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Publishing...' : 'Publish Listing'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

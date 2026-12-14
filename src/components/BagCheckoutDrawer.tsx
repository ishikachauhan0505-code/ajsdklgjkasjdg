import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { validateCheckoutInput } from '../lib/validation';
import type { CartItem, OrderRecord, PaymentMethod } from '../types/market';
import { GarmentVisual } from './GarmentVisual';

interface BagCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  isSignedIn: boolean;
  defaultCustomerName: string;
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onSignIn: () => Promise<void>;
  onPlaceOrder: (payload: {
    customerName: string;
    phone: string;
    address: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
  }) => Promise<OrderRecord>;
}

const FREE_SHIPPING_THRESHOLD = 250;
const STANDARD_SHIPPING_FEE = 12;

export function BagCheckoutDrawer({
  open,
  items,
  isSignedIn,
  defaultCustomerName,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSignIn,
  onPlaceOrder,
}: BagCheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState(defaultCustomerName);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null,
  );

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0,
  );
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isSignedIn) {
      setFormError('Sign in with Google to place and track your order.');
      return;
    }

    const effectiveName = customerName.trim() || defaultCustomerName.trim();
    const validationError = validateCheckoutInput({
      customerName: effectiveName,
      phone,
      address,
      postalCode,
      paymentMethod,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        customerName: effectiveName,
        phone: phone.trim(),
        address: address.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
      });
      setConfirmedOrder(order);
      setPhone('');
      setAddress('');
      setPostalCode('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit order. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-black/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-black/[0.08] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#111315]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#111315]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#4B5563] hover:bg-black/5 hover:text-[#111315] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {confirmedOrder ? (
            <div className="bg-[#F8FAFC] border border-black/10 rounded-xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-[#14532D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#14532D] font-semibold">
                    Order Confirmed
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#111315] mt-1">
                    Order {confirmedOrder.orderNumber} Confirmed — Preparing Shipment
                  </h3>
                </div>
              </div>

              <dl className="pt-4 border-t border-black/[0.08] space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Recipient</dt>
                  <dd className="font-medium text-[#111315] text-right">
                    {confirmedOrder.customerName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Delivery</dt>
                  <dd className="font-medium text-[#111315] text-right">
                    {confirmedOrder.address}, {confirmedOrder.postalCode}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Payment</dt>
                  <dd className="font-medium text-[#111315]">
                    {confirmedOrder.paymentMethod}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#63615C]">Items</dt>
                  <dd className="font-medium text-[#111315] text-right">
                    {confirmedOrder.itemsSummary}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-black/[0.08] text-base">
                  <dt className="font-semibold text-[#111315]">Total Paid / Due</dt>
                  <dd className="font-semibold text-[#111315] tabular-nums">
                    ${confirmedOrder.total.toLocaleString()}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full py-3 text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-xl font-medium text-[#111315]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#63615C] mt-2">
                Add garments from the collection to review sizing, shipping, and checkout.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Free shipping notice */}
              <div className="px-4 py-3 bg-[#F2F3F5] rounded-lg text-xs text-[#111315] flex items-center justify-between gap-3">
                <span>
                  {remainingForFreeShipping === 0
                    ? 'Complimentary insured shipping unlocked.'
                    : `Add $${remainingForFreeShipping.toLocaleString()} more for complimentary shipping ($250 threshold).`}
                </span>
                <span className="font-medium tabular-nums shrink-0">
                  {shippingFee === 0 ? 'Free' : `$${shippingFee}`}
                </span>
              </div>

              {/* Itemized List */}
              <ul className="divide-y divide-black/[0.08]">
                {items.map((entry) => (
                  <li key={entry.cartKey} className="py-4 flex gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#EEF0F2] shrink-0 border border-black/[0.06]">
                      <GarmentVisual
                        imageUrl={entry.item.imageUrl}
                        title={entry.item.title}
                        brand={entry.item.brand}
                        category={entry.item.category}
                        colorHex={entry.item.colorHex}
                        colorName={entry.item.colorName}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-[#63615C] uppercase tracking-wider truncate">
                            {entry.item.brand}
                          </p>
                          <h3 className="text-sm font-semibold text-[#111315] truncate">
                            {entry.item.title}
                          </h3>
                          <p className="text-xs text-[#63615C] mt-0.5">
                            Size {entry.size} · {entry.item.colorName}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#111315] tabular-nums shrink-0">
                          ${(entry.item.price * entry.quantity).toLocaleString()}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-black/15 rounded-lg">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${entry.item.title}`}
                            onClick={() => onUpdateQuantity(entry.cartKey, -1)}
                            className="w-8 h-8 flex items-center justify-center text-[#111315] hover:bg-black/5 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-medium tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${entry.item.title}`}
                            onClick={() => onUpdateQuantity(entry.cartKey, 1)}
                            className="w-8 h-8 flex items-center justify-center text-[#111315] hover:bg-black/5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.cartKey)}
                          aria-label={`Remove ${entry.item.title}`}
                          className="inline-flex items-center gap-1 text-xs text-[#63615C] hover:text-red-700 cursor-pointer py-1 px-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="pt-4 border-t border-black/[0.08] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#63615C]">Subtotal</span>
                  <span className="font-medium text-[#111315] tabular-nums">
                    ${subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#63615C]">Shipping</span>
                  <span className="font-medium text-[#111315] tabular-nums">
                    {shippingFee === 0 ? 'Complimentary' : `$${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-black/[0.08] text-base font-semibold text-[#111315]">
                  <span>Total</span>
                  <span className="tabular-nums">${total.toLocaleString()}</span>
                </div>
              </div>

              {/* Delivery & Payment Form */}
              <form onSubmit={handleSubmit} className="pt-4 border-t border-black/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#111315]">
                    Delivery &amp; Payment Verification
                  </h3>
                  {!isSignedIn && (
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
                    >
                      Sign in with Google
                    </button>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#4B5563] mb-1.5">
                    Payment Method
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Cash on Delivery', 'Card on File'] as PaymentMethod[]).map(
                      (method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-center cursor-pointer transition-colors ${
                            paymentMethod === method
                              ? 'bg-[#111315] text-white border-[#111315]'
                              : 'bg-white text-[#111315] border-black/15 hover:border-black/40'
                          }`}
                        >
                          {method}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName || defaultCustomerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Avery Chen"
                      className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      maxLength={24}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 415 555 0148"
                      className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Street Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      maxLength={200}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="412 Mercer St, Apt 4B"
                      className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-postal"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Postal Code
                    </label>
                    <input
                      id="checkout-postal"
                      type="text"
                      required
                      maxLength={20}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="10013"
                      className="w-full px-3 py-2 text-sm border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}

                {isSignedIn ? (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 min-h-[44px] text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] disabled:opacity-60 transition-colors cursor-pointer tabular-nums"
                  >
                    {submitting
                      ? 'Confirming Order...'
                      : `Confirm Order — $${total.toLocaleString()}`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="w-full py-3.5 min-h-[44px] text-sm font-medium bg-[#1E40AF] text-white rounded-lg hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                  >
                    Sign in with Google to Place Order
                  </button>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

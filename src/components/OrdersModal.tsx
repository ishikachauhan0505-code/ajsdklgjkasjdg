import { ChevronDown, ChevronUp, Package, X } from 'lucide-react';
import { useState } from 'react';
import type { OrderLineItemRecord, OrderRecord } from '../types/market';

interface OrdersModalProps {
  open: boolean;
  isSignedIn: boolean;
  orders: OrderRecord[];
  loading: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onLoadLineItems: (orderId: string) => Promise<OrderLineItemRecord[]>;
  onCancelOrder: (orderId: string) => Promise<void>;
}

export function OrdersModal({
  open,
  isSignedIn,
  orders,
  loading,
  onClose,
  onSignIn,
  onLoadLineItems,
  onCancelOrder,
}: OrdersModalProps) {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [lineItemsByOrder, setLineItemsByOrder] = useState<
    Record<string, OrderLineItemRecord[]>
  >({});
  const [loadingLinesId, setLoadingLinesId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (!open) return null;

  const toggleExpand = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!lineItemsByOrder[orderId]) {
      setLoadingLinesId(orderId);
      try {
        const items = await onLoadLineItems(orderId);
        setLineItemsByOrder((prev) => ({ ...prev, [orderId]: items }));
      } finally {
        setLoadingLinesId(null);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-black/10 rounded-xl max-w-2xl w-full overflow-hidden shadow-xl my-auto max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-black/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-[#111315]" aria-hidden="true" />
            <h2
              id="orders-modal-title"
              className="font-display text-xl font-semibold text-[#111315]"
            >
              Order History &amp; Receipts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order history"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#4B5563] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!isSignedIn ? (
            <div className="py-10 text-center space-y-4">
              <p className="font-display text-lg font-medium text-[#111315]">
                Sign in to view your orders
              </p>
              <p className="text-sm text-[#63615C] max-w-sm mx-auto">
                Your receipts, shipping tracking, and order status updates are saved privately to your account.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="px-5 py-2.5 text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          ) : loading ? (
            <p className="py-10 text-center text-sm text-[#63615C]">
              Loading your orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-lg font-medium text-[#111315]">
                No orders yet
              </p>
              <p className="text-sm text-[#63615C] mt-1">
                Confirmed garment purchases will appear here with full receipt details.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const expanded = expandedOrderId === order.id;
                const lines = lineItemsByOrder[order.id] ?? [];

                return (
                  <div
                    key={order.id}
                    className="border border-black/10 rounded-xl p-5 bg-[#FAFAFA]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#63615C]">
                          <span className="font-mono-tabular font-medium text-[#111315]">
                            {order.orderNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {new Date(order.createdAtMs).toLocaleDateString()}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-medium ${
                              order.status === 'confirmed'
                                ? 'text-[#14532D]'
                                : 'text-[#63615C]'
                            }`}
                          >
                            {order.status === 'confirmed'
                              ? 'Confirmed — Preparing Shipment'
                              : 'Cancelled'}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#111315] mt-1.5">
                          {order.itemsSummary}
                        </p>
                        <p className="text-xs text-[#63615C] mt-1">
                          Ship to {order.customerName} · {order.address},{' '}
                          {order.postalCode} · {order.paymentMethod}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-semibold text-[#111315] tabular-nums">
                          ${order.total.toLocaleString()}
                        </span>
                        <p className="text-xs text-[#63615C] tabular-nums">
                          {order.itemCount}{' '}
                          {order.itemCount === 1 ? 'garment' : 'garments'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleExpand(order.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#111315] hover:underline cursor-pointer"
                      >
                        {expanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Hide Receipt Details</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>View Receipt Details</span>
                          </>
                        )}
                      </button>

                      {order.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={cancellingId === order.id}
                          onClick={async () => {
                            setCancellingId(order.id);
                            try {
                              await onCancelOrder(order.id);
                            } finally {
                              setCancellingId(null);
                            }
                          }}
                          className="text-xs font-medium text-red-700 hover:underline cursor-pointer disabled:opacity-50"
                        >
                          {cancellingId === order.id
                            ? 'Cancelling...'
                            : 'Cancel Order'}
                        </button>
                      )}
                    </div>

                    {expanded && (
                      <div className="mt-3 pt-3 border-t border-black/[0.06] text-xs space-y-2">
                        {loadingLinesId === order.id ? (
                          <p className="text-[#63615C]">Loading line items...</p>
                        ) : (
                          lines.map((line) => (
                            <div
                              key={line.id}
                              className="flex items-center justify-between gap-4 text-[#4B5563]"
                            >
                              <span>
                                {line.quantity} × {line.title} ({line.brand}, Size{' '}
                                {line.size}, {line.colorName})
                              </span>
                              <span className="font-medium text-[#111315] tabular-nums">
                                ${(line.unitPrice * line.quantity).toLocaleString()}
                              </span>
                            </div>
                          ))
                        )}
                        <div className="pt-2 border-t border-black/[0.06] flex justify-between text-[#63615C]">
                          <span>Shipping</span>
                          <span className="tabular-nums">
                            {order.shippingFee === 0
                              ? 'Complimentary'
                              : `$${order.shippingFee}`}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

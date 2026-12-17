import React from 'react';
import { Edit3, Info, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatInr, SHARED_ACCESSORIES } from '../../data/scooters';
import { scrollToSection } from '../../lib/scroll';
import { useCart } from '../../store/cartStore';
import { OdometerNumber } from '../ui/AnimatedTypography';
import { AtherButton } from '../ui/AtherButton';

export const CartDrawer: React.FC = () => {
  const {
    items,
    totalAmountInr,
    isCartOpen,
    closeCart,
    startEditingCartItem,
    removeConfiguration,
    clearCart,
    openTestRide,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Scooter Configurations"
      className="fixed inset-0 z-[105] flex justify-end bg-black/75"
      onClick={closeCart}
    >
      <div
        className="w-full max-w-md h-full bg-[#101113] border-l border-[#F7F7F2]/15 flex flex-col justify-between p-5 sm:p-6 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F7F7F2]/12">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#B5E61D]" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F7F2]">
                Saved Configurations ({items.length})
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close configurations cart"
              onClick={closeCart}
              className="w-10 h-10 rounded-[4px] border border-[#F7F7F2]/20 bg-[#1B1D20] text-[#F7F7F2] flex items-center justify-center cursor-pointer hover:border-[#B5E61D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 rounded-[6px] border border-[#B5E61D]/30 bg-[#1B1D20] p-3 flex items-start gap-2.5 text-xs text-[#BFC3C7]">
            <Info className="w-4 h-4 text-[#B5E61D] shrink-0 mt-0.5" />
            <span>
              Your cart stores custom scooter configurations locally in your browser for comparison. This is not a confirmed vehicle booking or payment checkout.
            </span>
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#BFC3C7]">
                No configurations saved yet. Open any Ather scooter in the 3D showroom to build your custom spec.
              </p>
              <AtherButton
                variant="primary"
                label="Explore Scooters"
                onClick={() => {
                  closeCart();
                  scrollToSection('scooters');
                }}
              />
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {items.map((item) => {
                const accessoriesList = item.accessoryIds
                  .map((id) => SHARED_ACCESSORIES.find((a) => a.id === id))
                  .filter(Boolean);

                return (
                  <div
                    key={item.cartItemId}
                    className="rounded-[8px] border border-[#F7F7F2]/12 bg-[#1B1D20] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#F7F7F2]">
                          {item.modelName}
                        </h3>
                        <div className="text-xs text-[#BFC3C7]">
                          {item.variantName} · {item.batteryLabel} ({item.idcRangeKm} km IDC)
                        </div>
                      </div>
                      <span
                        className="w-6 h-6 rounded-full border border-white/25 shrink-0"
                        title={item.colourName}
                        style={{ backgroundColor: item.colourHex }}
                      />
                    </div>

                    <div className="text-xs space-y-1 pt-2 border-t border-[#F7F7F2]/10 font-mono-tabular">
                      <div className="flex justify-between text-[#BFC3C7]">
                        <span>Base ({item.colourName})</span>
                        <span>{formatInr(item.basePriceInr)}</span>
                      </div>
                      {item.variantDeltaInr > 0 && (
                        <div className="flex justify-between text-[#BFC3C7]">
                          <span>Variant Pack</span>
                          <span>+{formatInr(item.variantDeltaInr)}</span>
                        </div>
                      )}
                      {item.batteryDeltaInr > 0 && (
                        <div className="flex justify-between text-[#BFC3C7]">
                          <span>Battery Upgrade</span>
                          <span>+{formatInr(item.batteryDeltaInr)}</span>
                        </div>
                      )}
                      {accessoriesList.length > 0 && (
                        <div className="flex justify-between text-[#BFC3C7]">
                          <span>Accessories ({accessoriesList.length})</span>
                          <span>+{formatInr(item.accessoriesTotalInr)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm font-bold text-[#B5E61D] pt-1">
                        <span>Estimated Total</span>
                        <span>{formatInr(item.totalPriceInr)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => startEditingCartItem(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F7F2] hover:text-[#B5E61D] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Configuration</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeConfiguration(item.cartItemId)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#BFC3C7] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="pt-5 mt-6 border-t border-[#F7F7F2]/15 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-wider text-[#BFC3C7]">
                Combined Shortlist Value
              </span>
              <span className="font-display text-3xl font-bold text-[#B5E61D]">
                <OdometerNumber value={totalAmountInr} prefix="₹" />
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <AtherButton
                variant="primary"
                label="Request Test Ride for Shortlist"
                className="w-full"
                onClick={() => {
                  closeCart();
                  openTestRide(items[0].modelId);
                }}
              />
              <div className="flex gap-2">
                <AtherButton
                  variant="dark"
                  label="Continue Exploring"
                  className="flex-1"
                  onClick={() => {
                    closeCart();
                    scrollToSection('scooters');
                  }}
                />
                <button
                  type="button"
                  onClick={clearCart}
                  className="px-4 py-2.5 rounded-[4px] border border-[#F7F7F2]/15 text-xs text-[#BFC3C7] hover:text-red-400 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

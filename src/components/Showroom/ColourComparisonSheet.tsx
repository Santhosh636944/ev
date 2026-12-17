import React from 'react';
import { X } from 'lucide-react';
import { formatInr, SCOOTER_MODELS } from '../../data/scooters';

interface ColourComparisonSheetProps {
  open: boolean;
  onClose: () => void;
  onSelectCombo: (modelId: string, colourId: string) => void;
}

export const ColourComparisonSheet: React.FC<ColourComparisonSheetProps> = ({
  open,
  onClose,
  onSelectCombo,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Official Ather Model and Factory Colour Comparison Sheet"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-5xl rounded-[10px] border border-[#F7F7F2]/15 bg-[#101113] p-5 sm:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F7F7F2]/12">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#B5E61D]">
              Factory Paint Reference
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F7F2] mt-1">
              Valid Model & Colour Matrix
            </h3>
            <p className="text-sm text-[#BFC3C7] mt-1">
              Click any official factory finish below to load it directly onto the 3D showroom floor.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison sheet"
            className="w-10 h-10 rounded-[4px] border border-[#F7F7F2]/20 bg-[#1B1D20] text-[#F7F7F2] hover:border-[#B5E61D] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {SCOOTER_MODELS.map((model) => (
            <div
              key={model.id}
              className="rounded-[8px] border border-[#F7F7F2]/10 bg-[#1B1D20] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-2xl font-bold text-[#F7F7F2]">
                    {model.name}
                  </span>
                  <span className="text-xs text-[#BFC3C7]">
                    {model.category} · {model.colours.length} Official Colours
                  </span>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-[#B5E61D]">
                  From {formatInr(model.startingPriceInr)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {model.colours.map((colour) => (
                  <button
                    key={colour.id}
                    type="button"
                    onClick={() => {
                      onSelectCombo(model.id, colour.id);
                      onClose();
                    }}
                    className="group flex flex-col items-start gap-2 rounded-[6px] border border-[#F7F7F2]/10 bg-[#101113] p-2.5 text-left hover:border-[#B5E61D] transition-colors cursor-pointer"
                  >
                    <div
                      className="w-full h-11 rounded-[4px] border border-white/15 relative overflow-hidden"
                      style={{
                        background: colour.secondaryHex
                          ? `linear-gradient(135deg, ${colour.hex} 62%, ${colour.secondaryHex} 62%)`
                          : colour.hex,
                      }}
                    />
                    <div className="w-full">
                      <div className="text-xs font-semibold text-[#F7F7F2] group-hover:text-[#B5E61D] truncate">
                        {colour.name}
                      </div>
                      <div className="text-[11px] text-[#777D82] capitalize">
                        {colour.finish}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

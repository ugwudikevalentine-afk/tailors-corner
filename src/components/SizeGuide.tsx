import React from 'react';
import { X, Sparkles, CheckCircle2 } from 'lucide-react';
import { DEFAULT_SIZE_CHART } from '../lib/constants';

interface SizeGuideProps {
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
}

export default function SizeGuide({ open, isOpen, onClose }: SizeGuideProps) {
  const isVisible = open ?? isOpen ?? false;

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EADCEC] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#22062C] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
            <h3 className="font-serif text-lg tracking-wide text-[#EAC765]">
              Authoritative Size Guide
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="bg-[#F3EAF6] border border-[#EADCEC] rounded-xl p-3.5 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <p className="text-xs text-[#3E114D] leading-relaxed">
              <strong>All dimensions are in inches (″).</strong> Sizing follows our atelier’s standard UK 6 through 22 specifications. You can customize your Trouser Length on every garment.
            </p>
          </div>

          {/* Size Chart Table */}
          <div className="border border-[#EADCEC] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#3E114D] text-[#EAC765] uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-3.5 font-semibold">UK Size</th>
                    <th className="py-3 px-3.5 font-semibold">Bust (″)</th>
                    <th className="py-3 px-3.5 font-semibold">Waist (″)</th>
                    <th className="py-3 px-3.5 font-semibold">Hip (″)</th>
                    <th className="py-3 px-3.5 font-semibold">Std Length (″)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADCEC] text-[#22062C]">
                  {DEFAULT_SIZE_CHART.map((row, idx) => (
                    <tr
                      key={row.size}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-[#FBF7FD] hover:bg-[#F3EAF6] transition-colors'}
                    >
                      <td className="py-2.5 px-3.5 font-bold text-[#3E114D]">
                        Size {row.size}
                      </td>
                      <td className="py-2.5 px-3.5 text-[#6B5B72]">{row.bust}″</td>
                      <td className="py-2.5 px-3.5 text-[#6B5B72]">{row.waist}″</td>
                      <td className="py-2.5 px-3.5 text-[#6B5B72]">{row.hip}″</td>
                      <td className="py-2.5 px-3.5 text-[#6B5B72]">{row.trouser_length}″</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* How to Measure Quick Guide */}
          <div className="border-t border-[#EADCEC] pt-4 space-y-2">
            <h4 className="text-xs font-semibold text-[#22062C] uppercase tracking-wider">
              Measuring Tips for Tall Frames
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#6B5B72]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span><strong>Waist:</strong> Measure at your narrowest natural waist point.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span><strong>Hip:</strong> Measure around the fullest curve of the buttocks.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span><strong>Lap (Thigh):</strong> Measure around the fullest part of one thigh.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span><strong>Trouser Length:</strong> Measure from waistline down to desired hem.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-[#FBF7FD] border-t border-[#EADCEC] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#3E114D] text-[#EAC765] rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-[#22062C] transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
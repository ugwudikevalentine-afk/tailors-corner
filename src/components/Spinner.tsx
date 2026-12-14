import { Loader2 } from 'lucide-react';
import { classNames } from '../lib/format';

export default function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={classNames('flex items-center justify-center gap-2 py-10 text-pine-600', className)} role="status" aria-live="polite">
      <Loader2 className="h-5 w-5 animate-spin" />
      {label && <span className="text-sm text-stone">{label}</span>}
    </div>
  );
}

export function InlineSpinner({ className }: { className?: string }) {
  return <Loader2 className={classNames('h-4 w-4 animate-spin', className)} aria-hidden />;
}

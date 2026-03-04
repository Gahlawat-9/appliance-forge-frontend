import { ALL_STATUSES, ORDER_STATUS_CONFIG, OrderStatus } from '@/types/manufacturing';
import { Check } from 'lucide-react';

interface StatusTrackerProps {
  currentStatus: OrderStatus;
  compact?: boolean;
}

const StatusTracker = ({ currentStatus, compact }: StatusTrackerProps) => {
  const currentStep = ORDER_STATUS_CONFIG[currentStatus].step;

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        {ALL_STATUSES.map((s, i) => {
          const step = i + 1;
          const done = step <= currentStep;
          const active = step === currentStep;
          return (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                done ? 'bg-primary' : 'bg-border'
              } ${active ? 'bg-primary' : ''}`}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex items-center min-w-[700px]">
        {ALL_STATUSES.map((s, i) => {
          const step = i + 1;
          const done = step < currentStep;
          const active = step === currentStep;
          const config = ORDER_STATUS_CONFIG[s];

          return (
            <div key={s} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                    done
                      ? 'bg-primary text-primary-foreground'
                      : active
                      ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : step}
                </div>
                <span
                  className={`text-[10px] text-center leading-tight max-w-[70px] ${
                    active ? 'font-semibold text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {config.label}
                </span>
              </div>
              {i < ALL_STATUSES.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-1 ${
                    step < currentStep ? 'bg-primary' : 'bg-border'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTracker;

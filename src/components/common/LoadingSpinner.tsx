import { cn } from '@/lib/utils';

type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  fullscreen?: boolean;
  text?: string;
  className?: string;
}

const sizeClasses: Record<SpinnerSize, { spinner: string; text: string }> = {
  sm: {
    spinner: 'w-6 h-6 border-2',
    text: 'text-sm',
  },
  md: {
    spinner: 'w-10 h-10 border-3',
    text: 'text-base',
  },
  lg: {
    spinner: 'w-16 h-16 border-4',
    text: 'text-lg',
  },
  xl: {
    spinner: 'w-24 h-24 border-4',
    text: 'text-xl',
  },
};

export default function LoadingSpinner({
  size = 'md',
  fullscreen = false,
  text,
  className,
}: LoadingSpinnerProps) {
  const sizes = sizeClasses[size];

  const SpinnerContent = () => (
    <div className={cn('flex flex-col items-center justify-center gap-4', className)}>
      <div className="relative">
        <div
          className={cn(
            sizes.spinner,
            'rounded-full border-transparent border-t-primary',
            'animate-spin'
          )}
          style={{ borderStyle: 'solid' }}
        />

        <div
          className={cn(
            'absolute inset-0',
            sizes.spinner,
            'rounded-full border-transparent border-t-primary/30 border-r-primary/30',
            'animate-spin',
            '-z-10'
          )}
          style={{
            borderStyle: 'solid',
            animationDuration: '1.5s',
            animationDirection: 'reverse',
          }}
        />

        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: '0 0 30px rgba(6, 182, 212, 0.3), inset 0 0 30px rgba(6, 182, 212, 0.1)',
            animation: 'pulse 2s ease-in-out infinite',
          }}
        />

        <div
          className={cn(
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
            'w-2 h-2 rounded-full bg-primary',
            'animate-pulse'
          )}
          style={{
            boxShadow: '0 0 10px rgba(6, 182, 212, 0.8), 0 0 20px rgba(6, 182, 212, 0.4)',
          }}
        />
      </div>

      <div className="relative">
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-primary"
              style={{
                animation: 'bounce 1.4s ease-in-out infinite',
                animationDelay: `${i * 0.1}s`,
                boxShadow: '0 0 8px rgba(6, 182, 212, 0.6)',
              }}
            />
          ))}
        </div>
      </div>

      {text && (
        <p
          className={cn(
            sizes.text,
            'text-text-secondary font-medium tracking-wide',
            'animate-pulse'
          )}
        >
          {text}
        </p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm">
        <div className="absolute inset-0 bg-grid opacity-20" />

        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 20% 20%, rgba(6, 182, 212, 0.1) 0%, transparent 40%),
              radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.05) 0%, transparent 40%)
            `,
          }}
        />

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            className={cn(
              sizes.spinner,
              'rounded-full border-transparent border-t-primary/20 border-r-primary/10',
              'absolute',
              '-inset-8'
            )}
            style={{
              borderStyle: 'solid',
              animation: 'spin 3s linear infinite',
            }}
          />
          <div
            className={cn(
              'rounded-full border-transparent border-t-primary/10 border-r-primary/5',
              'absolute',
              '-inset-16'
            )}
            style={{
              borderStyle: 'solid',
              borderWidth: '1px',
              animation: 'spin 4s linear infinite reverse',
              width: `calc(100% + 8rem)`,
              height: `calc(100% + 8rem)`,
              top: '-4rem',
              left: '-4rem',
            }}
          />
        </div>

        <SpinnerContent />

        <style>{`
          @keyframes bounce {
            0%, 80%, 100% {
              transform: scale(0.6);
              opacity: 0.5;
            }
            40% {
              transform: scale(1.2);
              opacity: 1;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <SpinnerContent />
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0.6);
            opacity: 0.5;
          }
          40% {
            transform: scale(1.2);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}

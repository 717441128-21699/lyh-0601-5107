import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

interface EmptyProps {
  message?: string;
}

export default function Empty({ message = '暂无数据' }: EmptyProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 text-center')}>
      <Inbox className="w-16 h-16 text-text-muted/30 mb-4" />
      <p className="text-text-secondary">{message}</p>
    </div>
  );
}

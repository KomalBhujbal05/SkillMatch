import { CircleAlert, RotateCw } from 'lucide-react';
export default function ErrorBanner({ title, message, onRetry, disabled }: {
  title: string; message: string; onRetry: () => void; disabled?: boolean;
}) {
  return <div className="error-banner">
    <div role="alert"><CircleAlert size={21} aria-hidden="true" /><div><strong>{title}</strong><p>{message}</p></div></div>
    <button className="button secondary" onClick={onRetry} disabled={disabled}><RotateCw size={16} /> Retry</button>
  </div>;
}

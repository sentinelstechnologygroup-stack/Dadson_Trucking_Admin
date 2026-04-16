import { usePermission } from '@/components/auth/usePermission';
import { Lock } from 'lucide-react';

/**
 * PermissionGate - Conditionally renders content based on user permission
 * @param {string} permission - Permission key
 * @param {React.ReactNode} children - Content to render if permitted
 * @param {React.ReactNode} fallback - Content to render if not permitted (optional)
 */
export default function PermissionGate({ permission, children, fallback = null }) {
  const { allowed, loading } = usePermission(permission);

  if (loading) {
    return null;
  }

  if (!allowed) {
    return fallback || null;
  }

  return children;
}

/**
 * PermissionButton - Button that's disabled if user lacks permission
 * @param {string} permission - Permission key
 * @param {string} className - Button class name
 * @param {React.ReactNode} children - Button content
 * @param {function} onClick - Click handler
 * @param {object} props - Additional button props
 */
export function PermissionButton({ permission, className, children, onClick, ...props }) {
  const { allowed, loading } = usePermission(permission);

  return (
    <button
      onClick={onClick}
      disabled={!allowed || loading}
      className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      title={!allowed && !loading ? 'You do not have permission to perform this action' : ''}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * PermissionTooltip - Shows lock icon with tooltip if no permission
 * @param {string} permission - Permission key
 * @param {React.ReactNode} children - Content to wrap
 */
export function PermissionTooltip({ permission, children }) {
  const { allowed, loading } = usePermission(permission);

  if (loading) {
    return children;
  }

  if (!allowed) {
    return (
      <div className="relative group inline-block">
        {children}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
          Insufficient permissions
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
        </div>
        <Lock className="absolute top-1 right-1 w-3 h-3 text-red-500" />
      </div>
    );
  }

  return children;
}
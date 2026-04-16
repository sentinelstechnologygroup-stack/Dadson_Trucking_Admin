// src/components/auth/usePermission.jsx
import { useEffect, useState } from "react";
import { canAccessPage, hasPermission } from "@/components/auth/permissions";
import { getCurrentSessionUser } from "@/repositories/fleetops/sessionRepository";

export function usePermission(permission) {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function check() {
      try {
        const user = await getCurrentSessionUser();
        const role = user?.role || "read_only";
        if (mounted) setAllowed(hasPermission(role, permission));
      } catch {
        if (mounted) setAllowed(false);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    check();
    return () => { mounted = false; };
  }, [permission]);

  return { allowed, loading };
}

export function useCanAccessPage(page) {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function check() {
      try {
        const user = await getCurrentSessionUser();
        const role = user?.role || "read_only";
        if (mounted) setAllowed(canAccessPage(role, page));
      } catch {
        if (mounted) setAllowed(false);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    check();
    return () => { mounted = false; };
  }, [page]);

  return { allowed, loading };
}

import { useEffect, useRef } from 'react';
import { useVenueStore } from '../store/useVenueStore';
import { useAuthStore } from '../store/useAuthStore';

export const useRealTimeData = (enabled: boolean = true) => {
  const user = useAuthStore(state => state.user);
  const { updateRealTimeData, fetchVenues } = useVenueStore();
  const intervalRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!user || !enabled) return;

    if (!initializedRef.current) {
      fetchVenues(user);
      initializedRef.current = true;
    }

    intervalRef.current = window.setInterval(() => {
      updateRealTimeData();
    }, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [user, enabled, fetchVenues, updateRealTimeData]);

  return {
    isLive: enabled && !!user,
  };
};

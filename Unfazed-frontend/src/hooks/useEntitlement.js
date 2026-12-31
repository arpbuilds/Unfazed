import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const useEntitlement = () => {
  const [tier, setTier] = useState("free");
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadEntitlements = async () => {
      try {
        const { data } = await axiosInstance.get("/therapists/entitlements");
        if (mounted) {
          setTier(data.tier || "free");
          setConfig(data.config || null);
        }
      } catch {
        // Fallback to restricted defaults if request fails
        if (mounted) setConfig(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadEntitlements();
    return () => {
      mounted = false;
    };
  }, []);

  const canUse = (featureKey) => {
    if (!config?.features) return false;
    return Boolean(config.features[featureKey]);
  };

  return { tier, config, loading, canUse };
};

export default useEntitlement;

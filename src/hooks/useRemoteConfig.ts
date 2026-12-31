import { useState, useEffect } from 'react';
import { fetchAndActivate, getValue } from 'firebase/remote-config';
import { remoteConfig } from '../lib/firebase';

export function useRemoteConfig() {
  const [config, setConfig] = useState({
    showMaintenance: false,
    accentColor: '#FFC107',
    welcomeMessage: 'Welcome to Bauhaus Lab'
  });

  useEffect(() => {
    if (!remoteConfig) return;
    const rc = remoteConfig;
    const loadConfig = async () => {
      try {
        await fetchAndActivate(rc);
        setConfig({
          showMaintenance: getValue(rc, 'show_maintenance_mode').asBoolean(),
          accentColor: getValue(rc, 'theme_accent_color').asString(),
          welcomeMessage: getValue(rc, 'welcome_message').asString(),
        });
      } catch (err) {
        console.error("Remote Config fetch failed", err);
      }
    };
    loadConfig();
  }, []);

  return config;
}

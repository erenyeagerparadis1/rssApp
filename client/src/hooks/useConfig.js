import { useConfig } from '../contexts/ConfigContext';

export function useConfigHook() {
  return useConfig();
}

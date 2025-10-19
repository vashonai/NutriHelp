// Force light mode only - ignore system preference
export function useColorScheme() {
  return 'light' as const;
}

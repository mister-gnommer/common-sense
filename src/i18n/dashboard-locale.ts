export function selectDashboardLocale(locales: readonly { languageCode: string | null }[]) {
  return locales[0]?.languageCode === 'pl' ? 'pl' : 'en';
}

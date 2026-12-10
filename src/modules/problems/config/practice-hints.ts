// Keep the index small. Only the opened practice panel loads the localized text.
export const practiceHintIds = new Set<number>([
  1, 2, 4, 5, 6, 8, 10, 11, 12, 13, 14, 15, 16, 18, 22, 23, 26, 29, 30, 33, 37, 40, 41, 54, 58, 68,
  71, 73, 78, 80, 85, 86, 94, 119, 128, 138, 187, 190, 197, 255, 285, 411, 418, 434, 435, 478, 485,
  592, 624, 626, 649, 686, 698, 710, 747, 777, 813, 815, 820, 850, 867, 891, 912, 920, 943, 964,
  1005, 1233, 1328, 1331, 1393, 1519, 1544, 1679, 1688, 1690, 1693, 1696, 1767, 1797, 1829, 1842,
  2103, 2128, 2150, 2185, 2200, 2262, 2316, 2322, 2326, 2328, 2360, 2361, 2366, 2381, 2391, 2403,
  2410,
]);

export function practiceHintLocale(language: string) {
  const code = language.split(/[-_]/)[0].toLowerCase();
  return code === 'uz' || code === 'ru' ? code : 'en';
}

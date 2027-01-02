/** 숫자만 남겨 YYYY.MM.DD 로 나눈다 */
export function formatDateInput(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 8)
    .replace(/^(\d{4})(\d)/, '$1.$2')
    .replace(/^(\d{4}\.\d{2})(\d)/, '$1.$2');
}

/** 숫자만 남겨 HH:MM 으로 나눈다 */
export function formatTimeInput(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 4)
    .replace(/^(\d{2})(\d)/, '$1:$2');
}

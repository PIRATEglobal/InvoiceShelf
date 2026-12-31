// Same structure and ISO 13616 checksum as E-Invoicing. No account ownership check.
export function validAccount(value) {
  if (typeof value !== 'string') return false
  const iban = value.replace(/\s/g, '').toUpperCase()
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban)) return false
  if (iban.startsWith('DE') && !/^DE\d{20}$/.test(iban)) return false
  let remainder = 0
  for (const char of iban.slice(4) + iban.slice(0, 4)) {
    const n = parseInt(char, 36)
    remainder = (remainder * (n < 10 ? 10 : 100) + n) % 97
  }
  return remainder === 1
}

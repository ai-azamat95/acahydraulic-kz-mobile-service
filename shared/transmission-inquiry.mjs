// Keep the same buyer-facing draft on the brand header and catalog fallback.
// Only copy technical-looking single-token references, not arbitrary search text.
export function usesTransmissionInquiry(slug) {
  return slug === 'dana-spicer' || slug === 'carraro';
}

export function transmissionPartReference(value) {
  const reference = (value ?? '').trim();
  if (!reference || reference.length > 64 || !/^[\p{L}\d][\p{L}\d._/-]*$/u.test(reference) || !/\d/.test(reference)) return '';
  if (/^(?:https?|www)[.:/]/i.test(reference)) return '';
  // Long unbroken digit strings may be telephone or identity numbers.
  if (/\d{10,}/.test(reference)) return '';
  const digits = reference.replace(/\D/g, '');
  const isDottedDanaReference = /^\d{3}\.\d{2}\.\d{3}\.\d{2}$/.test(reference);
  if (digits.length >= 10 && /^[\d._/-]+$/.test(reference) && !isDottedDanaReference) return '';
  if (/^[A-HJ-NPR-Z0-9]{17}$/i.test(reference)) return '';
  return reference;
}

export function transmissionInquiryMessage(brandName, canonicalPath, submittedQuery) {
  const reference = transmissionPartReference(submittedQuery);
  return [
    `Здравствуйте! Нужен подбор ${brandName}.`,
    `Артикул / модель: ${reference || 'уточню в чате'}`,
    'Модель техники: уточню в чате.',
    'Город: уточню в чате.',
    'Фото шильдика моста / КПП отправлю, если есть.',
    `Страница: https://acahydraulic.kz${canonicalPath}`,
  ].join('\n');
}

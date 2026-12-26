// Pure logic, no DOM, so it can be tested in Node.

/**
 * Split a bill including tip.
 * The per-person share is rounded UP to the nearest 0.01 so the total is always covered.
 */
export function splitBill(amount, tipPercent, people) {
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError('סכום לא תקין');
  if (!Number.isFinite(tipPercent) || tipPercent < 0 || tipPercent > 100) throw new RangeError('טיפ לא תקין');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('מספר סועדים לא תקין');

  // Work in whole cents to avoid floating point errors.
  const totalCents = Math.round(Math.round(amount * 100) * (100 + tipPercent) / 100);
  return {
    total: totalCents / 100,
    perPerson: Math.floor(totalCents / people) / 100,
  };
}

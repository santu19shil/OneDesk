// Keep the text while editing. An empty field is invalid, never an implicit zero.
export function numberDraft(value: string): number {
  return value.trim() === "" ? NaN : Number(value);
}

export function validIntegerDraft(value: string, min: number, max: number) {
  const number = numberDraft(value);
  return Number.isInteger(number) && number >= min && number <= max;
}

/** Returns a clean question array, or null if the model output is unusable. */
export function parseQuiz(text) {
  let data;
  try {
    data = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
  } catch {
    return null;
  }
  const list = data?.questions;
  if (!Array.isArray(list) || list.length === 0 || list.length > 10) return null;

  const isText = (value) => typeof value === 'string' && value.trim().length > 0;
  const valid = list.every(
    (item) =>
      isText(item?.q) &&
      isText(item.why) &&
      Array.isArray(item.options) &&
      item.options.length >= 2 &&
      item.options.length <= 6 &&
      item.options.every(isText) &&
      new Set(item.options).size === item.options.length &&
      Number.isInteger(item.answer) &&
      item.answer >= 0 &&
      item.answer < item.options.length,
  );
  return valid ? list.map(({ q, options, answer, why }) => ({ q, options, answer, why })) : null;
}

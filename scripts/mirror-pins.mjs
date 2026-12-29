/**
 * Fields a maintainer annotated with a comment inside a mirror entry are
 * live-verified corrections to models.dev, so a resync keeps them verbatim.
 */

const FIELD = /^ {6}([a-z_]+): /;
const COMMENT = /^ {6}\/\//;

/** Maps each comment-annotated field of a mirror entry to its comment and field lines. */
export function pinnedFields(raw) {
  const pins = new Map();
  let comments = [];
  for (const line of raw.split("\n")) {
    if (COMMENT.test(line)) {
      comments.push(line);
      continue;
    }
    const key = FIELD.exec(line)?.[1];
    if (key && comments.length) pins.set(key, [...comments, line]);
    comments = [];
  }
  return pins;
}

/** Carries the pinned fields of `raw` into a freshly serialized entry; lists the ones that differ upstream. */
export function applyPins(raw, fresh) {
  const pins = pinnedFields(raw);
  const overridden = [];
  const lines = fresh.split("\n").flatMap((line) => {
    const key = FIELD.exec(line)?.[1];
    const pin = key && pins.get(key);
    if (!pin) return [line];
    pins.delete(key);
    if (pin.at(-1) !== line) overridden.push(key);
    return pin;
  });
  // Pinned fields upstream no longer publishes go before the closing brace.
  const close = lines.lastIndexOf("    },");
  lines.splice(close, 0, ...[...pins.values()].flat());
  overridden.push(...pins.keys());
  return { text: lines.join("\n"), overridden };
}

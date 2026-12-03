// Keys worth translating: drop SQL and AI prompt text (server-side strings the UI never shows).
export function uiKey(key, files) {
  if (/\b(SELECT|INSERT INTO|DELETE FROM|json_extract|CREATE TABLE)\b|UPDATE \w+ SET/.test(key)) return false;
  const serverOnly = files.every((f) => f.startsWith('src/'));
  if (!serverOnly) return true;
  if (/당신은|(?<!주)세요\.?$|하세요|마세요|취급하|형식\(|JSON|schema/i.test(key)) return false;
  if (files.every((f) => /src\/rpc\/(ai|product|present|opportunity|suggestions)\.js|src\/mail\.js/.test(f)) && !/(요\.|요$|어요|해요)/.test(key)) return false;
  return true;
}

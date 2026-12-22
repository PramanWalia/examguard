// Local lists only. Keep server-side pagination and access rules intact.
const normalize = (value) => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();

const nearWord = (word, query) => {
  if (query.length < 4 || Math.abs(word.length - query.length) > 1) return false;
  let i = 0;
  while (i < word.length && word[i] === query[i]) i++;
  if (word.length !== query.length) {
    return word.length > query.length
      ? word.slice(i + 1) === query.slice(i)
      : word.slice(i) === query.slice(i + 1);
  }
  return word.slice(i + 1) === query.slice(i + 1) ||
    (word[i] === query[i + 1] && word[i + 1] === query[i] && word.slice(i + 2) === query.slice(i + 2));
};

export const matchesSearch = (text, query) => {
  const title = normalize(text);
  const words = title.split(/[^\p{L}\p{N}]+/u);
  return normalize(query).split(/\s+/).every((term) =>
    title.includes(term) || words.some((word) => nearWord(word, term)),
  );
};

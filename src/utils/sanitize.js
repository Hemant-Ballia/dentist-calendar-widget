function removeControlCharacters(value) {
  return Array.from(value)
    .map((character) => {
      const code = character.charCodeAt(0);

      const isControlCharacter =
        code < 32 || (code >= 127 && code <= 159);

      return isControlCharacter ? " " : character;
    })
    .join("");
}

export function sanitizeText(value, maxLength) {
  if (typeof value !== "string") {
    return "";
  }

  const cleanText = removeControlCharacters(value)
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (Number.isInteger(maxLength) && maxLength > 0) {
    return cleanText.slice(0, maxLength);
  }

  return cleanText;
}
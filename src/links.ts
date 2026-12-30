export const xDraftUrl = (text: string): string =>
  `https://x.com/intent/post?text=${encodeURIComponent(text)}`;

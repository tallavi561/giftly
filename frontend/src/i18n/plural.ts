/** "1 day", "2 days". For English nouns that only take an s. */
export function plural(count: number, noun: string): string {
  return `${count} ${count === 1 ? noun : `${noun}s`}`;
}

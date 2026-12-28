/**
 * A title as its author typed it, with the spaces French puts before « ? »,
 * « ! », « : » and « ; » made unbreakable, so the mark never starts a line.
 */
export function keptTogether(title: string): string {
  return title.replace(/ (?=[?!:;»])/g, "\u00a0").replace(/« /g, "«\u00a0");
}

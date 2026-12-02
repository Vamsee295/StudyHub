// Number and plural formatting shared by every lab, so "1 hit", "1 subnet" and 1,000,000 read the same everywhere
// whatever the visitor's locale.
const US = new Intl.NumberFormat("en-US");
export const num = (n: number) => US.format(n);
export const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;

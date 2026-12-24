// The ₦ glyph (U+20A6) isn't in the WinAnsi encoding react-pdf's built-in
// Helvetica/Times/Courier fonts use, so it renders as mangled characters
// instead of being silently dropped — "NGN " is the safe, universally
// understood alternative for every PDF document in this project.
export function formatNaira(amount: number): string {
  return `NGN ${amount.toLocaleString()}`;
}

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

function threeDigitsToWords(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10].toLowerCase()}` : ""));
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(" ");
}

// Naira amount → English words, for the printed fees receipt — e.g.
// 125000.5 -> "One Hundred and Twenty-five Thousand Naira, Fifty Kobo Only".
// Caps out at trillions, which is far beyond any school fee amount.
export function nairaAmountInWords(amount: number): string {
  const naira = Math.floor(amount);
  const kobo = Math.round((amount - naira) * 100);

  if (naira === 0 && kobo === 0) return "Zero Naira Only";

  const scales: [number, string][] = [
    [1_000_000_000_000, "Trillion"],
    [1_000_000_000, "Billion"],
    [1_000_000, "Million"],
    [1_000, "Thousand"],
  ];

  let remaining = naira;
  const words: string[] = [];
  for (const [value, label] of scales) {
    if (remaining >= value) {
      const count = Math.floor(remaining / value);
      words.push(`${threeDigitsToWords(count)} ${label}`);
      remaining %= value;
    }
  }
  if (remaining > 0) words.push(threeDigitsToWords(remaining));

  let result = naira > 0 ? `${words.join(", ")} Naira` : "";
  if (kobo > 0) {
    result += `${result ? ", " : ""}${threeDigitsToWords(kobo)} Kobo`;
  }
  return `${result} Only`;
}

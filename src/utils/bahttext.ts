/**
 * Converts a number into Thai Baht Text (e.g., 150.50 -> หนึ่งร้อยห้าสิบบาทห้าสิบสตางค์)
 */
export function bahttext(num: number): string {
  if (isNaN(num) || num === null || num === undefined) {
    return 'ศูนย์บาทถ้วน';
  }

  // Round to 2 decimal places to avoid floating point issues
  const rounded = Math.round(num * 100) / 100;
  const parts = rounded.toString().split('.');
  const integerPart = parseInt(parts[0], 10);
  const decimalPart = parts[1] ? parseInt(parts[1].slice(0, 2).padEnd(2, '0'), 10) : 0;

  if (integerPart === 0 && decimalPart === 0) {
    return 'ศูนย์บาทถ้วน';
  }

  let bahtText = '';
  if (integerPart > 0) {
    bahtText = convertSegment(integerPart) + 'บาท';
  }

  let satangText = '';
  if (decimalPart > 0) {
    satangText = convertSegment(decimalPart) + 'สตางค์';
  } else {
    satangText = 'ถ้วน';
  }

  if (integerPart === 0 && decimalPart > 0) {
    return satangText; // Just satang text, e.g. "ยี่สิบห้าสตางค์"
  }

  return bahtText + satangText;
}

function convertSegment(num: number): string {
  const THAI_NUMBERS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const THAI_UNITS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

  if (num === 0) return THAI_NUMBERS[0];

  let str = num.toString();
  let len = str.length;
  let text = '';

  // Handle numbers larger than 10 million (million segments recursively)
  if (len > 7) {
    const millionPart = parseInt(str.slice(0, len - 6), 10);
    const restPart = parseInt(str.slice(len - 6), 10);
    text = convertSegment(millionPart) + 'ล้าน';
    if (restPart > 0) {
      text += convertSegment(restPart);
    }
    return text;
  }

  for (let i = 0; i < len; i++) {
    const digit = parseInt(str[i], 10);
    const position = len - 1 - i;

    if (digit !== 0) {
      let digitText = THAI_NUMBERS[digit];
      let unitText = THAI_UNITS[position];

      // Handle tens position "สิบ" rules
      if (position === 1) {
        if (digit === 1) {
          digitText = ''; // "สิบ" instead of "หนึ่งสิบ"
        } else if (digit === 2) {
          digitText = 'ยี่'; // "ยี่สิบ" instead of "สองสิบ"
        }
      }

      // Handle units position "เอ็ด" rules
      if (position === 0 && len > 1 && digit === 1) {
        // If previous digit is not zero (like in 10, 20, 30... wait, 10 is สิบ, not สิบเอ็ด. 11 is สิบเอ็ด. 21 is ยี่สิบเอ็ด.
        // If it's unit position and there's a tens position (or larger), and digit is 1:
        // Wait, what about 1,000,001? It's ล้านเอ็ด. Yes!
        // So if len > 1 and digit is 1, and the unit position is reached, it becomes "เอ็ด"
        // Wait, what about 10? In 10, unit digit is 0, so it won't enter here anyway.
        // What about 101? ร้อยเอ็ด (one hundred and one). Correct!
        digitText = 'เอ็ด';
      }

      text += digitText + unitText;
    }
  }

  return text;
}
export default bahttext;

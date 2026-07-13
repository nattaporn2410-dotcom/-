/**
 * Utility to generate a highly realistic Thai Bank slip on an HTML canvas
 * and export it as a base64 PNG data URL.
 * This allows users to test the AI slip verification with customized data
 * right inside the AI Studio sandbox!
 */

export interface MockSlipOptions {
  bank: 'ttb' | 'KBank' | 'SCB' | 'BBL' | 'KTB';
  amount: number;
  senderName: string;
  dateTime: string; // "YYYY-MM-DDTHH:MM"
  txRef?: string;
}

export function generateMockSlip(options: MockSlipOptions): string {
  // We'll create a canvas dynamically in memory.
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const { bank, amount, senderName, dateTime, txRef = generateTxRef(bank) } = options;

  // Colors & Themes
  let primaryColor = '#005D2E'; // KU green default
  let accentColor = '#E2B231'; // Gold
  let bankThaiName = 'ธนาคารเกษตร';
  let bankEngName = 'KASET BANK';

  if (bank === 'KBank') {
    primaryColor = '#138B42'; // Kasikorn green
    accentColor = '#FFFFFF';
    bankThaiName = 'ธนาคารกสิกรไทย';
    bankEngName = 'KASIKORNBANK';
  } else if (bank === 'SCB') {
    primaryColor = '#4B2282'; // SCB Purple
    accentColor = '#FFD200'; // SCB Yellow
    bankThaiName = 'ธนาคารไทยพาณิชย์';
    bankEngName = 'SIAM COMMERCIAL BANK';
  } else if (bank === 'ttb') {
    primaryColor = '#0050f0'; // ttb blue
    accentColor = '#ff5000'; // ttb orange
    bankThaiName = 'ธนาคารทหารไทยธนชาต';
    bankEngName = 'ttb bank';
  } else if (bank === 'BBL') {
    primaryColor = '#003399'; // Bangkok Bank blue
    accentColor = '#FFFFFF';
    bankThaiName = 'ธนาคารกรุงเทพ';
    bankEngName = 'BANGKOK BANK';
  } else if (bank === 'KTB') {
    primaryColor = '#00A4E4'; // Krungthai light blue
    accentColor = '#FFFFFF';
    bankThaiName = 'ธนาคารกรุงไทย';
    bankEngName = 'KRUNGTHAI BANK';
  }

  // 1. Draw Background
  ctx.fillStyle = '#F4F5F7';
  ctx.fillRect(0, 0, 480, 720);

  // 2. Draw White Slip Card
  ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#FFFFFF';
  
  // Rounded rectangle for the slip
  const rx = 30, ry = 40, rw = 420, rh = 640, radius = 20;
  ctx.beginPath();
  ctx.moveTo(rx + radius, ry);
  ctx.lineTo(rx + rw - radius, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + radius);
  ctx.lineTo(rx + rw, ry + rh - radius);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - radius, ry + rh);
  ctx.lineTo(rx + radius, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - radius);
  ctx.lineTo(rx, ry + radius);
  ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
  ctx.closePath();
  ctx.fill();

  // Reset shadow for text drawing
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  // 3. Draw Bank Header band on the card
  ctx.fillStyle = primaryColor;
  // Fill top portion of card with bank color
  ctx.beginPath();
  ctx.moveTo(rx + radius, ry);
  ctx.lineTo(rx + rw - radius, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + radius);
  ctx.lineTo(rx + rw, ry + 110);
  ctx.lineTo(rx, ry + 110);
  ctx.lineTo(rx, ry + radius);
  ctx.quadraticCurveTo(rx, ry, rx + radius, ry);
  ctx.closePath();
  ctx.fill();

  // Highlight accent bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(rx, ry + 107, rw, 3);

  // Bank Logo design on header
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(70, ry + 50, 25, 0, Math.PI * 2);
  ctx.fill();

  // Draw bank symbol inside white circle
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (bank === 'KBank') {
    // Green K
    ctx.moveTo(60, ry + 38);
    ctx.lineTo(60, ry + 62);
    ctx.moveTo(60, ry + 50);
    ctx.lineTo(75, ry + 38);
    ctx.moveTo(60, ry + 50);
    ctx.lineTo(75, ry + 62);
  } else if (bank === 'SCB') {
    // Purple Diamond symbol
    ctx.moveTo(70, ry + 35);
    ctx.lineTo(82, ry + 50);
    ctx.lineTo(70, ry + 65);
    ctx.lineTo(58, ry + 50);
    ctx.closePath();
  } else {
    // Geometric wave
    ctx.arc(70, ry + 50, 12, 0, Math.PI, true);
  }
  ctx.stroke();

  // Bank Names
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px "Inter", sans-serif';
  ctx.fillText(bankThaiName, 110, ry + 45);
  ctx.font = '12px "JetBrains Mono", sans-serif';
  ctx.fillText(bankEngName, 110, ry + 65);

  // 4. Success check badge
  ctx.fillStyle = '#10B981'; // Green
  ctx.beginPath();
  ctx.arc(240, ry + 150, 24, 0, Math.PI * 2);
  ctx.fill();

  // White tick inside check badge
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(230, ry + 150);
  ctx.lineTo(237, ry + 157);
  ctx.lineTo(252, ry + 142);
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 22px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('โอนเงินสำเร็จ', 240, ry + 205);

  // Date and Time
  const dateObj = new Date(dateTime);
  const formattedDate = formatDateThai(dateObj);
  ctx.fillStyle = '#6B7280';
  ctx.font = '14px "Inter", sans-serif';
  ctx.fillText(formattedDate, 240, ry + 230);

  // Divider line
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, ry + 250);
  ctx.lineTo(420, ry + 250);
  ctx.stroke();

  ctx.textAlign = 'left';

  // 5. Transaction Details Block (From -> To)
  // Sender Details
  ctx.fillStyle = '#8B5CF6'; // Purple icon color
  ctx.beginPath();
  ctx.arc(75, ry + 290, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('จาก', 75, ry + 294);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 15px "Inter", sans-serif';
  ctx.fillText(senderName, 105, ry + 290);
  ctx.fillStyle = '#6B7280';
  ctx.font = '13px "Inter", sans-serif';
  ctx.fillText(`${bankThaiName} (โอนเงินผ่านมือถือ)`, 105, ry + 308);

  // Vertical connect line
  ctx.strokeStyle = '#D1D5DB';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(75, ry + 310);
  ctx.lineTo(75, ry + 350);
  ctx.stroke();
  ctx.setLineDash([]); // Reset dash

  // Receiver Details (KU)
  ctx.fillStyle = '#059669'; // Green icon color for receiver
  ctx.beginPath();
  ctx.arc(75, ry + 370, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('เข้า', 75, ry + 374);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 15px "Inter", sans-serif';
  ctx.fillText('ม.เกษตรศาสตร์ (สำนักพัฒนาการเรียนรู้ฯ)', 105, ry + 370);
  ctx.fillStyle = '#6B7280';
  ctx.font = '13px "Inter", sans-serif';
  ctx.fillText('ธนาคารทหารไทยธนชาต เลขที่ xxx-x-x2914-x', 105, ry + 388);

  // Divider line
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, ry + 420);
  ctx.lineTo(420, ry + 420);
  ctx.stroke();

  // 6. Transaction Reference & Fee block
  ctx.fillStyle = '#6B7280';
  ctx.font = '13px "Inter", sans-serif';
  ctx.fillText('เลขที่อ้างอิง', 60, ry + 450);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 13px "JetBrains Mono", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(txRef, 420, ry + 450);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#6B7280';
  ctx.font = '13px "Inter", sans-serif';
  ctx.fillText('ค่าธรรมเนียม', 60, ry + 480);
  ctx.fillStyle = '#10B981'; // Free
  ctx.font = 'bold 13px "Inter", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('0.00 บาท (ฟรี)', 420, ry + 480);

  // 7. Large Amount Display
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6B7280';
  ctx.font = '14px "Inter", sans-serif';
  ctx.fillText('จำนวนเงิน', 60, ry + 525);

  ctx.fillStyle = primaryColor;
  ctx.font = 'bold 32px "Inter", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(amount.toFixed(2), 370, ry + 530);
  ctx.font = 'bold 18px "Inter", sans-serif';
  ctx.fillText('บาท', 415, ry + 528);

  // 8. QR Code representation at bottom
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(190, ry + 560, 100, 70);
  
  // Draw mini simulated QR grid
  ctx.fillStyle = '#111827';
  // Border corners
  ctx.fillRect(200, ry + 570, 10, 10);
  ctx.fillRect(270, ry + 570, 10, 10);
  ctx.fillRect(200, ry + 610, 10, 10);
  // Nested mini boxes
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(203, ry + 573, 4, 4);
  ctx.fillRect(273, ry + 573, 4, 4);
  ctx.fillRect(203, ry + 613, 4, 4);
  // Random small dots
  ctx.fillStyle = '#111827';
  for (let d = 0; d < 20; d++) {
    const rxPos = 215 + Math.floor(Math.random() * 50);
    const ryPos = 570 + Math.floor(Math.random() * 50);
    ctx.fillRect(rxPos, ryPos, 3, 3);
  }

  return canvas.toDataURL('image/png');
}

function generateTxRef(bank: string): string {
  const prefix = bank === 'KBank' ? '016' : bank === 'SCB' ? '021' : '011';
  const timestamp = Date.now().toString().slice(-10);
  const rand = Math.floor(1000 + Math.random() * 9000).toString();
  return `${prefix}${timestamp}${rand}`;
}

function formatDateThai(date: Date): string {
  const MONTHS_THAI = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  const day = date.getDate();
  const month = MONTHS_THAI[date.getMonth()];
  const yearStr = (date.getFullYear() + 543).toString().slice(-2); // Thai Buddhist Era short year
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `${day} ${month} ${yearStr} - ${hours}:${minutes} น.`;
}

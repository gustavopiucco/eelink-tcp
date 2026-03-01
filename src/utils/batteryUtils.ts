export function gpt45BatteryPercentage(mv: number): number {
  const data = [
    0, 1, 2, 3, 4, 5, 6, 8, 10, 12,
    14, 18, 20, 24, 28, 34, 40, 46, 52, 58,
    64, 72, 80, 86, 92, 98, 104, 108, 112, 116,
    120, 124, 126, 130, 134, 138, 140, 144, 146, 150,
    152, 156, 158, 162, 164, 166, 168, 170, 172, 174,
    178, 180, 182, 184, 186, 188, 190, 192, 194, 196,
  ];

  if (mv < 3450) {
    return 0;
  }

  if (mv < 4040) {
    // In JS, we need Math.floor for integer division
    const i = Math.floor((mv - 3450) / 10);
    const r = (mv - 3450) % 10;

    // Weighted average calculation
    return ((data[i] * (10 - r) + data[i + 1] * r) / 2);
  }

  if (mv < 4120) {
    return Math.floor(980 + (mv - 4040) / 4);
  } else {
    return 1000;
  }
}

// const batteryMv = 3800; 
// const percentage = Math.floor(gpt45BatteryPercentage(batteryMv) / 10);

// console.log(`BATTERY:${percentage}%\n`);
export type Sale = { id: string; region: string; item: string; amount: number };

export const sales: Sale[] = [
  { id: "s-1", region: "서울", item: "노트북", amount: -310 },
  { id: "s-2", region: "부산", item: "모니터", amount: -120 },
  { id: "s-3", region: "서울", item: "키보드", amount: -45 },
  { id: "s-4", region: "부산", item: "마우스", amount: -38 },
  { id: "s-5", region: "서울", item: "스피커", amount: -82 },
];

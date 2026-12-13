export type Order = { id: string; customer: string; amount: number };

export const orders: Order[] = [
  { id: "o-1", customer: "한빛상사", amount: 99 },
  { id: "o-2", customer: "푸른무역", amount: 100 },
  { id: "o-3", customer: "새봄유통", amount: 101 },
  { id: "o-4", customer: "가온물산", amount: 250 },
];

export type User = { id: string; name: string; email: string; team: string };

export const users: User[] = [
  { id: "u-1", name: "김하늘", email: "haneul@example.com", team: "디자인" },
  { id: "u-2", name: "이도윤", email: "doyun@example.com", team: "개발" },
  { id: "u-3", name: "박서연", email: "seoyeon@example.com", team: "운영" },
];

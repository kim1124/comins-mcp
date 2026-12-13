export type Employee = {
  id: string;
  name: string;
  department: string;
  position: string;
  office: string;
  phone: string;
  email: string;
  joinedAt: string;
  manager: string;
};

export const employees: Employee[] = [
  { id: "e-1", name: "김하늘", department: "디자인", position: "책임", office: "서울", phone: "1001", email: "haneul@example.com", joinedAt: "2019-03-04", manager: "정민준" },
  { id: "e-2", name: "이도윤", department: "개발", position: "선임", office: "부산", phone: "1002", email: "doyun@example.com", joinedAt: "2021-07-12", manager: "최지우" },
  { id: "e-3", name: "박서연", department: "운영", position: "수석", office: "대전", phone: "1003", email: "seoyeon@example.com", joinedAt: "2016-11-21", manager: "강예준" },
];

import { users } from "./data";

export function App() {
  return (
    <main>
      <h1>사용자 목록</h1>
      <p>전체 {users.length}명</p>
    </main>
  );
}

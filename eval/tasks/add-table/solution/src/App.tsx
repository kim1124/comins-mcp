import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { users, type User } from "./data";

const columns: Array<CominsTableColumn<User>> = [
  { field: "name", label: "이름" },
  { field: "email", label: "이메일" },
  { field: "team", label: "팀" },
];

export function App() {
  return (
    <main>
      <h1>사용자 목록</h1>
      <p>전체 {users.length}명</p>
      <CominsTable columns={columns} data={users} getRowId={(user) => user.id} />
    </main>
  );
}

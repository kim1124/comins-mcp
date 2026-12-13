import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { employees, type Employee } from "./data";

const columns: Array<CominsTableColumn<Employee>> = [
  { field: "name", label: "이름", width: 160, pinned: "left" },
  { field: "department", label: "부서", width: 200 },
  { field: "position", label: "직급", width: 200 },
  { field: "office", label: "근무지", width: 200 },
  { field: "phone", label: "내선", width: 200 },
  { field: "email", label: "이메일", width: 260 },
  { field: "joinedAt", label: "입사일", width: 200 },
  { field: "manager", label: "관리자", width: 200 },
];

export function App() {
  return (
    <main style={{ width: 800 }}>
      <h1>직원</h1>
      <CominsTable columns={columns} data={employees} getRowId={(employee) => employee.id} />
    </main>
  );
}

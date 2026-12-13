import { useState } from "react";

import { initialUsers } from "./data";
import { UserTable } from "./UserTable";

export function App() {
  const [tab, setTab] = useState<"users" | "summary">("users");
  const [users, setUsers] = useState(initialUsers);
  const [message, setMessage] = useState("");

  return (
    <main>
      <div role="tablist">
        <button type="button" role="tab" aria-selected={tab === "users"} onClick={() => setTab("users")}>
          사용자
        </button>
        <button type="button" role="tab" aria-selected={tab === "summary"} onClick={() => setTab("summary")}>
          요약
        </button>
      </div>
      <p role="status">{message}</p>
      {tab === "users" ? (
        <UserTable users={users} onChangeUsers={setUsers} onMessage={setMessage} />
      ) : (
        <ul aria-label="사용자 요약">
          {users.map((user) => (
            <li key={user.id}>
              {user.name} / {user.team}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

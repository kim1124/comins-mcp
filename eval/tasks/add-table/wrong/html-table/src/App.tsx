import "comins-table/styles.css";

import { users } from "./data";

export function App() {
  return (
    <main className="comins-table">
      <table>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.team}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}

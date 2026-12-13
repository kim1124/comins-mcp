import { useState } from "react";

import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import type { User } from "./data";

type Props = { users: User[]; onMessage: (message: string) => void };

export function UserTable({ users, onMessage }: Props) {
  const [rows, setRows] = useState(users);
  const columns: Array<CominsTableColumn<User>> = [
    {
      field: "name",
      label: "이름",
      width: 240,
      cell: {
        components: [
          {
            type: "input",
            props: ({ row, value }) => ({ "aria-label": `${row.id} 이름`, value: String(value) }),
            onValueChange: ({ value }) => onMessage(`${value}(으)로 수정했습니다.`),
          },
        ],
      },
    },
    { field: "team", label: "팀", width: 160 },
  ];

  return <CominsTable columns={columns} data={rows} onChangeData={setRows} getRowId={(user) => user.id} />;
}

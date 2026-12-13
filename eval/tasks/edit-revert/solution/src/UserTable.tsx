import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import type { User } from "./data";

type Props = {
  users: User[];
  onChangeUsers: (update: (previous: User[]) => User[]) => void;
  onMessage: (message: string) => void;
};

export function UserTable({ users, onChangeUsers, onMessage }: Props) {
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
            onValueChange: ({ row, value }) => {
              onChangeUsers((previous) =>
                previous.map((user) => (user.id === row.id ? { ...user, name: value } : user)),
              );
              onMessage(`${value}(으)로 수정했습니다.`);
            },
          },
        ],
      },
    },
    { field: "team", label: "팀", width: 160 },
  ];

  return <CominsTable columns={columns} data={users} getRowId={(user) => user.id} />;
}

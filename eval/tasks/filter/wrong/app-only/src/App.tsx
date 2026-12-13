import { useState } from "react";

import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { orders, type Order } from "./data";

const columns: Array<CominsTableColumn<Order>> = [
  { field: "id", label: "주문 번호", width: 160 },
  { field: "customer", label: "고객", width: 200 },
  { field: "amount", label: "금액", width: 200 },
];

export function App() {
  const [minimum, setMinimum] = useState(0);

  return (
    <main>
      <label>
        금액 초과
        <input type="number" value={minimum} onChange={(event) => setMinimum(Number(event.target.value))} />
      </label>
      <CominsTable
        columns={columns}
        data={orders.filter((order) => order.amount > minimum)}
        getRowId={(order) => order.id}
      />
    </main>
  );
}

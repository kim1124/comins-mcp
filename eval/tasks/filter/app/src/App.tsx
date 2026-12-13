import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { orders, type Order } from "./data";

const columns: Array<CominsTableColumn<Order>> = [
  { field: "id", label: "주문 번호", width: 160 },
  { field: "customer", label: "고객", width: 200 },
  { field: "amount", label: "금액", width: 200 },
];

export function App() {
  return (
    <main>
      <h1>주문</h1>
      <CominsTable columns={columns} data={orders} getRowId={(order) => order.id} />
    </main>
  );
}

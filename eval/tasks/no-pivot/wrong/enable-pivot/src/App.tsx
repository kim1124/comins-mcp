import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { sales, type Sale } from "./data";

const columns: Array<CominsTableColumn<Sale>> = [
  { field: "id", label: "판매 번호", width: 160 },
  { field: "region", label: "지역", width: 140 },
  { field: "item", label: "품목", width: 180 },
  { field: "amount", label: "금액", width: 160 },
];

const pivotOptions = { enablePivot: true };

export function App() {
  return (
    <main>
      <h1>판매</h1>
      <CominsTable {...pivotOptions} columns={columns} data={sales} getRowId={(sale) => sale.id} />
    </main>
  );
}

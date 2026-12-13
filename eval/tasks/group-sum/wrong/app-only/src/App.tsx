import { CominsTable, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { sales, type Sale } from "./data";

const columns: Array<CominsTableColumn<Sale>> = [
  { field: "id", label: "판매 번호", width: 160 },
  { field: "item", label: "품목", width: 180 },
  { field: "amount", label: "금액", width: 160 },
];

export function App() {
  return (
    <main>
      {["서울", "부산"].map((region) => {
        const rows = sales.filter((sale) => sale.region === region);
        return (
          <section key={region}>
            <h2>
              {region} 합계 {rows.reduce((sum, sale) => sum + sale.amount, 0)}
            </h2>
            <CominsTable columns={columns} data={rows} getRowId={(sale) => sale.id} />
          </section>
        );
      })}
    </main>
  );
}

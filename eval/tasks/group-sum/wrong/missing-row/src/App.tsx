import { useState } from "react";

import { CominsTable, type CominsRowId, type CominsTableColumn } from "comins-table";
import "comins-table/styles.css";

import { sales, type Sale } from "./data";

type Region = { id: string; label: string };

const regions: Region[] = [...new Set(sales.map((sale) => sale.region))].map((region) => ({
  id: region,
  label: region,
}));

const columns: Array<CominsTableColumn<Sale>> = [
  { field: "id", label: "판매 번호", width: 160 },
  { field: "region", label: "지역", width: 140 },
  { field: "item", label: "품목", width: 180 },
  { field: "amount", label: "금액", width: 160 },
];

export function App() {
  const [expandedGroupIds, setExpandedGroupIds] = useState<CominsRowId[]>([]);

  return (
    <main>
      <h1>판매</h1>
      <CominsTable
        columns={columns}
        data={sales.slice(0, 4)}
        getRowId={(sale) => sale.id}
        rowGrouping={{
          aggregations: { amount: "sum" },
          expandedGroupIds,
          getGroupId: (region) => region.id,
          getRowGroupId: (sale) => sale.region,
          groups: regions,
          label: { render: (region) => region.label },
          onChangeExpandedGroupIds: setExpandedGroupIds,
        }}
      />
    </main>
  );
}

// 给文章内的所有表格包一层 .table-wrapper，用于横向滚动
// （table 本身 display:table + width:100%，保证内容与外框对齐）
(function () {
    // 按真实列位置标记视觉最后一列的单元格（.last-col）。
    // rowspan/colspan 占位时 DOM 的 :last-child 会错位，不能用于去竖线。
    function markLastColumnCells(table) {
        var rows = Array.prototype.slice.call(table.rows);
        if (!rows.length) return;

        // 总列数：首行单元格 colSpan 求和
        var totalCols = 0;
        Array.prototype.forEach.call(rows[0].cells, function (c) {
            totalCols += c.colSpan || 1;
        });

        var occupied = []; // 每列被 rowspan 占用的剩余行数
        rows.forEach(function (row) {
            var col = 0;
            Array.prototype.forEach.call(row.cells, function (cell) {
                while (occupied[col] > 0) col++; // 跳过被上方 rowspan 占用的列
                var span = cell.colSpan || 1;
                var rspan = cell.rowSpan || 1;
                if (col + span - 1 === totalCols - 1) {
                    cell.classList.add("last-col");
                }
                if (rspan > 1) {
                    for (var c = col; c < col + span; c++) occupied[c] = rspan;
                }
                col += span;
            });
            for (var i = 0; i < occupied.length; i++) {
                if (occupied[i] > 0) occupied[i]--;
            }
        });
    }

    function wrapTables() {
        var tables = document.querySelectorAll(".post-content table");
        tables.forEach(function (table) {
            markLastColumnCells(table);
            if (table.parentElement.classList.contains("table-wrapper")) return;
            var wrapper = document.createElement("div");
            wrapper.className = "table-wrapper";
            table.parentNode.insertBefore(wrapper, table);
            wrapper.appendChild(table);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", wrapTables);
    } else {
        wrapTables();
    }
})();

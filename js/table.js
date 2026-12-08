// 文章表格增强：
// 1) 包一层滚动容器，列多时横向滑动而不是挤压文字
// 2) 按真实列位置标记视觉最后一列（.last-col），用于去掉与外框重叠的竖线
// 3) 根据是否可滑动切换 is-scrollable / at-end，控制右缘提示阴影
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

        // 列数很多的宽表格：单元格不换行，行高才不会纵向被撑开（横向滑动变长）
        if (totalCols >= 8) table.classList.add("table-wide");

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

    function updateScrollState(wrapper, scroller) {
        var max = scroller.scrollWidth - scroller.clientWidth;
        var scrollable = max > 1;
        wrapper.classList.toggle("is-scrollable", scrollable);
        wrapper.classList.toggle("at-end", !scrollable || scroller.scrollLeft >= max - 2);
    }

    function bindScrollState(wrapper, scroller) {
        updateScrollState(wrapper, scroller);
        scroller.addEventListener("scroll", function () {
            updateScrollState(wrapper, scroller);
        }, { passive: true });
        // 字体加载、窗口缩放都会改变表格宽度，需要重新判断
        if (window.ResizeObserver) {
            new ResizeObserver(function () {
                updateScrollState(wrapper, scroller);
            }).observe(scroller);
        }
        window.addEventListener("resize", function () {
            updateScrollState(wrapper, scroller);
        });
    }

    function wrapTable(table) {
        if (table.parentElement.classList.contains("table-scroll")) return;

        var wrapper = document.createElement("div");
        wrapper.className = "table-wrapper";
        var scroller = document.createElement("div");
        scroller.className = "table-scroll";

        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(scroller);
        scroller.appendChild(table);

        bindScrollState(wrapper, scroller);
    }

    function init() {
        var tables = document.querySelectorAll(".post-content table");
        tables.forEach(function (table) {
            // 代码块（chroma）内部用 table 做行号排版，不属于文章表格，跳过
            if (table.closest(".highlight")) return;
            markLastColumnCells(table);
            wrapTable(table);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();

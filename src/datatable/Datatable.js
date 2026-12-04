/// <reference path="../../../@types/index.d.ts" />
class DataTableHeader {
    /** @type {HTMLTableElement} */ elementRef;
    /** @type {HTMLInputElement} */ checkbox;
    /** @type {Datatable.ColumnSetting[]} */ columns;       // cột lá
    /** @type {Datatable.ColumnSetting[]} */ headerConfig;  // dạng cây
    /** @type {DataTableService} */ service;
    /** @type {boolean} */ $selected = false;

    constructor(elementRef, service, columns, headerConfig) {
        this.elementRef = elementRef;
        this.columns = columns;
        this.headerConfig = headerConfig || columns;
        this.service = service;
        this.service.onAfterInit.subscribe(() => this.listenSelectAll());
    }

    render() {
        const averageWidth = this.service.calculateAverageWidth(this.columns);
        const depth = this.getDepth(this.headerConfig);
        /** @type {string[][]} */ const rows = Array.from({ length: depth }, () => []);

        const walk = (cols, level) => {
            for (const col of cols) {
                if (this.isGroup(col)) {
                    const leaves = Datatable.flattenColumns(col.headers);
                    const width = leaves.reduce((s, c) => s + (c.width || averageWidth), 0);
                    rows[level].push(
                        `<th colspan="${leaves.length}" class="text-center" width="${width}px"><span>${col.title}</span></th>`
                    );
                    walk(col.headers, level + 1);
                } else {
                    const rowspan = depth - level;
                    rows[level].push(this.getTheadColumn(col, col.width || averageWidth, rowspan));
                }
            }
        };
        walk(this.headerConfig, 0);

        this.elementRef.innerHTML = rows.map(ths => `<tr>${ths.join("")}</tr>`).join("");
    }

    /** @param {Datatable.ColumnSetting} col */
    isGroup(col) {
        return Array.isArray(col.headers) && col.headers.length > 0;
    }

    /** @param {Datatable.ColumnSetting[]} cols @returns {number} */
    getDepth(cols) {
        return Math.max(...cols.map(c => (this.isGroup(c) ? 1 + this.getDepth(c.headers) : 1)));
    }

    /**
     * @param {Datatable.ColumnSetting} column
     * @param {number} width
     * @param {number} rowspan
     */
    getTheadColumn(column, width, rowspan = 1) {
        const rs = rowspan > 1 ? ` rowspan="${rowspan}"` : "";
        const type = column.selectable ? ` data-type="checkbox"` : "";
        return `<th${type}${rs} id="thead-${generateRandomId()}" width="${width}px"><span>${column.title}</span></th>`;
    }

    listenSelectAll() { /* giữ nguyên */ }
}

class DataTableService {
    /** @type {CustomObservable<boolean>} */ onAfterInit;
    /** @type {CustomObservable<boolean>} */ onSelectAll;
    /** @type {CustomObservable<Event>} */ onSelectRow;

    constructor() {
        this.onAfterInit = new CustomObservable();
        this.onSelectAll = new CustomObservable();
        this.onSelectRow = new CustomObservable();
    }

    /**
     * @param {Datatable.ColumnSetting[]} columns 
     * @returns {boolean}
     */
    isSelectable(columns) {
        return columns.some(column => column.selectable === true);
    }

    /**
     * @param {Datatable.ColumnSetting[]} columns 
     * @returns {number}
     */
    calculateAverageWidth(columns) {
        const DEFAULT_WIDTH = 150;
        if (!Array.isArray(columns) || columns.length === 0) {
            return DEFAULT_WIDTH;
        }
        const widths = columns
            .map(column => Number(column.width))
            .filter(width => Number.isFinite(width) && width > 0);
        if (widths.length === 0) {
            return DEFAULT_WIDTH;
        }
        return widths.reduce((sum, width) => sum + width, 0) / widths.length;
    }
}

class Datatable {
    selector = "datatable";
    /** @type {HTMLElement} */ elementRef;
    /** @type {HTMLElement} */ thead;
    /** @type {HTMLElement} */ table;
    /** @type {JQuery<HTMLTableElement>} */ $dataTable;
    /** @type {Datatable.ColumnSetting[]} */ columns;
    /** @type {Datatable.ColumnSetting[]} */ headerConfig;
    /** @type {DataTableHeader} */ datatableHeader;
    /** @type {DataTableService} */ service;
    /** @type {DataTables.DataTable} */ datatable;

    /** @type {CustomObservable<any>} */ onCellClicked;
    /** @type {CustomObservable<any>} */ onRowClicked;
    /** @type {number} */ pageLength = 10;
    /** @type {DataTables.Settings} */ options

    constructor(columns, elementRef) {
        this.headerConfig = columns;
        this.columns = this.alterColumnConfig(Datatable.flattenColumns(columns));
        this.elementRef = elementRef;
        this.service = new DataTableService();
        this.initObservable();
    }

    static flattenColumns(/** @type {Datatable.ColumnSetting[]} */ columns) {
        return columns.flatMap(c => Array.isArray(c.headers) && c.headers.length ? Datatable.flattenColumns(c.headers) : [c]);
    }

    initObservable() {
        this.onCellClicked = new CustomObservable();
        this.onRowClicked = new CustomObservable();
    }

    render() {
        this.elementRef.innerHTML = this.getTableFormat(this.columns);
        this.table = this.elementRef.querySelector("table");
        this.thead = this.elementRef.querySelector("thead");
        this.tbody = this.elementRef.querySelector("tbody");
        this.$dataTable = $(this.table);
        this.datatableHeader = new DataTableHeader(this.thead, this.service, this.columns, this.headerConfig);
        this.datatableHeader.render();
    }

    setDataList(dataList) {
        const table = this.getDataTable();
        if (Array.isArray(dataList)) {
            table.clear().rows.add(dataList).draw();
        } else {
            table.clear().rows.add([]).draw();
        }
    }

    getDataTable() {
        this.initDataTable();
        return this.datatable;
    }

    initDataTable() {
        if (!this.datatable) {
            const options = this.getDataTablesSettings();
            const config = this.getTableEventConfig();
            for (const [event, handler] of Object.entries(config)) {
                this.$dataTable.on(event, handler);
            }
            this.datatable = this.$dataTable.DataTable(options);
        }
    }

    setDataTablesSettings(/** @type {DataTables.Settings} */ options) {
        this.options = options;
    }

    /**
     * @param {DataTables.Settings} optional 
     * @returns {DataTables.Settings}
     */
    getDataTablesSettings(optional) {
        if (typeof this.options === "object" && this.options !== null) return this.options;
        /** @type {DataTables.Settings} */ const options = {
            columns: this.columns,
            searching: false,
            lengthChange: false,
            pagingType: 'full_numbers',
            ordering: false,
            language: {
                info: 'Trang _PAGE_ / _PAGES_ Tổng cộng _MAX_',
                paginate: {
                    previous: "<img src='" + webContent + "/html/CM/images/previous.svg'>",
                    next: "<img src='" + webContent + "/html/CM/images/next.svg'>",
                    first: "<img src='" + webContent + "/html/CM/images/first.svg'>",
                    last: "<img src='" + webContent + "/html/CM/images/last.svg'>"
                },
            },
            pageLength: this.pageLength ? Number(this.pageLength) : 10,
        };
        if (typeof optional === "object" && optional !== null) {
            Object.assign(options, optional)
        }
        return options;
    }

    getTableFormat(columns) {
        const total = this.getTableWidth(columns);
        const tableFormat = `
            <table id="datatable" class="table-style order-table" style="min-width: ${total}px;">
                <thead id="thead">
                </thead>
                <tbody id="tbody">
                </tbody>
            </table>
            `;
        return tableFormat;
    }

    getTableWidth(columns) {
        const averageWidth = this.service.calculateAverageWidth(columns);
        let total = 0;
        for (const column of columns) {
            const width = column.width || averageWidth;
            total += width;
        }
        return total;
    }

    onTableInit(...args) {
        this.service.onAfterInit.next(true);
        this.tbody.addEventListener('click', (event) => this.onClick(event));
    }

    addEventListenerToTableBody(event, selector_data, handler) {
        $(this.tbody).on(event, selector_data, handler);
    }

    onTableDraw(...args) {

    }

    onClick(event) {
        const cellElement = event.target.closest('td');
        const rowElement = event.target.closest('tr');
        const info = {
            event: event,
            cellElement: cellElement,
            rowElement: rowElement,
        }
        if (rowElement) {
            // Retrieve the data for the clicked row using the DataTables API
            const rowData = this.datatable.row(rowElement).data();
            info.rowData = rowData;
            info.data = rowData;
            this.onRowClicked.next(info);
        }
        if (cellElement) {
            this.onCellClicked.next(info)
            if (typeof this.columns[cellElement.cellIndex].cellClicked === "function") {
                this.columns[cellElement.cellIndex].cellClicked(info);
            }
        }
    }

    /**
     * @param {HTMLElement} el 
     * @returns {Record<string, any>}
     */
    getRowData(el) {
        const rowElement = el.closest('tr');
        const rowData = this.datatable.row(rowElement).data();
        return rowData;
    }

    getTableEventConfig() {
        const config = {
            'init.dt': (...args) => this.onTableInit(...args),
            // 'draw.dt': (...args) => this.onTableDraw(...args)
        };
        return config;
    }

    /**
     * 
     * @param {Datatable.ColumnSetting[]} columns 
     * @returns {Datatable.ColumnSetting[]} 
     */
    alterColumnConfig(columns) {
        for (const column of columns) {
            this.processRenderMethod(column);
        }
        return columns;
    }

    /**
     * @param {Datatable.ColumnSetting} column
     * @returns {void} 
     */
    processRenderMethod(column) {
        const { render } = column;
        if (typeof render !== "function") {
            column.render = (data, type, row, meta) => {
                let value = data;
                if (typeof column.getCellValue === "function") {
                    const param = {
                        column: column,
                        value: data,
                        data: row,
                    };
                    value = column.getCellValue(param);
                }
                if (value === undefined || value === "undefined" || value === null) value = "";
                const align = (column.type === "number" && !column.className) ? "text-right" : "text-left";
                return `<span style="width: 100%; display: inline-block;" class="text-truncate ${align}" title="${value}">${value}</span>`;
            };
            return;
        }
        if (typeof render === "function") {
            column.render = (data, type, row, meta) => {
                const param = {
                    column: column,
                    value: data,
                    data: row,
                    rowIndex: meta.row
                };
                return render(param);
            };
            return;
        }
    }

    getAllNodes() {
        const table = this.getDataTable();
        const result = [];
        table.rows().every(function() {
            result.push(this);
        });
        return result;
    }

    addRow(row) {
        const table = this.getDataTable();
        table.row.add(row).draw();
    }
}
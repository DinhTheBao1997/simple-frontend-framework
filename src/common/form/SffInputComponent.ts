class SffInputComponent implements IComponent {
    selector = "sff-input";
    elementRef: HTMLElement;

    // ---------- Input ----------
    private type: SupportInputTypes = "text";
    private value: any;
    private defaultValue: any;
    private id: string = "";
    private cssClass: string | string[] = "";
    private disabled: boolean = false;
    onChange = new SffEventEmitter<any>();

    private inputEl?: HTMLInputElement;
    private static readonly dateFormat: string = "DD/MM/YYYY";

    constructor(elementRef: HTMLElement) {
        this.elementRef = elementRef;
    }

    get isCheckbox() {
        return this.type === "checkbox";
    }

    get isDate() {
        return this.type === "date";
    }

    getHtmlTemplate(...args: any[]): string {
        const defaultClass = this.isCheckbox ? "form-check-input" : "form-control";
        const cssClasses = this.getCssClasses(defaultClass);
        const type = this.isCheckbox ? "checkbox" : "text";
        const id = this.id ? this.id : SffUtilities.generateRandomId();
        this.value = SffObjectUtils.isEmpty(this.defaultValue) ? null : this.defaultValue;
        const attrs: Record<string, any> = { id: id, type: type };
        const events: Record<string, any> | undefined = this.isDate ? undefined : {"change": {method: "onValueChange", args: [{expr: "$event"}, "Hello args"],}};
        const config: TemplateRendererConfig<SffInputComponent> = {
            tag: 'input',
            class: cssClasses,
            attrs: attrs,
            events: events
        };
        return SffTemplateRenderer.render(config);
    }

    // ---------- Lifecycle ----------

    onInit() {
        this.inputEl = this.elementRef.querySelector("input") as HTMLInputElement;
        if (this.isDate) {
            this.initDatePicker();
        }
    }

    onDestroy() {
        if (this.inputEl && this.isDate) {
            $(this.inputEl).off(".datepicker").datepicker("destroy");
        }
    }

    // ---------- Event listeners

    onValueChange(event: Event, args: string[]) {
        this.onChange.next(event, args);
    }

    // ---------- Public API ----------

    setValue(value: any) {
        this.value = this.isCheckbox ? Boolean(value) : (value ?? "");
        this.writeToInput(this.value);
    }

    getValue() {
        if (!this.inputEl) return this.value;
        return this.isCheckbox ? this.inputEl.checked : this.inputEl.value;
    }

    clearValue() {
        this.setValue(this.isCheckbox ? false : "");
    }

    // ---------- Render ----------

    private initDatePicker() {
        if (this.inputEl === null || this.inputEl === undefined) return;
        const $input = $(this.inputEl);
        const onSelect = (dateText: string, inst: any) => {
            this.onChange.next(dateText);
        }
        $input.datepicker({
            dateFormat: "dd/mm/yy",
            onSelect: onSelect
        });
    }

    private writeToInput(value: string) {
        if (!this.inputEl) return;
        if (this.isCheckbox) {
            this.inputEl.checked = Boolean(value);
        } else {
            this.inputEl.value = value ?? "";
        }
    }

    private getCssClasses(defaultCss: string = "") {
        const classes = Array.isArray(this.cssClass)? this.cssClass: String(this.cssClass ?? "").split(/\s+/);
        classes.unshift(defaultCss);
        return classes.filter(Boolean);
    }
}
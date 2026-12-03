declare class InputConfig {
    id: string;
    class: string | string[];
    attrs: Record<string, string>;
    type: SupportInputTypes;
    valueChange: Callback<string|boolean>;
    defaultValue: string;
}
declare type SupportInputTypes = "text" | "date" | "number" | "checkbox";
declare type ClassConstructor<T> = new (...args: any[]) => T;
declare type Callback<T> = (...args: any[]) => T;
declare type LifecycleHook = "onInit" | "onViewInit" | "onAfterInit";
declare interface IComponent {
    selector: string;
    elementRef: HTMLElement | Element;
    onInit?(): void;
    getHtmlTemplate(...args: any[]): string;
    onViewInit?(): void;
    onAfterInit?(): void;
}
declare namespace ComponentFactoryConfig {
    export interface ComponentOptions {
        componentArgs?: any[];
        elementInjector?: Record<string, any> | Map<string, any>;
        lifecycleHooks?: LifecycleHook[];
        elementRef?: HTMLElement | Element;
    }
}
declare interface TemplateRendererEventConfig {
    method: string;
    args: (string | {expr: string})[];
}
declare interface TemplateRendererConfig<T = IComponent> {
    tag: string;
    class?: string | string[];
    /** attribute       -> id="abc" */
    attrs?: Record<string, string>;
    /** property binding     -> [title]="'Manual process'" */
    inputs?: Record<string, string>;
    /** event binding        -> (click)="changeRoute('x')" */
    events?: Record<string, TemplateRendererEventConfig>;
    text?: string;
    children?: TemplateRendererConfig<T>[];
    Component?: ClassConstructor<T>;
}
interface JQueryStatic {
    datetimepicker?: any;
}

interface JQuery {
    datepicker(...args: any[]): any;
}
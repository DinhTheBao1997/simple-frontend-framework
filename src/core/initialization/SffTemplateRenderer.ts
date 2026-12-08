class SffTemplateRenderer {
    static render(config: TemplateRendererConfig<any> | TemplateRendererConfig<any>[], indent = 0): string {
        if (config == null) return '';
        if (Array.isArray(config)) {
            return config.map(node => SffTemplateRenderer.render(node, indent)).join('\n');
        }
        if (!config.tag) {
            throw new Error('TemplateRenderer: node thiếu "tag" - ' + JSON.stringify(config));
        }
        const pad = '    '.repeat(indent);
        const attrs = [
            ...SffTemplateRenderer.classAttr(config.class),
            ...SffTemplateRenderer.staticAttrs(config.attrs),
            ...SffTemplateRenderer.eventAttrs(config.events),
            ...SffTemplateRenderer.inputAttrs(config.inputs)
        ];
        const open = `<${config.tag} ${attrs.join(' ')} >`;
        const close = `</${config.tag}>`;

        const children = config.children ?? [];
        if (!children.length) {
            const text = config.text != null ? SffDOMUtils.escapeHtml(config.text) : '';
            return `${pad}${open}${text}${close}`;
        }

        const inner = SffTemplateRenderer.render(children, indent + 1);
        return `${pad}${open}\n${inner}\n${pad}${close}`;
    }

    static renderElement(config: TemplateRendererConfig, indent = 0) {
        const html = SffTemplateRenderer.render(config, indent);
        const div = document.createElement("div");
        div.innerHTML = html;
        return div.lastElementChild;
    }

    static renderComponent(config: TemplateRendererConfig, indent = 0) {
        const host = SffTemplateRenderer.renderElement(config);
        const Component = config.Component;
        if (Component === null || Component === undefined) return undefined;
        const instance = SffComponentFactory.createComponent(Component);
        SffComponentFactory.attach(host, instance);
        const result = {
            elementRef: host,
            instance: instance,
            config: config,
        };
        return result;
    }

    private static classAttr(cls: string | string[] | undefined) {
        if (!cls) return [];
        const value = Array.isArray(cls) ? cls.join(' ') : cls;
        return [`class="${SffTemplateRenderer.escapeAttr(value)}"`];
    }

    private static staticAttrs(attrs: Record<string, string> | undefined) {
        if (!attrs) return [];
        return Object.entries(attrs)
            .map(([k, v]) => `${k}="${SffTemplateRenderer.escapeAttr(v)}"`);
    }

    private static eventAttrs(events: Record<string, TemplateRendererEventConfig> | undefined) {
        if (!events) return [];
        return Object.entries(events).map(([evt, handler]) => {
            const h = typeof handler === 'string' ? { method: handler, args: [] } : handler;
            const args = (h.args || []).map(SffTemplateRenderer.literal).join(', ');
            return `(${evt})="${h.method}(${args})"`;
        });
    }

    private static inputAttrs(inputs: Record<string, string> | undefined) {
        if (!inputs) return [];
        return Object.entries(inputs)
            .map(([k, v]) => `[${k}]="${SffTemplateRenderer.literal(v)}"`);
    }

    private static literal(v: any) {
        if (v === null || v === undefined) return 'null';
        if (typeof v === 'number' || typeof v === 'boolean') return String(v);
        if (typeof v === 'object' && v.expr) return SffTemplateRenderer.escapeAttr(v.expr);
        const s = String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        return `'${SffTemplateRenderer.escapeAttr(s)}'`;
    }

    private static escapeAttr(v: string) {
        return String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
            .replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
}
class ObjectUtils {
    static entries(v: any) {
        if (typeof v !== "object" || v === null || v === undefined) return [];
        if (v instanceof Map) return v.entries();
        return Object.entries(v);
    }
    static isEmpty(v: any) {
        if (v === null || v === undefined) return true;
        if (typeof v === "string") return v.length === 0;
        if (v instanceof Map) return Array.from(v.entries()).length === 0;
        if (Array.isArray(v)) return v.length === 0;
        return false;
    }
}
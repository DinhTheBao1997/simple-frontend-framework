class ObjectUtils {
    static entries(obj: any) {
        if (ObjectUtils.isEmpty(obj)) return [];
        if (obj instanceof Map) return obj.entries();
        return Object.entries(obj);
    }

    static isEmpty(value: any) {
        if (value === null || value === undefined) return true;

        if (value instanceof Date) return Number.isNaN(value.getTime());
        if (value instanceof Map) return Array.from(value.keys()).length === 0;
        if (Array.isArray(value)) return value.length === 0;

        if (typeof value === "string") return value === "";
        if (typeof value === "number") return Number.isNaN(value);
        if (typeof value === "boolean") return false;
        if (typeof value === "object") return Object.keys(value).length === 0;
        return false;
    }
}
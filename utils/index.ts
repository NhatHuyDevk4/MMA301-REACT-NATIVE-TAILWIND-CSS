// ===== Helpers =====
export const formatVND = (value: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

export const stockTone = (stock: number) => {
    if (stock <= 0) return { text: "Hết hàng", cls: "bg-red-100 text-red-700 border-red-200" };
    if (stock <= 10) return { text: `Còn ít (${stock})`, cls: "bg-amber-100 text-amber-800 border-amber-200" };
    return { text: `Còn hàng (${stock})`, cls: "bg-emerald-100 text-emerald-700 border-emerald-200" };
};

// Bing "view=detailV2..." hay lỗi Image => ưu tiên ảnh direct, fallback cố gắng tách `mediaurl=`
export const pickImageUrl = (images: string[]) => {
    const first = images?.[0];
    if (!first) return "";
    if (first.includes("mediaurl=")) {
        try {
            const u = new URL(first);
            const mediaurl = u.searchParams.get("mediaurl");
            if (mediaurl) return decodeURIComponent(mediaurl);
        } catch { }
    }
    return first;
};

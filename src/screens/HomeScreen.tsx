import { Product } from "interface/products";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";
import { getProducts } from "services/product";
import { formatVND, pickImageUrl, stockTone } from "utils";
import { useNavigation } from "@react-navigation/native";

export default function HomeScreen() {
    const navigation = useNavigation<any>();
    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [errorText, setErrorText] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setErrorText(null);
            const res = await getProducts();

            setItems(res?.data?.items ?? []);
        } catch (e: any) {
            setErrorText(e?.message ?? "Không tải được sản phẩm. Thử lại nhé.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const Header = useMemo(() => {
        return (
            <View className="px-5 pt-5 pb-3">
                <Text className="text-3xl font-extrabold text-zinc-900">Sản phẩm</Text>
                <Text className="mt-1 text-sm text-zinc-500">
                    Chọn nhanh sản phẩm phù hợp — giao diện thân thiện, dễ xem.
                </Text>

                {/* Fake search bar UI (chưa cần logic) */}
                <View className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                    <Text className="text-zinc-400">🔎 Tìm kiếm sản phẩm...</Text>
                </View>

                {/* error */}
                {errorText ? (
                    <View className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
                        <Text className="text-red-700 font-semibold">Có lỗi</Text>
                        <Text className="text-red-700 mt-1">{errorText}</Text>
                        <Pressable
                            onPress={() => {
                                setLoading(true);
                                load();
                            }}
                            className="mt-3 self-start rounded-xl bg-zinc-900 px-4 py-2"
                        >
                            <Text className="text-white font-semibold">Thử lại</Text>
                        </Pressable>
                    </View>
                ) : null}
            </View>
        );
    }, [errorText, load]);

    const ProductCard = ({ item }: { item: Product }) => {
        const img = pickImageUrl(item.images);
        const badge = stockTone(item.stock);

        return (
            <Pressable
                className="mx-5 mb-4 overflow-hidden rounded-3xl border border-zinc-200 bg-white"
                android_ripple={{ color: "#e5e7eb" }}
                onPress={() => navigation.navigate("ProductDetail", { _id: item._id })}
            >
                {/* image */}
                <View className="relative">
                    {img ? (
                        <Image source={{ uri: img }} className="h-44 w-full bg-zinc-100" resizeMode="cover" />
                    ) : (
                        <View className="h-44 w-full items-center justify-center bg-zinc-100">
                            <Text className="text-zinc-400">No image</Text>
                        </View>
                    )}

                    {/* category pill */}
                    {!!item.category?.name && (
                        <View className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 border border-zinc-200">
                            <Text className="text-xs font-semibold text-zinc-800">{item.category.name}</Text>
                        </View>
                    )}
                </View>

                {/* content */}
                <View className="p-4">
                    <View className="flex-row items-start justify-between gap-3">
                        <View className="flex-1">
                            <Text className="text-lg font-extrabold text-zinc-900" numberOfLines={1}>
                                {item.name}
                            </Text>
                            <Text className="mt-1 text-sm text-zinc-500" numberOfLines={2}>
                                {item.description || "Chưa có mô tả."}
                            </Text>
                        </View>

                        {/* stock badge */}
                        <View className={`rounded-full border px-3 py-1 ${badge.cls}`}>
                            <Text className="text-xs font-bold">{badge.text}</Text>
                        </View>
                    </View>

                    <View className="mt-4 flex-row items-center justify-between">
                        <Text className="text-xl font-extrabold text-zinc-900">{formatVND(item.price)}</Text>

                        <View className="flex-row gap-2">
                            <Pressable
                                className="rounded-2xl bg-zinc-100 px-4 py-2"
                                onPress={() => navigation.navigate("ProductDetail", { _id: item._id })}
                            >
                                <Text className="font-semibold text-zinc-800">Chi tiết</Text>
                            </Pressable>
                            <Pressable className="rounded-2xl bg-zinc-900 px-4 py-2">
                                <Text className="font-semibold text-white">Thêm</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Pressable>
        );
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator />
                <Text className="mt-3 text-zinc-500">Đang tải sản phẩm...</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-zinc-50">
            <FlatList
                data={items}
                keyExtractor={(it) => it._id}
                renderItem={ProductCard}
                ListHeaderComponent={Header}
                contentContainerStyle={{ paddingBottom: 18 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            setRefreshing(true);
                            load();
                        }}
                    />
                }
                ListEmptyComponent={
                    <View className="px-5 py-10 items-center">
                        <View className="rounded-3xl border border-zinc-200 bg-white px-6 py-6 w-full">
                            <Text className="text-lg font-extrabold text-zinc-900">Chưa có sản phẩm</Text>
                            <Text className="mt-1 text-zinc-500">
                                Hiện tại danh sách trống. Kéo xuống để tải lại.
                            </Text>
                        </View>
                    </View>
                }
            />
        </View>
    );
}
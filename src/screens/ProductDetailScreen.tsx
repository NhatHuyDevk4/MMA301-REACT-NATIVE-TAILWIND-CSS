import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Image, Pressable, ScrollView, RefreshControl } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { getProductsDetail } from "services/product";
import { addToCartService } from "services/cart";
import { Product } from "interface/products";
import { formatVND, pickImageUrl, stockTone } from "utils";
import { Ionicons } from "@expo/vector-icons";

type RouteParams = {
    _id: string;
};

export default function ProductDetailScreen() {
    const route = useRoute();
    const navigation = useNavigation<any>();
    const { _id } = route.params as RouteParams;

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [addingToCart, setAddingToCart] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [errorText, setErrorText] = useState<string | null>(null);

    const loadDetail = async () => {
        try {
            setErrorText(null);
            const res = await getProductsDetail(_id);
            setProduct(res?.data);
        } catch (error: any) {
            setErrorText(error?.message ?? "Không tải được thông tin sản phẩm. Thử lại sau nhés.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadDetail();
    }, [_id]);

    const handleAddToCart = async () => {
        if (!product) return;
        try {
            setAddingToCart(true);
            await addToCartService({
                productId: product._id,
                quantity: 1
            });
            // Show simple alert logic natively
            alert("Đã thêm sản phẩm vào giỏ hàng");
        } catch (error: any) {
            console.log(error);
            alert("Lỗi khi thêm: " + (error?.response?.data?.message || error?.message || "Không xác định"));
        } finally {
            setAddingToCart(false);
        }
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" />
                <Text className="mt-4 text-zinc-500 font-medium">Đang tải...</Text>
            </View>
        );
    }

    if (errorText || !product) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50 px-6">
                <Ionicons name="warning" size={48} color="#f87171" />
                <Text className="mt-4 text-zinc-700 text-center text-lg">{errorText ?? "Sản phẩm không tồn tại!"}</Text>
                <Pressable
                    onPress={() => navigation.goBack()}
                    className="mt-6 uppercase text-sm font-bold bg-zinc-200 px-6 py-3 rounded-full"
                >
                    <Text className="text-zinc-600 font-bold tracking-wider">Quay Về</Text>
                </Pressable>
            </View>
        );
    }

    const img = pickImageUrl(product.images);
    const badge = stockTone(product.stock);

    return (
        <View className="flex-1 bg-zinc-50">
            {/* Header (Back button overlay) */}
            <View className="absolute top-12 left-5 z-10">
                <Pressable
                    onPress={() => navigation.goBack()}
                    className="bg-white/90 p-3 rounded-full border border-zinc-200/50 shadow-sm items-center justify-center"
                >
                    <Ionicons name="chevron-back" size={24} color="#18181b" />
                </Pressable>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                className="flex-1"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadDetail(); }} />}
            >
                {/* Image Section */}
                <View className="h-[400px] w-full bg-white relative">
                    {img ? (
                        <Image source={{ uri: img }} className="flex-1 rounded-b-3xl" resizeMode="cover" />
                    ) : (
                        <View className="flex-1 justify-center items-center rounded-b-3xl bg-zinc-100">
                            <Ionicons name="image-outline" size={60} color="#d4d4d8" />
                        </View>
                    )}
                </View>

                {/* Content Section */}
                <View className="p-6">
                    {/* Upper Badges */}
                    <View className="flex-row justify-between items-center mb-3">
                        <View className="bg-zinc-100 px-3 py-1.5 rounded-full border border-zinc-200">
                            <Text className="text-xs font-semibold uppercase text-zinc-600 tracking-wider">
                                {product.category?.name || "Danh mục"}
                            </Text>
                        </View>
                        <View className={`px-3 py-1.5 rounded-full border ${badge.cls}`}>
                            <Text className="text-xs font-bold">{badge.text}</Text>
                        </View>
                    </View>

                    {/* Titles */}
                    <Text className="text-3xl font-extrabold text-zinc-900 leading-tight mb-2">
                        {product.name}
                    </Text>
                    <Text className="text-sm text-zinc-400 font-medium mb-5">
                        Mã: {product._id} | Slug: {product.slug}
                    </Text>

                    {/* Price Tag */}
                    <Text className="text-3xl font-black text-emerald-600 mb-6 tracking-tight">
                        {formatVND(product.price)}
                    </Text>

                    {/* Divider */}
                    <View className="h-[1px] bg-zinc-200 w-full mb-6"></View>

                    {/* Detailed info */}
                    <Text className="text-lg font-bold text-zinc-900 mb-2">Chi tiết sản phẩm</Text>
                    <Text className="text-base text-zinc-600 leading-relaxed">
                        {product.description || "Chưa có phản hồi chi tiết về sản phẩm này. Liên hệ để biết thêm."}
                    </Text>

                    {/* Footer Push Area */}
                    <View className="h-10"></View>
                </View>
            </ScrollView>

            {/* Bottom Actions Bar */}
            <View className="p-5 border-t border-zinc-100 bg-white flex-row gap-4 items-center mb-0 bottom-0">
                <Pressable
                    className="bg-zinc-100 p-4 rounded-2xl items-center justify-center h-14 w-14"
                    onPress={() => navigation.navigate("Cart")}
                >
                    <Ionicons name="cart-outline" size={26} color="#3f3f46" />
                </Pressable>
                <Pressable
                    className={`flex-1 py-4 flex-row items-center justify-center rounded-2xl h-14 ${addingToCart ? 'bg-zinc-500' : 'bg-zinc-900'}`}
                    onPress={handleAddToCart}
                    disabled={addingToCart}
                >
                    {addingToCart ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <>
                            <Text className="text-white font-extrabold text-lg mr-2">Thêm Giỏ Hàng</Text>
                            <Ionicons name="arrow-forward" size={20} color="#ffffff" />
                        </>
                    )}
                </Pressable>
            </View>
        </View>
    );
}

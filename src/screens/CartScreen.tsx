import React, { useEffect, useState, useCallback } from "react";
import { View, Text, ActivityIndicator, FlatList, Image, Pressable, RefreshControl, Alert } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { getCartService, removeCartItemService } from "services/cart";
import { formatVND, pickImageUrl } from "utils";
import { Ionicons } from "@expo/vector-icons";
import { Product } from "interface/products";

// Define the cart types locally adapting from Backend Response Structure
type CartItem = {
    _id: string;      // ID of the item subdocument in array
    product: Product; // Populated Product
    quantity: number;
};

type CartData = {
    _id: string;
    user: string;
    items: CartItem[];
};

export default function CartScreen() {
    const navigation = useNavigation<any>();
    const [cart, setCart] = useState<CartData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadCart = async () => {
        try {
            const res = await getCartService();
            // Expected backend returned inside res.data, double check response structure from BE.
            setCart(res.data);
        } catch (error) {
            console.log("No cart fetched:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadCart();
        }, [])
    );

    const handleRemoveItem = (productId: string) => {
        Alert.alert(
            "Xóa sản phẩm",
            "Bạn có chắc muốn bỏ sản phẩm này khỏi giỏ hàng?",
            [
                { text: "Không", style: "cancel" },
                {
                    text: "Có",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setLoading(true);
                            await removeCartItemService(productId);
                            await loadCart();
                        } catch (error) {
                            Alert.alert("Lỗi", "Không thể xóa sản phẩm. Thử lại sau!");
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: CartItem }) => {
        const prod = item.product;
        // In case populated product fails or has been deleted from Db
        if (!prod) return null;

        const img = pickImageUrl(prod.images);

        return (
            <View className="flex-row bg-white p-3 mb-3 rounded-2xl border border-zinc-200 shadow-sm mx-5">
                <View className="h-24 w-24 bg-zinc-100 rounded-xl overflow-hidden mr-3">
                    {img ? (
                        <Image source={{ uri: img }} className="flex-1" resizeMode="cover" />
                    ) : (
                        <View className="flex-1 items-center justify-center">
                            <Ionicons name="image-outline" size={24} color="#d4d4d8" />
                        </View>
                    )}
                </View>

                <View className="flex-1 justify-between py-1">
                    <View>
                        <View className="flex-row justify-between items-start">
                            <Text className="text-base font-bold text-zinc-900 flex-1 mr-2" numberOfLines={2}>
                                {prod.name}
                            </Text>
                            <Pressable onPress={() => handleRemoveItem(prod._id)} className="p-1">
                                <Ionicons name="trash-outline" size={20} color="#f87171" />
                            </Pressable>
                        </View>
                        <Text className="text-sm font-extrabold text-emerald-600 mt-1">
                            {formatVND(prod.price)}
                        </Text>
                    </View>

                    <View className="flex-row justify-between items-center">
                        <View className="bg-zinc-100 px-3 py-1 rounded-full border border-zinc-200">
                            <Text className="text-xs font-semibold text-zinc-700 uppercase">
                                X {item.quantity}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    if (loading && !refreshing) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" />
                <Text className="mt-4 text-zinc-500 font-medium">Đang tải giỏ hàng...</Text>
            </View>
        );
    }

    const itemsCount = cart?.items?.length || 0;
    const totalAmount = cart?.items?.reduce((total, item) => {
        if (!item.product) return total;
        return total + (item.product.price * item.quantity);
    }, 0) || 0;

    return (
        <View className="flex-1 bg-zinc-50">
            <View className="px-5 pt-8 pb-4 bg-white border-b border-zinc-200">
                <Text className="text-3xl font-extrabold text-zinc-900 tracking-tight">Giỏ hàng</Text>
                <Text className="text-zinc-500 mt-1">
                    Bạn đang có {itemsCount} loại sản phẩm trong giỏ
                </Text>
            </View>

            <FlatList
                data={cart?.items || []}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
                contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadCart(); }} />
                }
                ListEmptyComponent={
                    <View className="px-5 py-10 items-center justify-center h-64">
                        <Ionicons name="cart-outline" size={64} color="#e4e4e7" />
                        <Text className="mt-4 text-lg font-bold text-zinc-400">Giỏ hàng trống</Text>
                        <Pressable
                            onPress={() => navigation.navigate("Home")}
                            className="mt-6 uppercase text-sm font-bold bg-zinc-900 px-6 py-3 rounded-full"
                        >
                            <Text className="text-white font-bold tracking-wider">Tiếp tục mua sắm</Text>
                        </Pressable>
                    </View>
                }
            />

            {itemsCount > 0 && (
                <View className="absolute bottom-0 w-full bg-white p-5 border-t border-zinc-200 flex-row justify-between items-center shadow-lg">
                    <View>
                        <Text className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">
                            Tổng Tiền
                        </Text>
                        <Text className="text-2xl font-black text-emerald-600">
                            {formatVND(totalAmount)}
                        </Text>
                    </View>
                    <Pressable
                        className="bg-zinc-900 px-6 py-4 rounded-2xl flex-row items-center justify-center"
                        onPress={() => { }}
                    >
                        <Text className="text-white font-extrabold text-base mr-2">Thanh Toán</Text>
                        <Ionicons name="arrow-forward" size={18} color="#ffffff" />
                    </Pressable>
                </View>
            )}
        </View>
    );
}

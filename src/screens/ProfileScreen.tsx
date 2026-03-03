import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Pressable, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getMyInforServices } from "../../services/auth";
import { useNavigation } from "@react-navigation/native";

type UserInfo = {
    _id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
};

export default function ProfileScreen() {
    const navigation = useNavigation<any>();
    const [user, setUser] = useState<UserInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const res = await getMyInforServices();
                if (res?.data?.success) {
                    setUser(res.data.data);
                }
            } catch (error) {
                console.log("Error fetching profile: ", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, []);

    const handleLogout = async () => {
        Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất không?", [
            { text: "Hủy", style: "cancel" },
            {
                text: "Đăng xuất",
                style: "destructive",
                onPress: async () => {
                    try {
                        await AsyncStorage.removeItem("access_token");
                        // Ở cấu trúc App.tsx dùng conditional Stack.Screen, không có Auth khi đang ở App.
                        // Nếu App.tsx không dùng Context, ta có thể mượn navigation để reset về màn Auth 
                        // Hoặc người dùng cần tự reload lại app. Tại đây gọi reset có thể throw warning nếu Auth không nằm trong tree.
                        navigation.reset({
                            index: 0,
                            routes: [{ name: "Auth" }],
                        });
                    } catch (error) {
                        console.log("Error logging out: ", error);
                    }
                }
            }
        ]);
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" color="#0e9f6e" />
                <Text className="mt-4 text-zinc-500 font-medium">Đang tải cấu hình...</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-zinc-50">
            {/* Header info */}
            <View className="px-5 pt-8 pb-6 bg-white border-b border-zinc-200">
                <Text className="text-3xl font-extrabold text-zinc-900 tracking-tight">Cá nhân</Text>
                <Text className="text-zinc-500 mt-1">Thông tin tài khoản của bạn</Text>
            </View>

            {/* Profile Card */}
            <View className="p-5">
                <View className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
                    {user ? (
                        <View className="flex-col gap-5">
                            {/* Avatar placeholder */}
                            <View className="flex-row items-center gap-4">
                                <View className="h-16 w-16 bg-emerald-100 rounded-full items-center justify-center border border-emerald-200">
                                    <Text className="text-2xl font-bold text-emerald-700 uppercase">
                                        {user.name ? user.name.charAt(0) : "U"}
                                    </Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="font-extrabold text-xl text-zinc-900" numberOfLines={1}>
                                        {user.name}
                                    </Text>
                                    <View className="bg-zinc-100 self-start px-2 py-0.5 mt-1 rounded-md border border-zinc-200">
                                        <Text className="text-xs font-semibold text-zinc-600 uppercase tracking-widest">
                                            {user.role}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View className="h-[1px] bg-zinc-100 w-full my-1"></View>

                            {/* Details */}
                            <View className="flex-col gap-4">
                                <View>
                                    <Text className="text-xs font-bold tracking-wider text-zinc-400 uppercase mb-1">
                                        Email
                                    </Text>
                                    <Text className="text-base font-semibold text-zinc-800">
                                        {user.email}
                                    </Text>
                                </View>

                                <View>
                                    <Text className="text-xs font-bold tracking-wider text-zinc-400 uppercase mb-1">
                                        ID Tài khoản
                                    </Text>
                                    <Text className="text-sm font-medium text-zinc-600">
                                        {user._id}
                                    </Text>
                                </View>

                                <View>
                                    <Text className="text-xs font-bold tracking-wider text-zinc-400 uppercase mb-1">
                                        Ngày tham gia
                                    </Text>
                                    <Text className="text-sm font-medium text-zinc-600">
                                        {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ) : (
                        <View className="py-6 items-center">
                            <Text className="text-zinc-500 font-medium">Không lấy được thông tin người dùng.</Text>
                        </View>
                    )}
                </View>

                {/* Logout Button */}
                <Pressable
                    onPress={handleLogout}
                    android_ripple={{ color: '#fee2e2' }}
                    className="mt-6 w-full bg-white border border-red-200 py-4 rounded-2xl items-center justify-center shadow-sm"
                >
                    <Text className="text-red-600 font-bold text-lg">Đăng xuất</Text>
                </Pressable>

                <Text className="text-center text-zinc-400 mt-6 text-xs">Phát triển bởi NhatHuyDeveloper</Text>
            </View>
        </View>
    );
}
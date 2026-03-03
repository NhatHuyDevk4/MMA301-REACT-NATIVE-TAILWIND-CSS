import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useNavigation } from "@react-navigation/native";
import { loginServices } from "services/auth";

export default function LoginScreen() {
    const navigation = useNavigation<any>();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const onLogin = async () => {
        try {
            setLoading(true);
            const res = await loginServices({ email, password });

            const token = res?.data?.token ?? res?.data?.data?.token;
            if (token) {
                await AsyncStorage.setItem("access_token", token);
                navigation.replace("App");
            }
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <View className="flex-1 bg-gray-50 items-center justify-center p-6">
            <View className="w-full bg-white p-6 md:p-10 rounded-3xl shadow-lg border border-gray-100 flex-col gap-6">
                <View className="w-full items-center mb-4">
                    <Text className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">
                        Đăng Nhập
                    </Text>
                    <Text className="text-base font-normal text-gray-500">
                        Chào mừng bạn quay lại hệ thống!
                    </Text>
                </View>

                <View className="w-full gap-4">
                    <TextInput
                        className="w-full bg-gray-100/80 px-4 py-4 rounded-xl text-base text-gray-900 border border-gray-200"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email kết nối của bạn..."
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholderTextColor="#9CA3AF"
                    />

                    <TextInput
                        className="w-full bg-gray-100/80 px-4 py-4 rounded-xl text-base text-gray-900 border border-gray-200"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        placeholder="Mật khẩu bí mật"
                        autoCapitalize="none"
                        placeholderTextColor="#9CA3AF"
                    />
                </View>

                <Pressable
                    onPress={onLogin}
                    disabled={loading}
                    className={`w-full mt-2 py-4 rounded-xl items-center flex-row justify-center bg-zinc-900 active:opacity-80 ${loading ? 'opacity-70' : ''}`}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <Text className="text-white text-lg font-semibold tracking-wide">
                            Truy cập
                        </Text>
                    )}
                </Pressable>
            </View>
        </View>
    )
}

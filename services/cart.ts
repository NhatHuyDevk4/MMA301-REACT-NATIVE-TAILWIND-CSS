import axiosClient from "./axiosClient";

type AddCartPayload = {
  productId: string;
  quantity: number;
};

const addToCartService = async (payload: AddCartPayload) => {
  const response = await axiosClient.post("/cart/add", payload);
  return response.data;
};

const getCartService = async () => {
    // Auth context handled directly inside axiosClient interceptor Bearer Token.
    const response = await axiosClient.get("/cart");
    return response.data;
};

const removeCartItemService = async (productId: string) => {
    const response = await axiosClient.delete("/cart/remove", {
        data: { productId }
    });
    return response.data;
};

export { addToCartService, getCartService, removeCartItemService };

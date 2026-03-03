import axiosClient from "./axiosClient";

const getCategoryProducts = async () => {
  const response = await axiosClient.get("/categories");
  console.log(response.data);
  return response.data;
};  



export { getCategoryProducts };

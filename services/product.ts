import { Product } from 'interface/products';
import axiosClient from './axiosClient';

const getProducts = async (params?: {
  page?: number;
  limit?: number;
  keyword?: string;
  categoryId?: string;
  isActive?: boolean;
  sort?: string;
}) => {
  try {
    const response = await axiosClient.get('/products', { params });
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const createProductServices = async (product: Product) => {
  console.log('product', product);
  const response = await axiosClient.post('/products', product);
  console.log(response);
  return response.data.data;
};

const getProductsDetail = async (id: string) => {
  const response = await axiosClient.get(`/products/${id}`);
  console.log(response.data);
  return response.data;
};

const deleteProductServices = async (id: string) => {
  const response = await axiosClient.delete(`/products/${id}`);
  console.log(response.data);
  return response.data;
};

export { createProductServices, deleteProductServices, getProducts, getProductsDetail };

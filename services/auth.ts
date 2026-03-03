import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosClient from './axiosClient';
import { Ilogin } from 'interface/auth';

const loginServices = async ({ email, password }: Ilogin) => {
  // Add your service functions here
  console.log('login service', { email, password });
  const res = await axiosClient.post('/auth/login', {
    email,
    password,
  });
  return res;
};



const getMyInforServices = async () => {
  const res = await axiosClient.get('/auth/my-info');
  return res;
};

export { loginServices, getMyInforServices };

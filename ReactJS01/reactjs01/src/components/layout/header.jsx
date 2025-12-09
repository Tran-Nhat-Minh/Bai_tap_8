import React, { useContext, useState } from 'react';
import { UsergroupAddOutlined, HomeOutlined, SettingOutlined, ShoppingOutlined, UserOutlined, ShoppingCartOutlined, HeartOutlined } from '@ant-design/icons';
import { Menu, Badge } from 'antd';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, setAuth } = useContext(AuthContext);
  const [current, setCurrent] = useState(location.pathname);

  const items = [
    {
      label: <Link to={'/'}>Trang chủ</Link>,
      key: '/',
      icon: <HomeOutlined />,
    },
    {
      label: <Link to={'/products'}>Sản phẩm</Link>,
      key: '/products',
      icon: <ShoppingOutlined />,
    },
    ...(auth.isAuthenticated ? [
      {
        label: <Link to={'/user'}>Users</Link>,
        key: '/user',
        icon: <UsergroupAddOutlined />,
      },
      {
        label: <Link to={'/orders'}>Đơn hàng</Link>,
        key: '/orders',
        icon: <ShoppingOutlined />,
      },
      {
        label: <Link to={'/cart'}>Giỏ hàng</Link>,
        key: '/cart',
        icon: <ShoppingCartOutlined />,
      },
      {
        label: <Link to={'/wishlist'}>Yêu thích</Link>,
        key: '/wishlist',
        icon: <HeartOutlined />,
      }
    ] : []),
    {
      label: auth.isAuthenticated ? `Xin chào, ${auth?.user?.name || auth?.user?.email || ""}` : 'Tài khoản',
      key: 'SubMenu',
      icon: <SettingOutlined />,
      children: [
        ...(auth.isAuthenticated ? [
          {
            label: <Link to={'/profile'}>Thông tin cá nhân</Link>,
            key: '/profile',
            icon: <UserOutlined />,
          },
          {
            label: <span onClick={() => {
              localStorage.removeItem('access_token');
              setAuth({ isAuthenticated: false, user: { email: "", name: "" } });
              setCurrent('/');
              navigate('/');
            }}>Đăng xuất</span>,
            key: 'logout',
          }
        ] : [
          {
            label: <Link to={'/login'}>Đăng nhập</Link>,
            key: '/login',
          },
          {
            label: <Link to={'/register'}>Đăng ký</Link>,
            key: '/register',
          }
        ]),
      ],
    },
  ];

  const onClick = (e) => {
    setCurrent(e.key);
  };

  return <Menu onClick={onClick} selectedKeys={[current]} mode="horizontal" items={items} />;

};

export default Header;
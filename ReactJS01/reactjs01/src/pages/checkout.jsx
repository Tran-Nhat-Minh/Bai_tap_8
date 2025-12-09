import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Button, notification, Card, Row, Col, Table, Space, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../components/context/AuthContext';
import { createOrderApi } from '../util/api';

const { TextArea } = Input;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [form] = Form.useForm();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      notification.warning({
        message: 'Cảnh báo',
        description: 'Bạn cần đăng nhập để thanh toán'
      });
      navigate('/login');
      return;
    }

    // Load cart from localStorage
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart:', error);
      }
    }
  }, [auth.isAuthenticated, navigate]);

  const columns = [
    {
      title: 'Sản phẩm',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `${price?.toLocaleString('vi-VN')} đ`,
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Tổng',
      key: 'total',
      render: (_, record) => `${(record.price * record.quantity)?.toLocaleString('vi-VN')} đ`,
    },
  ];

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Build order items from cart saved in localStorage
      const itemsPayload = cart.map(i => ({
        productId: i.productId || i._id || i.id,
        quantity: i.quantity || 1
      }));

      const shippingAddress = {
        name: values.name,
        phone: values.phone,
        address: values.address,
        email: values.email
      };

      const res = await createOrderApi(itemsPayload, shippingAddress, 'cod');
      if (res && res.EC === 0) {
        notification.success({ message: 'Thành công', description: 'Đặt hàng thành công!' });
        // Clear cart
        localStorage.removeItem('cart');
        setCart([]);
        // Navigate to orders page
        setTimeout(() => navigate('/orders'), 800);
      } else {
        throw new Error(res?.EM || 'Không thể tạo đơn hàng');
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Có lỗi xảy ra khi đặt hàng'
      });
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <Row justify="center" style={{ marginTop: '20px', marginBottom: '20px' }}>
        <Col xs={24} md={16} lg={12}>
          <Card>
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <p>Giỏ hàng của bạn đang trống</p>
              <Button type="primary" onClick={() => navigate('/products')}>
                Tiếp tục mua sắm
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    );
  }

  return (
    <Row justify="center" style={{ marginTop: '20px', marginBottom: '20px' }}>
      <Col xs={24} md={16} lg={16}>
        <Card title="Thanh toán">
          <Row gutter={16}>
            <Col xs={24} md={14}>
              <Card title="Thông tin giao hàng" style={{ marginBottom: '16px' }}>
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={onFinish}
                  autoComplete="off"
                  initialValues={{
                    name: auth.user?.name || '',
                    email: auth.user?.email || ''
                  }}
                >
                  <Form.Item
                    label="Họ và tên"
                    name="name"
                    rules={[
                      { required: true, message: 'Vui lòng nhập họ và tên!' },
                      { min: 2, message: 'Họ và tên phải có ít nhất 2 ký tự!' }
                    ]}
                  >
                    <Input placeholder="Nhập họ và tên" />
                  </Form.Item>

                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: 'Vui lòng nhập email!' },
                      { type: 'email', message: 'Email không hợp lệ!' }
                    ]}
                  >
                    <Input placeholder="Nhập email" />
                  </Form.Item>

                  <Form.Item
                    label="Số điện thoại"
                    name="phone"
                    rules={[
                      { required: true, message: 'Vui lòng nhập số điện thoại!' },
                      { pattern: /^[0-9]{10,11}$/, message: 'Số điện thoại không hợp lệ!' }
                    ]}
                  >
                    <Input placeholder="Nhập số điện thoại" />
                  </Form.Item>

                  <Form.Item
                    label="Địa chỉ"
                    name="address"
                    rules={[
                      { required: true, message: 'Vui lòng nhập địa chỉ!' }
                    ]}
                  >
                    <TextArea rows={3} placeholder="Nhập địa chỉ giao hàng" />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block size="large">
                      Đặt hàng
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>

            <Col xs={24} md={10}>
              <Card title="Đơn hàng">
                <Table
                  columns={columns}
                  dataSource={cart}
                  pagination={false}
                  size="small"
                />
                <Divider />
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Tạm tính:</span>
                    <span>{total.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Phí vận chuyển:</span>
                    <span>0 đ</span>
                  </div>
                  <Divider />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold' }}>
                    <span>Tổng cộng:</span>
                    <span style={{ color: '#f5222d' }}>{total.toLocaleString('vi-VN')} đ</span>
                  </div>
                </Space>
              </Card>
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
};

export default CheckoutPage;


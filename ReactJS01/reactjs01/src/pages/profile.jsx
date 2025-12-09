import React, { useState, useEffect } from 'react';
import { Form, Input, Button, notification, Card, Row, Col } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getAccountApi, updateUserProfileApi } from '../util/api';
import { useContext } from 'react';
import { AuthContext } from '../components/context/AuthContext';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { auth, setAuth } = useContext(AuthContext);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate('/login');
      return;
    }

    const loadProfile = async () => {
      try {
        const res = await getAccountApi();
        if (res && res.EC === 0) {
          form.setFieldsValue({
            name: res.data.name,
            email: res.data.email
          });
        }
      } catch (error) {
        notification.error({
          message: 'Lỗi',
          description: 'Không thể tải thông tin tài khoản'
        });
      } finally {
        setLoadingData(false);
      }
    };
    loadProfile();
  }, [auth.isAuthenticated, navigate, form]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await updateUserProfileApi(values);

      if (res && res.EC === 0) {
        notification.success({
          message: 'Thành công',
          description: 'Cập nhật thông tin thành công'
        });
        
        // Update auth context
        setAuth({
          ...auth,
          user: {
            ...auth.user,
            name: res.data.name,
            email: res.data.email
          }
        });
      } else {
        notification.error({
          message: 'Lỗi',
          description: res?.EM || 'Có lỗi xảy ra'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Có lỗi xảy ra'
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Đang tải...</div>;
  }

  return (
    <Row justify="center" style={{ marginTop: '20px', marginBottom: '20px' }}>
      <Col xs={24} md={16} lg={12}>
        <Card title="Cập nhật thông tin cá nhân">
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
          >
            <Form.Item
              label="Tên"
              name="name"
              rules={[
                { min: 2, message: 'Tên phải có ít nhất 2 ký tự!' }
              ]}
            >
              <Input placeholder="Nhập tên của bạn" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input placeholder="Nhập email của bạn" />
            </Form.Item>

            <Form.Item
              label="Password mới (để trống nếu không muốn đổi)"
              name="password"
              rules={[
                { min: 8, message: 'Password phải có ít nhất 8 ký tự!' },
                {
                  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                  message: 'Password phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 số!'
                }
              ]}
            >
              <Input.Password placeholder="Nhập password mới" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                Cập nhật
              </Button>
            </Form.Item>

            <Form.Item>
              <Button onClick={() => navigate('/')} block>
                Quay lại
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
    </Row>
  );
};

export default ProfilePage;


import React, { useState, useEffect } from 'react';
import { Form, Input, Button, notification, Card, Row, Col } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { createCategoryApi, updateCategoryApi, getCategoryByIdApi } from '../util/api';

const { TextArea } = Input;

const CategoryFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      const loadCategory = async () => {
        try {
          const res = await getCategoryByIdApi(id);
          if (res && res.EC === 0) {
            form.setFieldsValue(res.data);
          }
        } catch (error) {
          notification.error({
            message: 'Lỗi',
            description: 'Không thể tải thông tin danh mục'
          });
        }
      };
      loadCategory();
    }
  }, [id, isEdit, form]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      let res;
      if (isEdit) {
        res = await updateCategoryApi(id, values);
      } else {
        res = await createCategoryApi(values);
      }

      if (res && res.EC === 0) {
        notification.success({
          message: 'Thành công',
          description: isEdit ? 'Cập nhật danh mục thành công' : 'Tạo danh mục thành công'
        });
        navigate('/products');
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

  return (
    <Row justify="center" style={{ marginTop: '20px', marginBottom: '20px' }}>
      <Col xs={24} md={16} lg={12}>
        <Card title={isEdit ? 'Chỉnh sửa danh mục' : 'Tạo danh mục mới'}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
          >
            <Form.Item
              label="Tên danh mục"
              name="name"
              rules={[
                { required: true, message: 'Vui lòng nhập tên danh mục!' },
                { min: 2, message: 'Tên danh mục phải có ít nhất 2 ký tự!' }
              ]}
            >
              <Input placeholder="Nhập tên danh mục" />
            </Form.Item>

            <Form.Item
              label="Mô tả"
              name="description"
            >
              <TextArea rows={4} placeholder="Nhập mô tả danh mục" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                {isEdit ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </Form.Item>

            <Form.Item>
              <Button onClick={() => navigate('/products')} block>
                Hủy
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
    </Row>
  );
};

export default CategoryFormPage;


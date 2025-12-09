import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Button, notification, Card, Row, Col, Select } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { createProductApi, updateProductApi, getProductByIdApi, getCategoriesApi } from '../util/api';

const { TextArea } = Input;
const { Option } = Select;

const ProductFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await getCategoriesApi();
        if (res && res.EC === 0) {
          setCategories(res.data || []);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    loadCategories();

    if (isEdit) {
      const loadProduct = async () => {
        try {
          const res = await getProductByIdApi(id);
          if (res && res.EC === 0) {
            form.setFieldsValue(res.data);
          }
        } catch (error) {
          notification.error({
            message: 'Lỗi',
            description: 'Không thể tải thông tin sản phẩm'
          });
        }
      };
      loadProduct();
    }
  }, [id, isEdit, form]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Ensure categoryId is a string
      const formData = {
        ...values,
        categoryId: String(values.categoryId)
      };
      
      let res;
      if (isEdit) {
        res = await updateProductApi(id, formData);
      } else {
        res = await createProductApi(formData);
      }

      if (res && res.EC === 0) {
        notification.success({
          message: 'Thành công',
          description: isEdit ? 'Cập nhật sản phẩm thành công' : 'Tạo sản phẩm thành công'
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
        <Card title={isEdit ? 'Chỉnh sửa sản phẩm' : 'Tạo sản phẩm mới'}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
          >
            <Form.Item
              label="Tên sản phẩm"
              name="name"
              rules={[
                { required: true, message: 'Vui lòng nhập tên sản phẩm!' },
                { min: 2, message: 'Tên sản phẩm phải có ít nhất 2 ký tự!' }
              ]}
            >
              <Input placeholder="Nhập tên sản phẩm" />
            </Form.Item>

            <Form.Item
              label="Mô tả"
              name="description"
            >
              <TextArea rows={4} placeholder="Nhập mô tả sản phẩm" />
            </Form.Item>

            <Form.Item
              label="Giá"
              name="price"
              rules={[
                { required: true, message: 'Vui lòng nhập giá!' },
                { type: 'number', min: 0, message: 'Giá phải lớn hơn hoặc bằng 0!' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Nhập giá sản phẩm"
                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value.replace(/\$\s?|(,*)/g, '')}
              />
            </Form.Item>

            <Form.Item
              label="Số lượng"
              name="quantity"
              rules={[
                { required: true, message: 'Vui lòng nhập số lượng!' },
                { type: 'number', min: 0, message: 'Số lượng phải lớn hơn hoặc bằng 0!' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Nhập số lượng"
                min={0}
              />
            </Form.Item>

            <Form.Item
              label="Danh mục"
              name="categoryId"
              rules={[
                { required: true, message: 'Vui lòng chọn danh mục!' }
              ]}
            >
              <Select placeholder="Chọn danh mục" showSearch optionFilterProp="children">
                {categories.map(category => (
                  <Option key={category._id} value={category._id}>
                    {category.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="URL hình ảnh"
              name="image"
              rules={[
                { type: 'url', message: 'URL không hợp lệ!' }
              ]}
            >
              <Input placeholder="https://example.com/image.jpg" />
            </Form.Item>

            <Form.Item
              label="Khuyến mãi (%)"
              name="promotion"
              rules={[
                { type: 'number', min: 0, max: 100, message: 'Khuyến mãi phải từ 0 đến 100%!' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Nhập % khuyến mãi (0-100)"
                min={0}
                max={100}
              />
            </Form.Item>

            <Form.Item
              label="Lượt xem (ban đầu)"
              name="views"
              rules={[
                { type: 'number', min: 0, message: 'Lượt xem phải >= 0!' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Nhập số lượt xem ban đầu"
                min={0}
              />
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

export default ProductFormPage;


import React, { useState, useEffect, useContext } from 'react';
import { Row, Col, Card, Spin, notification, Empty, Button } from 'antd';
import { HeartOutlined, ShoppingOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../components/context/AuthContext';
import { getWishlistApi, removeFromWishlistApi } from '../util/api';

const { Meta } = Card;

const WishlistPage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      notification.warning({
        message: 'Yêu cầu đăng nhập',
        description: 'Vui lòng đăng nhập để xem danh sách yêu thích'
      });
      navigate('/login');
      return;
    }
    loadWishlist();
  }, [auth.isAuthenticated, navigate]);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const res = await getWishlistApi();
      if (res && res.EC === 0) {
        setWishlist(res.data || []);
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể tải danh sách yêu thích'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    try {
      const res = await removeFromWishlistApi(productId);
      if (res && res.EC === 0) {
        notification.success({ message: 'Đã xóa khỏi danh sách yêu thích' });
        loadWishlist();
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: error.message || 'Không thể xóa'
      });
    }
  };

  const getFinalPrice = (product) => {
    const price = product.price || 0;
    const promotion = product.promotion || 0;
    if (promotion > 0 && price > 0) {
      return price * (1 - promotion / 100);
    }
    return price;
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
        <HeartOutlined style={{ fontSize: 24, color: '#f5222d' }} />
        <h2>Sản phẩm yêu thích</h2>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 50 }}>
          <Spin size="large" />
        </div>
      ) : wishlist.length === 0 ? (
        <Empty description="Chưa có sản phẩm yêu thích nào" />
      ) : (
        <Row gutter={[16, 16]}>
          {wishlist.map((product) => {
            const finalPrice = getFinalPrice(product);
            return (
              <Col xs={24} sm={12} md={8} lg={6} key={product._id || product.id}>
                <Card
                  hoverable
                  cover={
                    product.image ? (
                      <img
                        alt={product.name}
                        src={product.image}
                        style={{ height: 200, objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ height: 200, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ShoppingOutlined style={{ fontSize: 48, color: '#ccc' }} />
                      </div>
                    )
                  }
                  actions={[
                    <Button
                      type="link"
                      onClick={() => navigate(`/products/${product._id}`)}
                    >
                      Xem chi tiết
                    </Button>,
                    <Button
                      type="link"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemove(product._id)}
                    >
                      Xóa
                    </Button>
                  ]}
                >
                  <Meta
                    title={product.name}
                    description={
                      <div>
                        <div style={{ marginBottom: 8 }}>
                          {product.promotion > 0 ? (
                            <>
                              <span style={{ textDecoration: 'line-through', color: '#999', fontSize: 12, marginRight: 8 }}>
                                {(product.price || 0).toLocaleString('vi-VN')} đ
                              </span>
                              <span style={{ fontWeight: 'bold', color: '#f5222d' }}>
                                {finalPrice.toLocaleString('vi-VN')} đ
                              </span>
                            </>
                          ) : (
                            <span style={{ fontWeight: 'bold', color: '#f5222d' }}>
                              {finalPrice.toLocaleString('vi-VN')} đ
                            </span>
                          )}
                        </div>
                        {product.addedAt && (
                          <div style={{ fontSize: 12, color: '#999' }}>
                            Đã thêm: {new Date(product.addedAt).toLocaleDateString('vi-VN')}
                          </div>
                        )}
                      </div>
                    }
                  />
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
};

export default WishlistPage;


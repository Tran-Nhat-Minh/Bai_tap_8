import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Spin, notification, Button, Rate, Input, Space, Divider, Tag, Empty } from 'antd';
import { HeartOutlined, HeartFilled, ShoppingCartOutlined, StarOutlined, UserOutlined } from '@ant-design/icons';
import { AuthContext } from '../components/context/AuthContext';
import {
  getProductByIdApi,
  addToWishlistApi,
  removeFromWishlistApi,
  checkWishlistApi,
  getProductReviewsApi,
  getSimilarProductsApi,
  addViewedProductApi
} from '../util/api';

const { TextArea } = Input;

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState({ reviews: [], total: 0, averageRating: 0 });
  const [similarProducts, setSimilarProducts] = useState([]);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);
  

  useEffect(() => {
    if (id) {
      loadProduct();
      loadReviews();
      loadSimilarProducts();
      if (auth.isAuthenticated) {
        checkWishlistStatus();
        // Track view
        addViewedProductApi(id).catch(console.error);
      }
    }
  }, [id, auth.isAuthenticated]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const res = await getProductByIdApi(id);
      if (res && res.EC === 0) {
        setProduct(res.data);
      }
    } catch (error) {
      notification.error({ message: 'Lỗi', description: 'Không thể tải thông tin sản phẩm' });
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const res = await getProductReviewsApi(id);
      if (res && res.EC === 0) {
        setReviews(res.data);
      }
    } catch (error) {
      console.error('Load reviews error:', error);
    }
  };

  const loadSimilarProducts = async () => {
    try {
      const res = await getSimilarProductsApi(id);
      if (res && res.EC === 0) {
        setSimilarProducts(res.data || []);
      }
    } catch (error) {
      console.error('Load similar products error:', error);
    }
  };

  const checkWishlistStatus = async () => {
    try {
      const res = await checkWishlistApi(id);
      if (res && res.EC === 0) {
        setIsInWishlist(res.data.isInWishlist);
      }
    } catch (error) {
      console.error('Check wishlist error:', error);
    }
  };

  const handleWishlistToggle = async () => {
    if (!auth.isAuthenticated) {
      notification.warning({ message: 'Yêu cầu đăng nhập', description: 'Vui lòng đăng nhập để thêm vào yêu thích' });
      navigate('/login');
      return;
    }

    try {
      if (isInWishlist) {
        await removeFromWishlistApi(id);
        setIsInWishlist(false);
        notification.success({ message: 'Đã xóa khỏi danh sách yêu thích' });
      } else {
        await addToWishlistApi(id);
        setIsInWishlist(true);
        notification.success({ message: 'Đã thêm vào danh sách yêu thích' });
      }
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message || 'Không thể cập nhật danh sách yêu thích' });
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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!product) {
    return <Empty description="Không tìm thấy sản phẩm" />;
  }

  const finalPrice = getFinalPrice(product);

  return (
    <div style={{ padding: 20 }}>
      <Row gutter={[24, 24]}>
        {/* Product Info */}
        <Col xs={24} md={12}>
          <Card>
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                style={{ width: '100%', borderRadius: 8, marginBottom: 16 }}
              />
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h1>{product.name}</h1>
              <Button
                type={isInWishlist ? 'primary' : 'default'}
                icon={isInWishlist ? <HeartFilled /> : <HeartOutlined />}
                onClick={handleWishlistToggle}
              >
                {isInWishlist ? 'Đã yêu thích' : 'Yêu thích'}
              </Button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Rate disabled value={reviews.averageRating} allowHalf />
                <span>({reviews.total} đánh giá)</span>
              </Space>
            </div>
            <div style={{ marginBottom: 16 }}>
              {product.promotion > 0 ? (
                <div>
                  <div style={{ textDecoration: 'line-through', color: '#999', fontSize: 18 }}>
                    {(product.price || 0).toLocaleString('vi-VN')} đ
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#f5222d' }}>
                    {finalPrice.toLocaleString('vi-VN')} đ
                  </div>
                  <Tag color="red">-{product.promotion}%</Tag>
                </div>
              ) : (
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#f5222d' }}>
                  {finalPrice.toLocaleString('vi-VN')} đ
                </div>
              )}
            </div>
            <div style={{ marginBottom: 16 }}>
              <p>{product.description}</p>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Space>
                <span>Số lượng còn lại: <strong>{product.quantity || 0}</strong></span>
                {product.purchaseCount && (
                  <span>Đã bán: <strong>{product.purchaseCount.totalPurchased || 0}</strong></span>
                )}
                {product.viewCount !== undefined && (
                  <span>Lượt xem: <strong>{product.viewCount}</strong></span>
                )}
              </Space>
            </div>
            <Button
              type="primary"
              size="large"
              icon={<ShoppingCartOutlined />}
              block
              onClick={() => navigate('/cart')}
            >
              Thêm vào giỏ hàng
            </Button>
          </Card>
        </Col>

        {/* Reviews */}
        <Col xs={24} md={12}>
          <Card title="Đánh giá sản phẩm">
                <div style={{ marginBottom: 24 }}>
                  <p>Để đảm bảo tính xác thực, bạn chỉ có thể đánh giá sản phẩm sau khi đơn hàng đã được hoàn tất (đã giao).</p>
                  <p>Vui lòng vào <a onClick={() => navigate('/orders')}>Đơn hàng của tôi</a> để đánh giá sản phẩm từng đơn hàng.</p>
                </div>

            <Divider />

            <div>
              <h3>Đánh giá ({reviews.total})</h3>
              {reviews.reviews.length === 0 ? (
                <Empty description="Chưa có đánh giá nào" />
              ) : (
                reviews.reviews.map((review) => (
                  <Card key={review._id} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Space>
                        <UserOutlined />
                        <span>{(review.reviewer && (review.reviewer.name || review.reviewer.email)) || 'Người dùng'}</span>
                        {review.verifiedPurchase && <Tag color="green">Đã mua</Tag>}
                      </Space>
                      <Rate disabled value={review.rating} />
                    </div>
                    <p>{review.comment}</p>
                    <div style={{ fontSize: 12, color: '#999' }}>
                      {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </Card>
        </Col>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <Col xs={24}>
            <Card title="Sản phẩm tương tự">
              <Row gutter={[16, 16]}>
                {similarProducts.map((similar) => {
                  const similarPrice = getFinalPrice(similar);
                  return (
                    <Col xs={12} sm={8} md={6} key={similar._id}>
                      <Card
                        hoverable
                        cover={
                          similar.image ? (
                            <img
                              alt={similar.name}
                              src={similar.image}
                              style={{ height: 150, objectFit: 'cover' }}
                            />
                          ) : (
                            <div style={{ height: 150, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <ShoppingCartOutlined style={{ fontSize: 32, color: '#ccc' }} />
                            </div>
                          )
                        }
                        onClick={() => navigate(`/products/${similar._id}`)}
                      >
                        <Card.Meta
                          title={similar.name}
                          description={
                            <div>
                              <div style={{ fontWeight: 'bold', color: '#f5222d' }}>
                                {similarPrice.toLocaleString('vi-VN')} đ
                              </div>
                              {similar.views && (
                                <div style={{ fontSize: 12, color: '#999' }}>
                                  {similar.views} lượt xem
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
            </Card>
          </Col>
        )}
      </Row>
    </div>
  );
};

export default ProductDetailPage;


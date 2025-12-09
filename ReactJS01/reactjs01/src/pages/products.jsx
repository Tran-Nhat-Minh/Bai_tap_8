import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Row, Col, Card, Spin, notification, Input, Button, Space, Empty, 
  Select, Slider, InputNumber, Checkbox, Divider, Tag, Collapse
} from 'antd';
import { ShoppingOutlined, PlusOutlined, FilterOutlined, ClearOutlined, FireOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { getProductsApi, getCategoriesApi, searchProductsApi } from '../util/api';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../components/context/AuthContext';
import { PrimaryButton } from '@cart-ui';
import { addToCartGql } from '../util/cartGraphql';

const { Meta } = Card;
const { Option } = Select;

const ProductsPage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter states
  const [priceRange, setPriceRange] = useState([0, 100000000]);
  const [hasPromotion, setHasPromotion] = useState(false);
  const [minViews, setMinViews] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  
  const limit = 10000; // fetch all once, filter on front-end
  const isAdmin = auth?.user?.role === 'admin';

  // Load categories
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
  }, []);

  // Load all products once
  const loadedOnceRef = useRef(false);

  const loadAllProducts = useCallback(async () => {
    if (loadedOnceRef.current || loading) return;
    loadedOnceRef.current = true;
    setLoading(true);
    try {
      const res = await getProductsApi(0, limit, null);
      if (res && res.EC === 0) {
        const list = res.data || [];
        setAllProducts(list);
        setTotal(list.length);
        setHasMore(false);
        setSkip(list.length);
      } else {
        notification.error({
          message: 'Lỗi',
          description: res?.EM || 'Không thể tải sản phẩm'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Có lỗi xảy ra khi tải sản phẩm'
      });
    } finally {
      setLoading(false);
    }
  }, [limit, loading]);

  useEffect(() => {
    loadAllProducts();
  }, [loadAllProducts]);

  // Apply filters on front-end
  const applyFilters = useCallback(() => {
    let filtered = [...allProducts];

    if (selectedCategory) {
      filtered = filtered.filter(p => p.categoryId == selectedCategory);
    }

    if (searchTerm && searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(p => 
        (p.name || '').toLowerCase().includes(term) ||
        (p.description || '').toLowerCase().includes(term)
      );
    }

    // price range with promotion
    filtered = filtered.filter(p => {
      const promo = p.promotion || 0;
      const price = p.price || 0;
      const finalPrice = promo > 0 ? price * (1 - promo / 100) : price;
      return finalPrice >= priceRange[0] && finalPrice <= priceRange[1];
    });

    if (hasPromotion) {
      filtered = filtered.filter(p => (p.promotion || 0) > 0);
    }

    if (minViews > 0) {
      filtered = filtered.filter(p => (p.views || 0) >= minViews);
    }

    if (inStock) {
      filtered = filtered.filter(p => (p.quantity || 0) > 0);
    }

    // sort
    const sorted = [...filtered];
    switch (sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => {
          const pa = (a.promotion > 0 ? a.price * (1 - a.promotion / 100) : a.price) || 0;
          const pb = (b.promotion > 0 ? b.price * (1 - b.promotion / 100) : b.price) || 0;
          return pa - pb;
        });
        break;
      case 'price_desc':
        sorted.sort((a, b) => {
          const pa = (a.promotion > 0 ? a.price * (1 - a.promotion / 100) : a.price) || 0;
          const pb = (b.promotion > 0 ? b.price * (1 - b.promotion / 100) : b.price) || 0;
          return pb - pa;
        });
        break;
      case 'views_desc':
        sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case 'promotion_desc':
        sorted.sort((a, b) => (b.promotion || 0) - (a.promotion || 0));
        break;
      case 'newest':
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'relevance':
      default:
        // keep as-is
        break;
    }

    setProducts(sorted);
    setTotal(sorted.length);
    setHasMore(false);
    setSkip(sorted.length);
  }, [allProducts, selectedCategory, searchTerm, priceRange, hasPromotion, minViews, inStock, sortBy]);

  // Re-apply filters when dependencies change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
    setSkip(0);
    setHasMore(false);
  };

  const handleAllCategories = () => {
    setSelectedCategory(null);
    setSkip(0);
    setHasMore(false);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    setPriceRange([0, 100000000]);
    setHasPromotion(false);
    setMinViews(0);
    setInStock(false);
    setSortBy('relevance');
    setSkip(0);
  };

  const getFinalPrice = (product) => {
    const price = product.price || 0;
    const promotion = product.promotion || 0;
    if (promotion > 0 && price > 0) {
      return price * (1 - promotion / 100);
    }
    return price;
  };

  const handleAddToCart = async (product) => {
    if (!auth.isAuthenticated) {
      notification.warning({
        message: 'Đăng nhập để thêm giỏ hàng',
        description: 'Vui lòng đăng nhập trước khi thêm sản phẩm'
      });
      navigate('/login');
      return;
    }
    try {
      await addToCartGql(product._id, 1);
      notification.success({
        message: 'Đã thêm vào giỏ',
        description: `${product.name || 'Sản phẩm'} đã được thêm`
      });
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: error.message || 'Không thêm được sản phẩm'
      });
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <Row gutter={[16, 16]}>
        {/* Sidebar - Categories & Filters */}
        <Col xs={24} sm={24} md={6} lg={6}>
          <Card title="Danh mục" style={{ marginBottom: '16px' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type={selectedCategory === null ? 'primary' : 'default'}
                block
                onClick={handleAllCategories}
              >
                Tất cả
              </Button>
              {categories.map(category => (
                <Button
                  key={category._id}
                  type={selectedCategory == category._id ? 'primary' : 'default'}
                  block
                  onClick={() => handleCategoryClick(category._id)}
                >
                  {category.name}
                </Button>
              ))}
            </Space>
          </Card>

          {/* Filters */}
          <Card 
            title={
              <Space>
                <FilterOutlined />
                <span>Bộ lọc</span>
              </Space>
            }
            extra={
              <Button 
                type="link" 
                size="small"
                onClick={handleClearFilters}
                icon={<ClearOutlined />}
              >
                Xóa
              </Button>
            }
          >
            <Collapse 
              defaultActiveKey={[]} 
              ghost
              items={[
                {
                  key: 'price',
                  label: 'Giá',
                  children: (
                    <div>
                      <Slider
                        range
                        min={0}
                        max={100000000}
                        step={1000000}
                        value={priceRange}
                        onChange={setPriceRange}
                        formatter={(value) => `${(value / 1000000).toFixed(0)}M đ`}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                        <InputNumber
                          value={priceRange[0]}
                          onChange={(val) => setPriceRange([val || 0, priceRange[1]])}
                          formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          parser={value => value.replace(/\$\s?|(,*)/g, '')}
                          style={{ width: '45%' }}
                          placeholder="Từ"
                        />
                        <InputNumber
                          value={priceRange[1]}
                          onChange={(val) => setPriceRange([priceRange[0], val || 100000000])}
                          formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          parser={value => value.replace(/\$\s?|(,*)/g, '')}
                          style={{ width: '45%' }}
                          placeholder="Đến"
                        />
                      </div>
                    </div>
                  )
                },
                {
                  key: 'other',
                  label: 'Khác',
                  children: (
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Checkbox 
                        checked={hasPromotion}
                        onChange={(e) => setHasPromotion(e.target.checked)}
                      >
                        Có khuyến mãi
                      </Checkbox>
                      <Checkbox 
                        checked={inStock}
                        onChange={(e) => setInStock(e.target.checked)}
                      >
                        Còn hàng
                      </Checkbox>
                      <div>
                        <div style={{ marginBottom: '8px' }}>Lượt xem tối thiểu:</div>
                        <InputNumber
                          value={minViews}
                          onChange={setMinViews}
                          min={0}
                          style={{ width: '100%' }}
                          placeholder="0"
                        />
                      </div>
                    </Space>
                  )
                }
              ]}
            />
          </Card>

          {isAdmin && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              block
              onClick={() => navigate('/products/create')}
              style={{ marginTop: '16px' }}
            >
              Tạo sản phẩm
            </Button>
          )}
        </Col>

        {/* Main Content - Products */}
        <Col xs={24} sm={24} md={18} lg={18}>
          <Card
            title={
              <Space>
                <ShoppingOutlined />
                <span>Sản phẩm</span>
                {selectedCategory && (
                  <Tag color="blue">
                    {categories.find(c => c._id == selectedCategory)?.name}
                  </Tag>
                )}
                {total > 0 && (
                  <Tag>{total} sản phẩm</Tag>
                )}
              </Space>
            }
            extra={
              <Space>
                <Select
                  placeholder="Sắp xếp"
                  style={{ width: 150 }}
                  value={sortBy}
                  onChange={setSortBy}
                >
                  <Option value="relevance">Liên quan</Option>
                  <Option value="price_asc">Giá: Thấp → Cao</Option>
                  <Option value="price_desc">Giá: Cao → Thấp</Option>
                  <Option value="views_desc">Xem nhiều nhất</Option>
                  <Option value="promotion_desc">Khuyến mãi nhiều</Option>
                  <Option value="newest">Mới nhất</Option>
                </Select>
                <Space.Compact>
                  <Input
                    placeholder="Tìm kiếm..."
                    allowClear
                    style={{ width: 200 }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onPressEnter={() => {
                      setSkip(0);
                    }}
                  />
                  <Button 
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={() => {
                      setSkip(0);
                    }}
                  >
                    Tìm
                  </Button>
                </Space.Compact>
              </Space>
            }
          >
            {loading && products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
              </div>
            ) : products.length === 0 ? (
              <Empty description="Không có sản phẩm nào" />
            ) : (
              <>
                <Row gutter={[16, 16]}>
                  {products.map((product, index) => {
                    const finalPrice = getFinalPrice(product) || 0;
                    return (
                      <Col
                        xs={24}
                        sm={12}
                        md={8}
                        lg={6}
                        key={product._id || product.id || `${product.name || 'prod'}-${index}`}
                      >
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
                            isAdmin && (
                              <Button
                                type="link"
                                onClick={() => navigate(`/products/${product._id}/edit`)}
                              >
                                Sửa
                              </Button>
                            )
                          ].filter(Boolean)}
                        >
                          <Meta
                            title={
                              <div>
                                {product.name}
                                {product.promotion > 0 && (
                                  <Tag color="red" style={{ marginLeft: '8px' }}>
                                    -{product.promotion}%
                                  </Tag>
                                )}
                              </div>
                            }
                            description={
                              <div>
                                <div style={{ marginBottom: '8px', fontSize: '12px', color: '#666' }}>
                                  {product.description?.substring(0, 60)}...
                                </div>
                                <div style={{ marginBottom: '8px' }}>
                                  {product.promotion > 0 && product.price ? (
                                    <Space direction="vertical" size={0}>
                                      <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '12px' }}>
                                        {(product.price || 0).toLocaleString('vi-VN')} đ
                                      </span>
                                      <span style={{ fontWeight: 'bold', color: '#f5222d', fontSize: '16px' }}>
                                        {(finalPrice || 0).toLocaleString('vi-VN')} đ
                                      </span>
                                    </Space>
                                  ) : (
                                    <span style={{ fontWeight: 'bold', color: '#f5222d', fontSize: '16px' }}>
                                      {(finalPrice || 0).toLocaleString('vi-VN')} đ
                                    </span>
                                  )}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#999' }}>
                                  <span>
                                    <EyeOutlined /> {product.views || 0}
                                  </span>
                                  <span>
                                    Còn: {product.quantity || 0}
                                  </span>
                                </div>
                              <div style={{ marginTop: 8 }}>
                                <PrimaryButton block onClick={() => handleAddToCart(product)}>
                                  Thêm vào giỏ
                                </PrimaryButton>
                              </div>
                              </div>
                            }
                          />
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
                {loading && products.length > 0 && (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <Spin />
                  </div>
                )}
                {!hasMore && products.length > 0 && (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    Đã hiển thị tất cả {total} sản phẩm
                  </div>
                )}
              </>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProductsPage;

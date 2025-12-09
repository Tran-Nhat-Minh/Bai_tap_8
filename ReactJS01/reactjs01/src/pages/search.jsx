import React, { useState, useEffect, useCallback } from 'react';
import { 
  Row, Col, Card, Input, Button, Space, Empty, Spin, Slider, Checkbox, Select, 
  InputNumber, Collapse, notification, Tag, Divider 
} from 'antd';
import { SearchOutlined, FilterOutlined, ClearOutlined, FireOutlined, EyeOutlined } from '@ant-design/icons';
import { searchProductsApi, getCategoriesApi } from '../util/api';
import { useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../components/context/AuthContext';

const { Option } = Select;
const { Meta } = Card;

const SearchPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useContext(AuthContext);
  
  // Parse URL search params
  const getSearchParams = () => {
    const params = new URLSearchParams(location.search);
    return {
      q: params.get('q') || '',
      categoryId: params.get('categoryId') || null,
      minPrice: params.get('minPrice') ? parseInt(params.get('minPrice')) : null,
      maxPrice: params.get('maxPrice') ? parseInt(params.get('maxPrice')) : null,
      hasPromotion: params.get('hasPromotion') === 'true',
      minViews: params.get('minViews') ? parseInt(params.get('minViews')) : null,
      inStock: params.get('inStock') === 'true',
      sortBy: params.get('sortBy') || 'relevance'
    };
  };
  
  const urlParams = getSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const limit = 20;

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState(urlParams.q);
  const [selectedCategory, setSelectedCategory] = useState(urlParams.categoryId);
  const [priceRange, setPriceRange] = useState([
    urlParams.minPrice || 0,
    urlParams.maxPrice || 1000000
  ]);
  const [hasPromotion, setHasPromotion] = useState(urlParams.hasPromotion);
  const [minViews, setMinViews] = useState(urlParams.minViews || 0);
  const [inStock, setInStock] = useState(urlParams.inStock);
  const [sortBy, setSortBy] = useState(urlParams.sortBy);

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

  // Load search results
  const loadSearchResults = useCallback(async (reset = false) => {
    if (loading) return;
    
    setLoading(true);
    try {
      const currentSkip = reset ? 0 : skip;
      const params = {
        searchTerm: searchTerm,
        categoryId: selectedCategory,
        minPrice: priceRange[0] > 0 ? priceRange[0] : null,
        maxPrice: priceRange[1] < 1000000 ? priceRange[1] : null,
        hasPromotion: hasPromotion || null,
        minViews: minViews > 0 ? minViews : null,
        inStock: inStock || null,
        sortBy: sortBy,
        skip: currentSkip,
        limit: limit
      };

      // Remove null values
      Object.keys(params).forEach(key => params[key] === null && delete params[key]);

      const res = await searchProductsApi(params);
      
      if (res && res.EC === 0) {
        const newProducts = res.data || [];
        if (reset) {
          setProducts(newProducts);
        } else {
          setProducts(prev => [...prev, ...newProducts]);
        }
        setHasMore(res.pagination?.hasMore || false);
        setTotal(res.pagination?.total || 0);
        setSkip(currentSkip + newProducts.length);
      } else {
        notification.error({
          message: 'Lỗi',
          description: res?.EM || 'Không thể tìm kiếm sản phẩm'
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Có lỗi xảy ra khi tìm kiếm'
      });
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategory, priceRange, hasPromotion, minViews, inStock, sortBy, skip, limit, loading]);

  // Initial search
  useEffect(() => {
    loadSearchResults(true);
  }, [searchTerm, selectedCategory, priceRange, hasPromotion, minViews, inStock, sortBy]);

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop !== document.documentElement.offsetHeight) {
        return;
      }
      if (hasMore && !loading) {
        loadSearchResults(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading, loadSearchResults]);

  const handleSearch = () => {
    setSkip(0);
    loadSearchResults(true);
    // Update URL params
    const params = new URLSearchParams();
    if (searchTerm) params.set('q', searchTerm);
    if (selectedCategory) params.set('categoryId', selectedCategory);
    if (priceRange[0] > 0) params.set('minPrice', priceRange[0]);
    if (priceRange[1] < 1000000) params.set('maxPrice', priceRange[1]);
    if (hasPromotion) params.set('hasPromotion', 'true');
    if (minViews > 0) params.set('minViews', minViews);
    if (inStock) params.set('inStock', 'true');
    if (sortBy !== 'relevance') params.set('sortBy', sortBy);
    navigate(`/search?${params.toString()}`, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    setPriceRange([0, 1000000]);
    setHasPromotion(false);
    setMinViews(0);
    setInStock(false);
    setSortBy('relevance');
    setSkip(0);
    navigate('/search', { replace: true });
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
    <div style={{ padding: '20px' }}>
      <Row gutter={[16, 16]}>
        {/* Search Bar */}
        <Col xs={24}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="Tìm kiếm sản phẩm (hỗ trợ tìm kiếm mờ)..."
                  size="large"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onPressEnter={handleSearch}
                  allowClear
                />
                <Button 
                  type="primary" 
                  size="large" 
                  icon={<SearchOutlined />}
                  onClick={handleSearch}
                >
                  Tìm
                </Button>
              </Space.Compact>
              
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Select
                    placeholder="Sắp xếp theo"
                    style={{ width: '100%' }}
                    value={sortBy}
                    onChange={setSortBy}
                  >
                    <Option value="relevance">Liên quan nhất</Option>
                    <Option value="price_asc">Giá: Thấp đến cao</Option>
                    <Option value="price_desc">Giá: Cao đến thấp</Option>
                    <Option value="views_desc">Xem nhiều nhất</Option>
                    <Option value="promotion_desc">Khuyến mãi nhiều nhất</Option>
                    <Option value="newest">Mới nhất</Option>
                    <Option value="oldest">Cũ nhất</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Button 
                    icon={<ClearOutlined />} 
                    onClick={handleClearFilters}
                    style={{ width: '100%' }}
                  >
                    Xóa bộ lọc
                  </Button>
                </Col>
              </Row>
            </Space>
          </Card>
        </Col>

        {/* Filters Sidebar */}
        <Col xs={24} sm={24} md={6} lg={6}>
          <Card 
            title={
              <Space>
                <FilterOutlined />
                <span>Bộ lọc</span>
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {/* Category Filter */}
              <div>
                <strong>Danh mục:</strong>
                <Select
                  placeholder="Tất cả danh mục"
                  style={{ width: '100%', marginTop: '8px' }}
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  allowClear
                >
                  {categories.map(category => (
                    <Option key={category._id} value={category._id}>
                      {category.name}
                    </Option>
                  ))}
                </Select>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              {/* Price Range */}
              <div>
                <strong>Khoảng giá:</strong>
                <div style={{ marginTop: '8px' }}>
                  <Slider
                    range
                    min={0}
                    max={1000000}
                    step={10000}
                    value={priceRange}
                    onChange={setPriceRange}
                    formatter={(value) => `${(value / 1000).toFixed(0)}k đ`}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <InputNumber
                      value={priceRange[0]}
                      onChange={(val) => setPriceRange([val || 0, priceRange[1]])}
                      formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={value => value.replace(/\$\s?|(,*)/g, '')}
                      style={{ width: '45%' }}
                    />
                    <InputNumber
                      value={priceRange[1]}
                      onChange={(val) => setPriceRange([priceRange[0], val || 1000000])}
                      formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={value => value.replace(/\$\s?|(,*)/g, '')}
                      style={{ width: '45%' }}
                    />
                  </div>
                </div>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              {/* Other Filters */}
              <div>
                <strong>Bộ lọc khác:</strong>
                <div style={{ marginTop: '8px' }}>
                  <Checkbox 
                    checked={hasPromotion}
                    onChange={(e) => setHasPromotion(e.target.checked)}
                  >
                    Có khuyến mãi
                  </Checkbox>
                  <br />
                  <Checkbox 
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    style={{ marginTop: '8px' }}
                  >
                    Còn hàng
                  </Checkbox>
                </div>
              </div>

              <Divider style={{ margin: '12px 0' }} />

              {/* Min Views */}
              <div>
                <strong>Số lượt xem tối thiểu:</strong>
                <InputNumber
                  value={minViews}
                  onChange={setMinViews}
                  min={0}
                  style={{ width: '100%', marginTop: '8px' }}
                  placeholder="0"
                />
              </div>
            </Space>
          </Card>
        </Col>

        {/* Results */}
        <Col xs={24} sm={24} md={18} lg={18}>
          <Card
            title={
              <Space>
                <SearchOutlined />
                <span>Kết quả tìm kiếm</span>
                {total > 0 && (
                  <Tag color="blue">{total} sản phẩm</Tag>
                )}
              </Space>
            }
          >
            {loading && products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
              </div>
            ) : products.length === 0 ? (
              <Empty description="Không tìm thấy sản phẩm nào" />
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
                                <span>No Image</span>
                              </div>
                            )
                          }
                          actions={[
                            <Button
                              type="link"
                              onClick={() => navigate(`/products/${product._id}`)}
                            >
                              Xem chi tiết
                            </Button>
                          ]}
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
                                <div style={{ marginBottom: '8px' }}>
                                  {product.description?.substring(0, 50)}...
                                </div>
                                <div style={{ marginBottom: '8px' }}>
                                  {product.promotion > 0 && product.price ? (
                                    <Space>
                                      <span style={{ textDecoration: 'line-through', color: '#999' }}>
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
                                    <EyeOutlined /> {product.views || 0} lượt xem
                                  </span>
                                  <span>
                                    Còn lại: {product.quantity || 0}
                                  </span>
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

export default SearchPage;


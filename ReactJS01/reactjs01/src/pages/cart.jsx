import React, { useEffect, useState, useContext, useMemo } from 'react';
import { Row, Col, Spin, notification, Empty } from 'antd';
import { PlusOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { CartItemCard, CartSummary, PrimaryButton, Modal, InputText } from '@cart-ui';
import { AuthContext } from '../components/context/AuthContext';
import {
  getCartGql,
  addToCartGql,
  updateCartItemGql,
  removeCartItemGql,
  selectCartItemsGql,
  checkoutSelectedGql
} from '../util/cartGraphql';

const CartPage = () => {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], totalQuantity: 0, totalAmount: 0 });
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ productId: '', quantity: 1 });

  const loadCart = async () => {
    setLoading(true);
    try {
      const data = await getCartGql();
      setCart(data?.cart || { items: [], totalQuantity: 0, totalAmount: 0 });
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message || 'Không lấy được giỏ hàng' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auth.isAuthenticated) {
      notification.warning({ message: 'Yêu cầu đăng nhập', description: 'Vui lòng đăng nhập để dùng giỏ hàng' });
      navigate('/login');
      return;
    }
    loadCart();
  }, [auth.isAuthenticated, navigate]);

  const handleAdd = async () => {
    try {
      const data = await addToCartGql(addForm.productId, Number(addForm.quantity) || 1);
      setCart(data?.addToCart || cart);
      notification.success({ message: 'Đã thêm vào giỏ' });
      setAddOpen(false);
      setAddForm({ productId: '', quantity: 1 });
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message });
    }
  };

  const handleQtyChange = async (id, quantity) => {
    try {
      const data = await updateCartItemGql(id, quantity);
      setCart(data?.updateCartItem || cart);
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message });
    }
  };

  const handleRemove = async (id) => {
    try {
      const data = await removeCartItemGql(id);
      setCart(data?.removeCartItem || cart);
      notification.success({ message: 'Đã xóa sản phẩm' });
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message });
    }
  };

  const handleToggle = async (id, selected) => {
    try {
      const data = await selectCartItemsGql([id], selected);
      setCart(data?.selectCartItems || cart);
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message });
    }
  };

  const handleSelectAll = async (checked) => {
    try {
      const ids = cart.items.map((i) => i.id);
      const data = await selectCartItemsGql(ids, checked);
      setCart(data?.selectCartItems || cart);
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message });
    }
  };

  const handleCheckout = async (items) => {
    try {
      const ids = items.map((i) => i.id);
      const data = await checkoutSelectedGql(ids);
      if (data?.checkoutSelected?.success) {
        setCart(data.checkoutSelected.cart);
        localStorage.setItem('cart', JSON.stringify(items));
        notification.success({
          message: 'Thanh toán thành công',
          description: `Đã thanh toán ${data.checkoutSelected.itemCount} sản phẩm, tổng ${data.checkoutSelected.paidTotal.toLocaleString('vi-VN')} đ`
        });
        navigate('/checkout');
      }
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message });
    }
  };

  const selectedItems = useMemo(
    () => cart.items.filter((i) => i.selected !== false),
    [cart.items]
  );

  return (
    <div style={{ padding: 20 }}>
      <Row gutter={16}>
        <Col xs={24} md={16} lg={17}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <ShoppingCartOutlined />
              <span>Giỏ hàng</span>
            </div>
            <PrimaryButton onClick={() => setAddOpen(true)} icon={<PlusOutlined />}>
              Thêm sản phẩm
            </PrimaryButton>
          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <Spin />
            </div>
          ) : cart.items.length === 0 ? (
            <Empty description="Chưa có sản phẩm trong giỏ" />
          ) : (
            cart.items.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                onQuantityChange={handleQtyChange}
                onRemove={handleRemove}
                onToggleSelect={handleToggle}
              />
            ))
          )}
        </Col>
        <Col xs={24} md={8} lg={7}>
          <CartSummary
            items={cart.items}
            onCheckout={handleCheckout}
            onSelectAll={handleSelectAll}
          />
        </Col>
      </Row>

      <Modal
        open={addOpen}
        title="Thêm sản phẩm vào giỏ"
        onClose={() => setAddOpen(false)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <PrimaryButton variant="ghost" onClick={() => setAddOpen(false)}>Hủy</PrimaryButton>
            <PrimaryButton onClick={handleAdd}>Thêm</PrimaryButton>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <InputText
            label="ID sản phẩm"
            placeholder="Nhập productId"
            value={addForm.productId}
            onChange={(e) => setAddForm({ ...addForm, productId: e.target.value })}
          />
          <InputText
            label="Số lượng"
            type="number"
            min={1}
            value={addForm.quantity}
            onChange={(e) => setAddForm({ ...addForm, quantity: Number(e.target.value) || 1 })}
          />
        </div>
      </Modal>
    </div>
  );
};

export default CartPage;


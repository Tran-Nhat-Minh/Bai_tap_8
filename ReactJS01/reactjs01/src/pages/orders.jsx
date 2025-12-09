import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Tag, Button, Modal, Rate, Input, notification, Empty } from 'antd';
import { getOrdersApi, getUserReviewsApi, addReviewApi } from '../util/api';

const { TextArea } = Input;

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reviewsByUser, setReviewsByUser] = useState([]);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null); // { orderId, product }
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadOrders();
    loadUserReviews();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await getOrdersApi();
      if (res && res.EC === 0) {
        setOrders(res.data || []);
      }
    } catch (error) {
      console.error('Load orders error', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserReviews = async () => {
    try {
      const res = await getUserReviewsApi();
      if (res && res.EC === 0) {
        setReviewsByUser(res.data || []);
      }
    } catch (error) {
      console.error('Load user reviews error', error);
    }
  };

  const hasReviewed = (productId) => {
    return reviewsByUser.some(r => String(r.productId) === String(productId));
  };

  const openReviewModal = (orderId, item) => {
    setCurrentItem({ orderId, product: item });
    setRating(5);
    setComment('');
    setReviewModalOpen(true);
  };

  const submitReview = async () => {
    if (!currentItem) return;
    setSubmitting(true);
    try {
      const pid = currentItem.product.productId || currentItem.product._id || currentItem.productId || currentItem.product?.id || currentItem.product?.productId;
      console.debug('Submitting review, resolved productId=', pid, 'orderId=', currentItem.orderId);
      if (!pid) {
        notification.error({ message: 'Lỗi', description: 'Không tìm thấy productId cho sản phẩm này. Vui lòng liên hệ hỗ trợ.' });
        setSubmitting(false);
        return;
      }
      const res = await addReviewApi(pid, rating, comment, [], currentItem.orderId);
      if (res && res.EC === 0) {
        notification.success({ message: 'Đã gửi đánh giá' });
        setReviewModalOpen(false);
        await loadUserReviews();
      } else {
        notification.error({ message: 'Lỗi', description: res?.EM || 'Không thể gửi đánh giá' });
      }
    } catch (error) {
      notification.error({ message: 'Lỗi', description: error.message || 'Không thể gửi đánh giá' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!orders || orders.length === 0) {
    return <Empty description="Bạn chưa có đơn hàng nào" />;
  }

  return (
    <div style={{ padding: 20 }}>
      <Row gutter={[16, 16]}>
        {orders.map(order => (
          <Col xs={24} key={order._id}>
            <Card title={`Đơn #${order._id}`} style={{ marginBottom: 12 }}>
              <div style={{ marginBottom: 12 }}>
                <strong>Trạng thái:</strong> <Tag>{order.status}</Tag>
                <div><strong>Ngày:</strong> {new Date(order.createdAt).toLocaleString('vi-VN')}</div>
                <div><strong>Tổng:</strong> {order.totalAmount?.toLocaleString('vi-VN')} đ</div>
              </div>

              <Table
                columns={[
                  { title: 'Sản phẩm', dataIndex: 'name', key: 'name' },
                  { title: 'Giá', dataIndex: 'price', key: 'price', render: v => `${v?.toLocaleString('vi-VN')} đ` },
                  { title: 'Số lượng', dataIndex: 'quantity', key: 'quantity' },
                  { title: 'Hành động', key: 'action', render: (_, item) => (
                    order.status === 'delivered' && !hasReviewed(item.productId) ? (
                      <Button type="primary" onClick={() => openReviewModal(order._id, item)}>Đánh giá</Button>
                    ) : (
                      hasReviewed(item.productId) ? <Tag>Đã đánh giá</Tag> : <Tag>Không thể đánh giá</Tag>
                    )
                  ) }
                ]}
                dataSource={order.items.map(i => ({ ...i, key: `${order._id}_${i.productId}` }))}
                pagination={false}
                size="small"
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Modal
        title={currentItem ? `Đánh giá ${currentItem.product?.name}` : 'Đánh giá'}
        open={reviewModalOpen}
        onOk={submitReview}
        onCancel={() => setReviewModalOpen(false)}
        okButtonProps={{ loading: submitting }}
      >
        <div style={{ marginBottom: 12 }}>
          <Rate value={rating} onChange={setRating} />
        </div>
        <TextArea rows={4} value={comment} onChange={e => setComment(e.target.value)} placeholder="Viết nhận xét của bạn..." />
      </Modal>
    </div>
  );
};

export default OrdersPage;

import { CrownOutlined, ShoppingOutlined } from '@ant-design/icons';
import { Result, Button, Space } from 'antd';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div style={{ padding: 20 }}>
      <Result
        icon={<CrownOutlined />}
        title="json web token (React/Node JS) - iotstar.vn"
        extra={
          <Space>
            <Link to="/products">
              <Button type="primary" icon={<ShoppingOutlined />} size="large">
                Xem sản phẩm
              </Button>
            </Link>
            <Link to="/login">
              <Button size="large">
                Đăng nhập
              </Button>
            </Link>
          </Space>
        }
      />
    </div>
  )
}

export default HomePage;
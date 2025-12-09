const { createUserService, loginService, getUserService, updateUserService } = require('../services/userService');

const createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                EC: 1,
                EM: "Thiếu thông tin bắt buộc (name, email, password)"
            });
        }

        // Call service
        const user = await createUserService(name, email, password);

        if (!user) {
            return res.status(400).json({
                EC: 2,
                EM: "Email đã tồn tại, vui lòng chọn email khác"
            });
        }

        return res.status(201).json({
            EC: 0,
            EM: "Tạo user thành công",
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log(">>> Error in createUser:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi server"
        });
    }
}

const createAdmin = async (req, res) => {
    try {
        // Only allow in development or with special secret key
        const isDevelopment = process.env.NODE_ENV !== 'production';
        const secretKey = req.body.secretKey;
        
        if (!isDevelopment && secretKey !== process.env.ADMIN_SECRET_KEY) {
            return res.status(403).json({
                EC: 403,
                EM: "Không có quyền tạo admin"
            });
        }

        const { name, email, password } = req.body;
        const defaultName = name || 'Admin User';
        const defaultEmail = email || 'admin@example.com';
        const defaultPassword = password || 'Admin123!';

        // Check if admin already exists
        const User = require('../models/user');
        const existingUser = await User.findOne({ email: defaultEmail });
        if (existingUser) {
            return res.status(200).json({
                EC: 0,
                EM: "Admin user đã tồn tại",
                data: {
                    _id: existingUser._id,
                    name: existingUser.name,
                    email: existingUser.email,
                    role: existingUser.role
                }
            });
        }

        // Create admin user with role 'admin'
        const user = await createUserService(defaultName, defaultEmail, defaultPassword, 'admin');

        if (!user) {
            return res.status(400).json({
                EC: 1,
                EM: "Không thể tạo admin user"
            });
        }

        return res.status(201).json({
            EC: 0,
            EM: "Tạo admin user thành công",
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            credentials: {
                email: defaultEmail,
                password: defaultPassword
            }
        });

    } catch (error) {
        console.log(">>> Error in createAdmin:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi server"
        });
    }
}

const handleLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                EC: 1,
                EM: "Thiếu email hoặc password"
            });
        }

        // Call service
        const result = await loginService(email, password);

        if (result && result.EC === 0) {
            return res.status(200).json({
                EC: 0,
                EM: "Login thành công",
                access_token: result.access_token,
                user: result.user
            });
        } else {
            return res.status(401).json({
                EC: result.EC,
                EM: result.EM
            });
        }

    } catch (error) {
        console.log(">>> Error in handleLogin:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi server"
        });
    }
}

const getUser = async (req, res) => {
    try {
        const users = await getUserService();

        return res.status(200).json({
            EC: 0,
            EM: "Lấy danh sách user thành công",
            data: users
        });

    } catch (error) {
        console.log(">>> Error in getUser:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi server"
        });
    }
}

const getAccount = async (req, res) => {
    try {
        // req.user được set từ middleware auth
        return res.status(200).json({
            EC: 0,
            EM: "Lấy thông tin account thành công",
            data: req.user
        });

    } catch (error) {
        console.log(">>> Error in getAccount:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi server"
        });
    }
}

const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const updateData = req.body;

        // Remove password from updateData if present, handle separately
        const { password, ...otherUpdates } = updateData;
        const finalUpdateData = { ...otherUpdates };
        if (password) {
            finalUpdateData.password = password;
        }

        const user = await updateUserService(userId, finalUpdateData);

        if (!user) {
            return res.status(404).json({
                EC: 1,
                EM: "Không tìm thấy người dùng"
            });
        }

        return res.status(200).json({
            EC: 0,
            EM: "Cập nhật thông tin thành công",
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.log(">>> Error in updateUserProfile:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi server"
        });
    }
};

module.exports = {
    createUser,
    createAdmin,
    handleLogin,
    getUser,
    getAccount,
    updateUserProfile
}

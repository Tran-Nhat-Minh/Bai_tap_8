require("dotenv").config();
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const auth = async (req, res, next) => {
    const white_lists = ["/", "/register", "/login"];
    if (white_lists.find(item => '/v1/api' + item === req.originalUrl)) {
        next();
    } else {
        if (req?.headers?.authorization?.split(' ')?.[1]) {
            const token = req.headers.authorization.split(' ')[1];
            //verify token
            try {
                const jwtSecret = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
                const decoded = jwt.verify(token, jwtSecret);
                
                // Fetch user from database to get role
                const user = await User.findOne({ email: decoded.email });
                
                if (!user) {
                    return res.status(401).json({
                        EC: 401,
                        EM: "Người dùng không tồn tại"
                    });
                }
                
                req.user = {
                    _id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role || 'user',
                    createdBy: "hoidanit"
                }
                console.log(">>> check token: ", decoded)
                next();
            } catch (error) {
                console.log(">>> Auth error:", error.message);
                return res.status(401).json({
                    EC: 401,
                    EM: error.message === 'jwt malformed' || error.message === 'invalid signature' 
                        ? "Token không hợp lệ" 
                        : error.message === 'jwt expired' 
                        ? "Token đã hết hạn" 
                        : "Token bị hết hạn/hoặc không hợp lệ"
                })
            }
        } else {
            return res.status(401).json({
                EC: 401,
                EM: "Bạn chưa truyền Access Token ở header/hoặc token bị hết hạn"
            })
        }
    }
}

module.exports = auth;
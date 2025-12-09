require("dotenv").config();
const User = require("../models/user");
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const saltRounds = 10;

const createUserService = async (name, email, password, role = "user") => {
  try {
    //check user exist
    const user = await User.findOne({ email });
    if (user) {
      console.log(`>>> user exist, chọn 1 email khác: ${email}`);
      return null;
    }

    //hash user password
    const hashPassword = await bcrypt.hash(password, saltRounds)
    //save user to database
    let result = await User.create({
      name: name,
      email: email,
      password: hashPassword,
      role: role
    })
    return result;

  } catch (error) {
    console.log(error);
    return null;
  }
}

const loginService = async (email, password) => {
  try {
    //fetch user by email
    const user = await User.findOne({ email: email });
    if (user) {
      //compare password
      const isMatchPassword = await bcrypt.compare(password, user.password);
      if (!isMatchPassword) {
        return {
          EC: 2,
          EM: "Email/Password không hợp lệ"
        }
      } else {
        //create an access token
        const payload = {
          email: user.email,
          name: user.name,
          role: user.role || 'user',
          _id: user._id
        }

        const jwtSecret = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
        const jwtExpire = process.env.JWT_EXPIRE || '7d';
        
        const access_token = jwt.sign(
          payload,
          jwtSecret,
          {
            expiresIn: jwtExpire
          }
        )
        return {
          EC: 0,
          access_token,
          user: {
            email: user.email,
            name: user.name
          }
        };
      }
    } else {
      return {
        EC: 1,
        EM: "Email/Password không hợp lệ"
      }
    }
  } catch (error) {
    console.log(error);
    return null;
  }
}

const getUserService = async () => {
  try {

    let result = await User.find({}).select("-password");
    return result;

  } catch (error) {
    console.log(error);
    return null;
  }
}

const updateUserService = async (userId, updateData) => {
  try {
    // Prepare update data
    const updateFields = {};
    if (updateData.name) updateFields.name = updateData.name;
    if (updateData.email) updateFields.email = updateData.email;
    if (updateData.password) {
      const hashPassword = await bcrypt.hash(updateData.password, saltRounds);
      updateFields.password = hashPassword;
    }
    
    // Use findByIdAndUpdate
    const user = await User.findByIdAndUpdate(userId, updateFields);
    return user;
  } catch (error) {
    console.log(error);
    return null;
  }
};

module.exports = {
  createUserService, loginService, getUserService, updateUserService
}
const userModel = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

const addLogin = async(req, res) => {
    try {
        const {emailOrPhone, password} = req.body;

        if (!emailOrPhone || !password) {
            return res.status(400).json({
                message: "Email/Phone and password are required"
            });
        }

        const userLogin = await userModel.findOne({
            where: {
                [Op.or]: [
                    { email: emailOrPhone },
                    { phoneNumber: emailOrPhone }
                ]
            }
        });
        if(!userLogin){
            return res.status(404).json({
                message: "User not Found"
            })
        }

        const passwordCheck = await bcrypt.compare(password, userLogin.password);
        if(!passwordCheck){
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign({ id: userLogin.id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: token,
            userId: userLogin.id
        });
    } catch (error) {
        res.status(500).json({
            message: "User not Found",
            error: error.message
        })
    }
}

module.exports = {addLogin};
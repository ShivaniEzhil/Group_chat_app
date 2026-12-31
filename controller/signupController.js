const userModel = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

const addUser = async(req, res) => {
    try {
        const {name, email, phoneNumber, password} = req.body;

        if (!name || !email || !phoneNumber || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await userModel.findOne({
            where: {
                [Op.or]: [
                    { email },
                    { phoneNumber }
                ]
            }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email or phone number already exists"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const signUp = await userModel.create({
            name: name,
            email: email,
            phoneNumber: phoneNumber,
            password: hashedPassword
        })

        const token = jwt.sign({ id: signUp.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(201).json({
            message: "created successfully",
            token: token,
            userId: signUp.id
        })
    } catch (error) {
        res.status(500).json({
            message: "User not recorded",
            error: error.message
        })
    }
}

const getUser = async(req, res) => {
    try {
        const user = await userModel.findByPk(req.user.id, {
            attributes: ['id', 'name', 'email', 'phoneNumber']
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            user: user
        });
    } catch (error) {
        res.status(500).json({
            message: "User not Found",
            error: error.message
        })
    }
}

module.exports = {
    addUser,
    getUser
}
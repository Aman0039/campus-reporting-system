// Routes for profile management and admin user management
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get the logged-in user's profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update the logged-in user's profile (name, department, password)
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { name, department, password } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (department) updateData.department = department;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-password');
    res.json({ message: 'Profile updated successfully.', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Server error while updating profile.' });
  }
});

// @route   GET /api/users/all
// @desc    Admin: get list of all registered users
router.get('/all', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdDate: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching users.' });
  }
});

// @route   DELETE /api/users/:id
// @desc    Admin: remove a user account
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting user.' });
  }
});

module.exports = router;

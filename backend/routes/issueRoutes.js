// Routes for reporting, viewing, and managing campus issues
const express = require('express');
const Issue = require('../models/Issue');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/issues
// @desc    Submit a new campus issue (student/faculty)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, description, category, location } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const newIssue = new Issue({
      user: req.user.id,
      title,
      description,
      category,
      location,
    });

    await newIssue.save();
    res.status(201).json({ message: 'Issue reported successfully.', issue: newIssue });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while reporting issue.' });
  }
});

// @route   GET /api/issues/my
// @desc    Get issues submitted by the logged-in user
router.get('/my', verifyToken, async (req, res) => {
  try {
    const issues = await Issue.find({ user: req.user.id }).sort({ createdDate: -1 });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching your issues.' });
  }
});

// @route   GET /api/issues
// @desc    Admin: get all issues, with optional filters (category, status, date)
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { category, status, date, search } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (status && status !== 'All') filter.status = status;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.createdDate = { $gte: start, $lt: end };
    }
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const issues = await Issue.find(filter)
      .populate('user', 'name email department role')
      .sort({ createdDate: -1 });

    res.json(issues);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching issues.' });
  }
});

// @route   GET /api/issues/stats
// @desc    Admin dashboard statistics
router.get('/stats', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const total = await Issue.countDocuments();
    const pending = await Issue.countDocuments({ status: 'Pending' });
    const inProgress = await Issue.countDocuments({ status: 'In Progress' });
    const resolved = await Issue.countDocuments({ status: 'Resolved' });

    const categoryStats = await Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const recentIssues = await Issue.find()
      .populate('user', 'name')
      .sort({ createdDate: -1 })
      .limit(5);

    res.json({ total, pending, inProgress, resolved, categoryStats, recentIssues });
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching statistics.' });
  }
});

// @route   PUT /api/issues/:id/status
// @desc    Admin: update status, priority, and/or response of an issue
router.put('/:id/status', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { status, priority, adminResponse } = req.body;
    const updateData = { updatedDate: Date.now() };
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (adminResponse !== undefined) updateData.adminResponse = adminResponse;

    const issue = await Issue.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    res.json({ message: 'Issue updated successfully.', issue });
  } catch (error) {
    res.status(500).json({ message: 'Server error while updating issue.' });
  }
});

// @route   DELETE /api/issues/:id
// @desc    Delete an issue (owner or admin)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    if (issue.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this issue.' });
    }

    await Issue.findByIdAndDelete(req.params.id);
    res.json({ message: 'Issue deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting issue.' });
  }
});

module.exports = router;

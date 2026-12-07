import Group from '../models/Group.js';
import User from '../models/User.js';
import Expense from '../models/Expense.js';
import Comment from '../models/Comment.js';
import { resolveGroupMembers, uniqueLabels, isValidId } from '../services/groupService.js';
import { memberGroupFilter, requireGroupMember, isGroupOwner } from '../middleware/groupAccess.js';

export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find(memberGroupFilter(req.user)).sort({ createdAt: -1 });
    res.json(await Promise.all(groups.map((g) => resolveGroupMembers(g, req.user))));
  } catch (err) {
    console.error("Server Error [GET /groups]:", err);
    res.status(500).json({ message: "Failed to load groups." });
  }
};

export const createGroup = async (req, res) => {
  try {
    const { name, memberIds } = req.body;
    if (typeof name !== 'string' || !name.trim() || name.length > 100) {
      return res.status(400).json({ message: 'Group name is required (max 100 characters)' });
    }
    if (!Array.isArray(memberIds) || !memberIds.every(isValidId)) {
      return res.status(400).json({ message: 'Invalid member list' });
    }

    // The creator is always a member, listed first; the rest keep the order they were picked in.
    const ids = [...new Set([req.user._id.toString(), ...memberIds.map(String)])];
    const users = await User.find({ _id: { $in: ids } }).select('name');
    if (users.length !== ids.length) {
      return res.status(400).json({ message: 'One or more selected users do not exist' });
    }
    const byId = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

    const group = new Group({
      name: name.trim(),
      members: uniqueLabels(ids.map((id) => byId[id].name)),
      memberIds: ids,
      user: req.user._id,
    });
    res.status(201).json(await resolveGroupMembers(await group.save(), req.user));
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    console.error("Server Error [POST /groups]:", err);
    res.status(500).json({ message: "Failed to create group." });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.params.id);
    if (!group) return;
    if (!isGroupOwner(group, req.user)) {
      return res.status(403).json({ message: 'Only the group creator can delete this group' });
    }
    await Expense.deleteMany({ groupId: group._id });
    await Comment.deleteMany({ groupId: group._id });
    await group.deleteOne();
    res.json({ message: 'Group deleted' });
  } catch (err) {
    console.error("Server Error [DELETE /groups]:", err);
    res.status(500).json({ message: "Failed to delete group." });
  }
};

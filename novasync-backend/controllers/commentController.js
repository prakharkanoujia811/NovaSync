import Comment from '../models/Comment.js';
import Group from '../models/Group.js';
import { requireGroupMember, isGroupOwner } from '../middleware/groupAccess.js';
import { isValidId } from '../services/groupService.js';

export const getCommentsByGroup = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.params.groupId);
    if (!group) return;
    const comments = await Comment.find({ groupId: group._id }).sort({ createdAt: 1 });
    res.status(200).json(comments);
  } catch (error) {
    console.error('getCommentsByGroup error:', error);
    res.status(500).json({ message: 'Failed to load comments.' });
  }
};

export const addComment = async (req, res) => {
  try {
    const group = await requireGroupMember(req, res, req.params.groupId);
    if (!group) return;
    const { text } = req.body;
    if (typeof text !== 'string' || !text.trim() || text.length > 1000) {
      return res.status(400).json({ message: 'Comment must be 1-1000 characters' });
    }
    const comment = await Comment.create({
      groupId: group._id,
      author: req.user.name,
      authorId: req.user._id,
      text,
    });
    res.status(201).json(comment);
  } catch (error) {
    console.error('addComment error:', error);
    res.status(500).json({ message: 'Failed to add comment.' });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(404).json({ message: 'Comment not found' });
    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const group = await Group.findById(comment.groupId);
    const isAuthor = comment.authorId
      ? comment.authorId.toString() === req.user._id.toString()
      : comment.author === req.user.name; // comments from before authorId existed
    if (!isAuthor && !(group && isGroupOwner(group, req.user))) {
      return res.status(403).json({ message: 'You can only delete your own comments' });
    }
    await comment.deleteOne();
    res.status(200).json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('deleteComment error:', error);
    res.status(500).json({ message: 'Failed to delete comment.' });
  }
};

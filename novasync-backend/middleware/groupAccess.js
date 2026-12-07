import Group from '../models/Group.js';
import { escapeRegex, isValidId } from '../services/groupService.js';

export const isGroupMember = (group, user) => {
  const uid = user._id.toString();
  if (group.user?.toString() === uid) return true;
  if (group.memberIds?.some((m) => m.toString() === uid)) return true;
  // Groups created before memberIds existed: fall back to name matching.
  if (!group.memberIds || group.memberIds.length === 0) {
    const name = (user.name || '').toLowerCase();
    return (group.members || []).some((m) => m.toLowerCase() === name || m === uid);
  }
  return false;
};

export const isGroupOwner = (group, user) => group.user?.toString() === user._id.toString();

// Filter for "groups this user belongs to" used by list endpoints.
export const memberGroupFilter = (user) => ({
  $or: [
    { user: user._id },
    { memberIds: user._id },
    {
      $or: [{ memberIds: { $exists: false } }, { memberIds: { $size: 0 } }],
      members: { $regex: new RegExp(`^${escapeRegex(user.name)}$`, 'i') },
    },
  ],
});

/**
 * Load a group and make sure the caller belongs to it. On failure the response is sent and
 * null is returned. Non-members get 404 so group ids can't be probed.
 */
export const requireGroupMember = async (req, res, groupId) => {
  if (!isValidId(groupId)) {
    res.status(404).json({ message: 'Group not found' });
    return null;
  }
  const group = await Group.findById(groupId);
  if (!group || !isGroupMember(group, req.user)) {
    res.status(404).json({ message: 'Group not found' });
    return null;
  }
  return group;
};

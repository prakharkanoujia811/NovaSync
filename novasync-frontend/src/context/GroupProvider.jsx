import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { GroupContext } from "./GroupContext";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";

export const GroupProvider = ({ children }) => {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [currentGroup, setCurrentGroup] = useState(null);
  const [loading, setLoading] = useState(false);


  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get("/groups");
      setGroups(res.data);
    } catch (err) {
      console.error("Error fetching groups:", err);
      toast.error("Could not load groups. Try again later.");
    } finally {
      setLoading(false);
    }
  }, []);


  const createGroup = useCallback(async (name, memberIds = []) => {
    try {
      const res = await API.post("/groups", { name, memberIds });
      setGroups((prev) => [...prev, res.data]);
      toast.success(`Group "${name}" created successfully.`);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create group.";
      toast.error(msg);
      return { message: msg };
    }
  }, []);

  const deleteGroup = useCallback(async (groupId) => {
    try {
      await API.delete(`/groups/${groupId}`);
      setGroups((prev) => prev.filter((g) => g._id !== groupId));
      setCurrentGroup(null);
      toast.success("Group deleted.");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete group.";
      toast.error(msg);
    }
  }, []);

  // Only load groups for a logged-in user (no 401 toast on the login page), and drop them on
  // logout so the next person to log in never sees the previous user's groups.
  useEffect(() => {
    if (user) {
      fetchGroups();
    } else {
      setGroups([]);
      setCurrentGroup(null);
    }
  }, [user, fetchGroups]);

  return (
    <GroupContext.Provider value={{ groups, currentGroup, loading, fetchGroups, createGroup, deleteGroup }}>
      {children}
    </GroupContext.Provider>
  );
};
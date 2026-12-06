import bcrypt from "bcryptjs";
import User from "../models/User.js";
import generateToken, { setAuthCookie, clearAuthCookie } from "../utils/generateToken.js";
import { escapeRegex } from "../services/groupService.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Hash used to keep login timing similar whether or not the email exists.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const isString = (v) => typeof v === "string";

export const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!isString(name) || !name.trim() || !isString(email) || !EMAIL_PATTERN.test(email.trim())) {
            return res.status(400).json({ message: "A name and a valid email are required" });
        }
        if (!isString(password) || !password) {
            return res.status(400).json({ message: "Password is required" });
        }
        if (phone !== undefined && phone !== null && !isString(phone)) {
            return res.status(400).json({ message: "Invalid phone number" });
        }

        const cleanEmail = email.trim().toLowerCase();
        const userExists = await User.findOne({ email: cleanEmail });
        if (userExists) return res.status(400).json({ message: "Email already exists" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            ...(phone && phone.trim() && { phone: phone.trim() }),
        });

        setAuthCookie(res, generateToken(user._id));
        res.status(201).json({ _id: user._id, name: user.name, email: user.email });
    } catch (err) {
        if (err.name === "MongoServerError" && err.code === 11000) {
            return res.status(400).json({ message: "Email or phone already exists" });
        }
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: "Invalid registration details" });
        }
        console.error("Register error:", err);
        res.status(500).json({ message: "Registration failed. Please try again." });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!isString(email) || !isString(password)) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        // Always run a bcrypt compare so response time doesn't reveal whether the email exists.
        const isMatch = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
        if (!user || !isMatch) return res.status(400).json({ message: "Invalid email or password" });

        setAuthCookie(res, generateToken(user._id));
        res.json({ _id: user._id, name: user.name, email: user.email });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Login failed. Please try again." });
    }
};

export const logoutUser = (req, res) => {
    clearAuthCookie(res);
    res.status(200).json({ message: "Logged out" });
};

export const getMe = async (req, res) => {
    res.status(200).json({ user: req.user });
};

// Used by the "create group" member picker: search by name (2+ characters), id + name only.
export const getAllUsers = async (req, res) => {
    try {
        const q = isString(req.query.q) ? req.query.q.trim().slice(0, 50) : "";
        // Search only: never list everyone.
        if (q.length < 2) return res.status(200).json([]);
        const users = await User.find({ name: { $regex: new RegExp(escapeRegex(q), "i") } })
            .select("name _id").sort({ name: 1 }).limit(20);
        res.status(200).json(users);
    } catch (err) {
        console.error("GetAllUsers error:", err);
        res.status(500).json({ message: "Failed to fetch users." });
    }
};

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AUTH_COOKIE } from '../utils/generateToken.js';

const protect = async (req, res, next) => {
    // Browser sessions use the httpOnly cookie; a Bearer header is accepted for API clients.
    const header = req.headers.authorization;
    const token = req.cookies?.[AUTH_COOKIE]
        || (header && header.startsWith("Bearer ") ? header.split(" ")[1] : null);
    if (!token) return res.status(401).json({ message: "No token, access denied" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");
        if (!user) return res.status(401).json({ message: "Not authorized" });
        req.user = user;
    } catch {
        return res.status(401).json({ message: "Not authorized" });
    }
    next();
};
export default protect;

import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Not authorized, token missing" });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.SECRET_KEY);

        req.user = {
            id: decoded.sub || decoded.id,
            role: decoded.role,
            email: decoded.email
        };

        next();
    } catch (error) {
        return res.status(401).json({ message: "Not authorized, invalid token" });
    }
};

export const isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access only"
        });
    }
    next();
};

export const isStudent = (req, res, next) => {
    if (req.user.role !== "student") {
        return res.status(403).json({
            message: "Student access only"
        });
    }
    next();
};


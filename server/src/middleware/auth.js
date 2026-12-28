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
    } catch {
        return res.status(401).json({ message: "Not authorized, invalid token" });
    }
};

export const optionalAuth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            const token = authHeader.split(" ")[1];
            const decoded = jwt.verify(token, process.env.SECRET_KEY);
            req.user = {
                id: decoded.sub || decoded.id,
                role: decoded.role,
                email: decoded.email
            };
        }
    } catch {
        // Ignore invalid optional token and proceed as anonymous
    }
    next();
};

export const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access only"
        });
    }
    next();
};

export const isStudent = (req, res, next) => {
    if (!req.user || req.user.role !== "student") {
        return res.status(403).json({
            message: "Student access only"
        });
    }
    next();
};

"use client";

import { motion } from "framer-motion";

/**
 * Decorative gradient blob component for visual enhancement
 * Used in hero sections and backgrounds
 */
export default function GradientBlob({
    variant = "pink-purple",
    size = 300,
    position = { top: "10%", left: "5%" },
    animate = true
}) {
    const variantClasses = {
        "pink-purple": "blob-pink-purple",
        "yellow-green": "blob-yellow-green",
        "orange": "blob-orange",
    };

    return (
        <motion.div
            className={`gradient-blob ${variantClasses[variant]} ${animate ? "blob-animate" : ""}`}
            style={{
                width: `${size}px`,
                height: `${size}px`,
                top: position.top,
                left: position.left,
                right: position.right,
                bottom: position.bottom,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.7, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
        />
    );
}

import Link from "next/link";

export default function BrandLogo({ href = "/", size = "md", showText = true }) {
    const iconSize = size === "sm" ? 32 : size === "lg" ? 44 : 36;
    const textClass =
        size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

    const content = (
        <span className="inline-flex items-center gap-2.5 group select-none">
            <span
                style={{ width: iconSize, height: iconSize }}
                className="rounded-[10px] neu-surface-sm flex items-center justify-center shrink-0 transition-transform duration-180 group-hover:scale-[1.03]"
            >
                {/* Abstract open-book & knowledge-sharing mark */}
                <svg
                    width={Math.round(iconSize * 0.6)}
                    height={Math.round(iconSize * 0.6)}
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M3 6.5C3 5.39543 3.89543 4.5 5 4.5H9.5C10.8807 4.5 12 5.61929 12 7V19.5C12 18.6716 11.3284 18 10.5 18H5C3.89543 18 3 17.1046 3 16V6.5Z"
                        fill="var(--color-primary)"
                        fillOpacity="0.18"
                        stroke="var(--color-primary)"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M21 6.5C21 5.39543 20.1046 4.5 19 4.5H14.5C13.1193 4.5 12 5.61929 12 7V19.5C12 18.6716 12.6716 18 13.5 18H19C20.1046 18 21 17.1046 21 16V6.5Z"
                        fill="var(--color-secondary)"
                        fillOpacity="0.22"
                        stroke="var(--color-primary)"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                    />
                    <circle cx="12" cy="4.25" r="1.5" fill="var(--color-primary)" />
                </svg>
            </span>
            {showText && (
                <span className={`${textClass} font-bold tracking-tight text-foreground`}>
                    Note<span className="text-primary">Share</span>
                </span>
            )}
        </span>
    );

    if (!href) return content;
    return <Link href={href}>{content}</Link>;
}

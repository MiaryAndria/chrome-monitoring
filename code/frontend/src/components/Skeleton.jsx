function Skeleton({ className = "", style }) {
    return (
        <div
            aria-hidden="true"
            style={style}
            className={`animate-pulse rounded-xl bg-[var(--sfi-surface-2)] ${className}`}
        />
    );
}

export default Skeleton;

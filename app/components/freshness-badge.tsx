export const FreshnessBadge = ({ freshness }: { freshness: string }) => {
    const badges: Record<string, { className: string; label: string }> = {
      verified: { className: "bg-primary/10 text-primary rounded text-xs px-2 py-1", label: "Verified" },
      recent: { className: "bg-primary/10 text-primary rounded text-xs px-2 py-1", label: "Recently Updated" },
      outdated: { className: "bg-warning/10 text-warning rounded text-xs px-2 py-1", label: "Update Overdue" },
      expired: { className: "bg-destructive/10 text-destructive rounded text-xs px-2 py-1", label: "Expired" },
      unverified: { className: "bg-secondary/10 text-secondary rounded text-xs px-2 py-1", label: "Unverified" },
    };

    const badge = badges[freshness] || badges.unverified;
    return (
      <span className={badge.className}>
        {badge.label}
      </span>
    );
  };

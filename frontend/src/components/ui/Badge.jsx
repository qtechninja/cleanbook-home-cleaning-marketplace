const variants = {
  pending: 'badge-warning',
  approved: 'badge-success',
  rejected: 'badge-danger',
  completed: 'badge-primary',
  paid: 'badge-success',
  unpaid: 'badge-warning',
  homeowner: 'badge-primary',
  cleaner: 'badge-success',
};

export default function Badge({ children, variant, className = '' }) {
  const cls = variants[variant] || variants[children?.toString().toLowerCase()] || 'badge-primary';
  return (
    <span className={`${cls} ${className}`}>
      {children}
    </span>
  );
}

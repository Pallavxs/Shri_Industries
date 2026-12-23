import React from 'react';

const sizeClasses = {
  xs: 'h-6 w-6 text-[11px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-16 w-16 text-xl',
};

export default function UserAvatar({ user, size = 'md', className = '' }) {
  const imageUrl = user?.profilePicture?.url || user?.avatar?.url || '';
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';
  const dims = sizeClasses[size] || sizeClasses.md;

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={user?.name || 'User avatar'}
        className={`${dims} shrink-0 rounded-full border border-slate-200 object-cover ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full bg-[#103765] font-extrabold text-white ${className}`}
    >
      {initial}
    </span>
  );
}

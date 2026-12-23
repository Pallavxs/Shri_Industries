import React from 'react';

export default function PasswordStrengthBar({ password = '' }) {
  if (!password) return null;

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-500', 'bg-amber-500', 'bg-[#087FC1]', 'bg-[#43B76A]'];
  const textColors = ['text-red-600', 'text-amber-600', 'text-[#087FC1]', 'text-[#43B76A]'];
  const idx = Math.max(0, score - 1);

  return (
    <div className="mt-2 space-y-1">
      <div className="grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((segment) => (
          <div
            key={segment}
            className={`h-1.5 rounded-full transition-colors ${
              segment < score ? colors[idx] : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className={`text-xs font-semibold ${textColors[idx]}`}>
        Password strength: {labels[idx]}
      </p>
    </div>
  );
}

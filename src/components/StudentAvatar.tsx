/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface StudentAvatarProps {
  nama: string;
  gender?: 'L' | 'P';
  foto?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  nama,
  gender = 'L',
  foto = '',
  size = 'md',
  className = ''
}) => {
  // Generate consistent background color based on name string
  const getGradientClass = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % 5;
    const gradients = [
      'from-blue-500 to-indigo-600',
      'from-purple-500 to-pink-600',
      'from-emerald-400 to-teal-600',
      'from-amber-400 to-orange-500',
      'from-rose-500 to-red-600'
    ];
    return gradients[index];
  };

  const getInitials = (str: string) => {
    if (!str) return 'S';
    return str
      .split(' ')
      .slice(0, 2)
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };

  const sizeClasses = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-10 h-10 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-xl font-semibold',
    xl: 'w-24 h-24 text-3xl font-bold',
    '2xl': 'w-32 h-32 text-4xl font-extrabold'
  };

  const initials = getInitials(nama);
  const bgGradient = getGradientClass(nama);

  if (foto && foto.startsWith('data:image')) {
    return (
      <div className={`relative inline-block rounded-full overflow-hidden border border-white/20 shadow-md flex-shrink-0 ${sizeClasses[size]} ${className}`}>
        <img
          src={foto}
          alt={nama}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center rounded-full bg-gradient-to-br ${bgGradient} text-white shadow-md select-none flex-shrink-0 ${sizeClasses[size]} ${className}`}>
      {initials}
      {/* Small badge representing gender */}
      <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border border-white dark:border-slate-800 ${gender === 'L' ? 'bg-sky-400' : 'bg-pink-400'} flex items-center justify-center text-[8px] font-bold`}>
        {gender}
      </span>
    </div>
  );
};

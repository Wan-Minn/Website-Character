import type { ChampionRole } from '../types/champion';

interface RoleIconProps {
  role: ChampionRole;
  className?: string;
}

export function RoleIcon({ role, className = 'w-5 h-5' }: RoleIconProps) {
  switch (role) {
    case 'Pháp Sư':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 2L14.8 8.5L21 9.3L16.3 13.8L17.5 20L12 16.9L6.5 20L7.7 13.8L3 9.3L9.2 8.5L12 2Z" />
        </svg>
      );
    case 'Sát Thủ':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M19.5 3.5L12 8.2L9.5 5.7L11 4.2L9.6 2.8L4 8.4L5.4 9.8L6.9 8.3L9.4 10.8L3.5 19.5L12.2 13.6L14.7 16.1L13.2 17.6L14.6 19L20.2 13.4L18.8 12L17.3 13.5L14.8 11L19.5 3.5Z" />
        </svg>
      );
    case 'Đấu Sĩ':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M20 4L14 4L11 9L8 6L4 10L7 13L3 17L7 21L11 17L14 20L18 16L15 13L20 10V4ZM6.5 17.5L5.5 16.5L9.5 12.5L10.5 13.5L6.5 17.5Z" />
        </svg>
      );
    case 'Xạ Thủ':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 2A10 10 0 1 0 22 12A10 10 0 0 0 12 2ZM12 19.5A7.5 7.5 0 1 1 19.5 12A7.5 7.5 0 0 1 12 19.5ZM12 7A5 5 0 1 0 17 12A5 5 0 0 0 12 7ZM12 14.5A2.5 2.5 0 1 1 14.5 12A2.5 2.5 0 0 1 12 14.5Z" />
        </svg>
      );
    case 'Hỗ Trợ':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 2L4 5V11.09C4 16.14 7.41 20.85 12 22C16.59 20.85 20 16.14 20 11.09V5L12 2ZM15 13H13V15H11V13H9V11H11V9H13V11H15V13Z" />
        </svg>
      );
    case 'Đỡ Đòn':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 2L3 5.5V12C3 17.25 6.84 21.74 12 23C17.16 21.74 21 17.25 21 12V5.5L12 2ZM12 19.8C8.36 18.67 5.5 15.17 5.5 11.8V7.2L12 4.7L18.5 7.2V11.8C18.5 15.17 15.64 18.67 12 19.8Z" />
        </svg>
      );
  }
}

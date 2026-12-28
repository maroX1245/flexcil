import type { ToolId } from '../../types/models';

interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  className,
});

export function ToolIcon({ toolId, size = 22 }: { toolId: ToolId; size?: number }) {
  switch (toolId) {
    case 'select':
      return (
        <svg {...baseProps(size)}>
          <path d="M5 3.5L18.5 11.2L12.1 13.1L9.6 19.5L5 3.5Z" />
        </svg>
      );
    case 'fountain':
      return (
        <svg {...baseProps(size)}>
          <path d="M12 3L17.5 10.5L14 17.5H10L6.5 10.5L12 3Z" />
          <path d="M12 3V11" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <path d="M8.5 21H15.5" />
        </svg>
      );
    case 'ballpoint':
      return (
        <svg {...baseProps(size)}>
          <path d="M16.8 3.8L20.2 7.2L8.4 19L4 20L5 15.6L16.8 3.8Z" />
          <path d="M14.2 6.4L17.6 9.8" />
        </svg>
      );
    case 'pencil':
      return (
        <svg {...baseProps(size)}>
          <path d="M15.5 4.2L19.8 8.5L9.2 19.1L4 20.5L5.4 15.3L15.5 4.2Z" />
          <path d="M13 6.7L17.3 11" />
          <path d="M5.4 15.3L9.2 19.1" />
        </svg>
      );
    case 'brush':
      return (
        <svg {...baseProps(size)}>
          <path d="M18.5 3.5C19.8 4.8 19.6 7 18 8.6L11.8 14.8L9.2 12.2L15.4 6C16.9 4.5 17.8 3.5 18.5 3.5Z" />
          <path d="M9.2 12.2C6.8 12.6 5.5 14.4 5.5 16.5C5.5 18.1 4.4 19.2 3.5 19.5C5.8 20.6 9.2 20.2 10.9 18.2C11.9 17 12.1 15.6 11.8 14.8" />
        </svg>
      );
    case 'highlighter':
      return (
        <svg {...baseProps(size)}>
          <path d="M9 11L15.5 4.5L19.5 8.5L13 15" />
          <path d="M9 11L6.2 13.8L10.2 17.8L13 15" />
          <path d="M4.5 20.5H13.5" strokeWidth="2.4" />
        </svg>
      );
    case 'laser':
      return (
        <svg {...baseProps(size)}>
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <path d="M12 4V6.8" />
          <path d="M12 17.2V20" />
          <path d="M4 12H6.8" />
          <path d="M17.2 12H20" />
          <path d="M6.4 6.4L8.4 8.4" />
          <path d="M15.6 15.6L17.6 17.6" />
          <path d="M17.6 6.4L15.6 8.4" />
          <path d="M8.4 15.6L6.4 17.6" />
        </svg>
      );
    case 'eraser':
      return (
        <svg {...baseProps(size)}>
          <path d="M7.5 19.5L3.8 15.8C3 15 3 13.7 3.8 12.9L12.9 3.8C13.7 3 15 3 15.8 3.8L20.2 8.2C21 9 21 10.3 20.2 11.1L11.8 19.5H7.5Z" />
          <path d="M8.5 8.2L15.8 15.5" />
          <path d="M11.8 19.5H20.5" />
        </svg>
      );
    case 'lasso':
      return (
        <svg {...baseProps(size)}>
          <ellipse cx="12" cy="10" rx="7" ry="5.2" strokeDasharray="3 2.5" />
          <path d="M10.5 15.2C10.5 17.4 8.8 19 6.5 19.5" />
          <circle cx="10.5" cy="15.2" r="1.4" />
        </svg>
      );
    case 'text':
      return (
        <svg {...baseProps(size)}>
          <path d="M5 6H19" />
          <path d="M12 6V19" />
          <path d="M8.5 19H15.5" />
        </svg>
      );
    case 'shape':
      return (
        <svg {...baseProps(size)}>
          <rect x="4" y="4.5" width="9.5" height="9.5" rx="1.5" />
          <circle cx="15.5" cy="15.5" r="4.5" />
        </svg>
      );
    case 'image':
      return (
        <svg {...baseProps(size)}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <circle cx="9" cy="9.5" r="1.6" />
          <path d="M4.5 17.5L9.5 12.5L13.5 16L16.5 13L20 16.5" />
        </svg>
      );
  }
}

export function BackIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M15 6L9 12L15 18" />
    </svg>
  );
}

export function UndoIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M9 14L4 9L9 4" />
      <path d="M20 18V13C20 10.8 18.2 9 16 9H4" />
    </svg>
  );
}

export function RedoIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M15 14L20 9L15 4" />
      <path d="M4 18V13C4 10.8 5.8 9 8 9H20" />
    </svg>
  );
}

export function SearchIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16L20 20" />
    </svg>
  );
}

export function ExportIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 4V14" />
      <path d="M8 8L12 4L16 8" />
      <path d="M5 15V19H19V15" />
    </svg>
  );
}

export function SettingsIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M18.4 5.6L17 7M7 17L5.6 18.4" />
    </svg>
  );
}

export function PagesIcon({ size = 17, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="5" y="4" width="11" height="14" rx="1.5" />
      <path d="M9 8H13M9 11.5H13M9 15H11.5" />
      <path d="M19 7V19C19 20.1 18.1 21 17 21H8" />
    </svg>
  );
}

export function BookmarkIcon({ size = 17, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M6.5 4H17.5V20L12 16L6.5 20V4Z" />
    </svg>
  );
}

export function LibraryIcon({ size = 17, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3.5" y="4" width="7" height="7" rx="1" />
      <rect x="13.5" y="4" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="6.5" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="6.5" rx="1" />
    </svg>
  );
}

export function SplitIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="M12 4.5V19.5" />
    </svg>
  );
}

export function NotesOnlyIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="M7 9.5H17M7 13H14M7 16H11" />
    </svg>
  );
}

export function PdfOnlyIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M8.5 8.5H15.5M8.5 12H15.5M8.5 15.5H12.5" />
    </svg>
  );
}

export function PlusIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 5V19M5 12H19" />
    </svg>
  );
}

export function TrashIcon({ size = 15, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M4.5 7H19.5" />
      <path d="M9.5 7V4.5H14.5V7" />
      <path d="M6.5 7L7.5 19.5H16.5L17.5 7" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 15, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M14.5 6L8.5 12L14.5 18" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 15, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M9.5 6L15.5 12L9.5 18" />
    </svg>
  );
}

export function CloseIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M6 6L18 18M18 6L6 18" />
    </svg>
  );
}

export function ZoomInIcon({ size = 15, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 7V17M7 12H17" />
    </svg>
  );
}

export function ZoomOutIcon({ size = 15, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M7 12H17" />
    </svg>
  );
}

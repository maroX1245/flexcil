import type { ToolDefinition, ToolId } from '../types/models';

export const APP_CONFIG = {
  displayName: 'Lumen Study',
  subtitle: 'STUDY',
  version: '0.1.0',
  storageKeyPrefix: 'lumen-study-v1',
};

export const COLOR_PALETTE = [
  '#f4f6fa', // Chalk White
  '#f3a683', // Warm Peach
  '#f07167', // Coral Red
  '#56c596', // Mint Teal
  '#63a4ff', // Sky Blue
  '#ffd166', // Highlight Yellow
  '#b39ddb', // Soft Lavender
  '#28364a', // Slate Ink
];

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    id: 'select',
    label: 'Select',
    accessibleName: 'Select and scroll',
    tooltip: 'Select / pan and type notes',
    supportsColor: false,
    supportsSize: false,
    supportsOpacity: false,
    defaultSize: 2,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'fountain',
    label: 'Fountain',
    accessibleName: 'Fountain pen',
    tooltip: 'Smooth variable-width ink stroke',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: true,
    defaultSize: 2.5,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'ballpoint',
    label: 'Ballpoint',
    accessibleName: 'Ballpoint pen',
    tooltip: 'Consistent fine ink line',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: true,
    defaultSize: 2,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'pencil',
    label: 'Pencil',
    accessibleName: 'Pencil',
    tooltip: 'Softer lighter graphite-style stroke',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: true,
    defaultSize: 2.5,
    defaultOpacity: 0.72,
    implemented: true,
  },
  {
    id: 'brush',
    label: 'Brush',
    accessibleName: 'Brush marker',
    tooltip: 'Wide soft marker stroke',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: true,
    defaultSize: 8,
    defaultOpacity: 0.85,
    implemented: true,
  },
  {
    id: 'highlighter',
    label: 'Highlight',
    accessibleName: 'Highlighter',
    tooltip: 'Translucent wide highlight band',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: true,
    defaultSize: 16,
    defaultOpacity: 0.35,
    implemented: true,
  },
  {
    id: 'laser',
    label: 'Laser',
    accessibleName: 'Laser pointer',
    tooltip: 'Temporary fading trail (not saved)',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: false,
    defaultSize: 4,
    defaultOpacity: 0.9,
    implemented: true,
  },
  {
    id: 'eraser',
    label: 'Eraser',
    accessibleName: 'Stroke eraser',
    tooltip: 'Removes entire strokes touched by pointer',
    supportsColor: false,
    supportsSize: true,
    supportsOpacity: false,
    defaultSize: 18,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'lasso',
    label: 'Lasso',
    accessibleName: 'Lasso selection',
    tooltip: 'Draw a loop to select strokes, then drag to move them',
    supportsColor: false,
    supportsSize: false,
    supportsOpacity: false,
    defaultSize: 2,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'text',
    label: 'Text',
    accessibleName: 'Text mode',
    tooltip: 'Focus typed notes editor',
    supportsColor: true,
    supportsSize: false,
    supportsOpacity: false,
    defaultSize: 14,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'shape',
    label: 'Shape',
    accessibleName: 'Rectangle shape',
    tooltip: 'Drag to draw a rectangle outline',
    supportsColor: true,
    supportsSize: true,
    supportsOpacity: true,
    defaultSize: 2.5,
    defaultOpacity: 1,
    implemented: true,
  },
  {
    id: 'image',
    label: 'Image',
    accessibleName: 'Insert image',
    tooltip: 'Coming soon: stamp local image',
    supportsColor: false,
    supportsSize: false,
    supportsOpacity: false,
    defaultSize: 2,
    defaultOpacity: 1,
    implemented: false,
  },
];

export const TOOL_MAP: Record<ToolId, ToolDefinition> = TOOL_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.id] = def;
    return acc;
  },
  {} as Record<ToolId, ToolDefinition>
);

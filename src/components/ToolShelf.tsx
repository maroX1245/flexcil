import { COLOR_PALETTE, TOOL_DEFINITIONS, TOOL_MAP } from '../constants/tools';
import type { ToolId, ToolSettings } from '../types/models';
import { ToolIcon } from './icons/ToolIcons';

interface ToolShelfProps {
  activeTool: ToolId;
  toolSettings: ToolSettings;
  onSelectTool: (tool: ToolId) => void;
  onUpdateSettings: (patch: Partial<ToolSettings>) => void;
}

export function ToolShelf({
  activeTool,
  toolSettings,
  onSelectTool,
  onUpdateSettings,
}: ToolShelfProps) {
  const activeDef = TOOL_MAP[activeTool];

  return (
    <div className="tool-shelf" role="toolbar" aria-label="Annotation and study tools">
      <div className="tool-shelf-section">
        <span className="shelf-label">Tools</span>
        {TOOL_DEFINITIONS.map((tool) => {
          const isSelected = activeTool === tool.id;
          const accessibleLabel = isSelected && tool.supportsColor
            ? `${tool.accessibleName}, size ${toolSettings.size}, selected`
            : tool.accessibleName;
          return (
            <button
              key={tool.id}
              type="button"
              className={`tool-btn ${isSelected ? 'selected' : ''}`}
              disabled={!tool.implemented}
              aria-pressed={isSelected}
              aria-label={accessibleLabel}
              title={tool.tooltip}
              onClick={() => onSelectTool(tool.id)}
            >
              <span className="tool-btn-icon">
                <ToolIcon toolId={tool.id} size={22} />
              </span>
              <span className="tool-btn-label">{tool.label}</span>
            </button>
          );
        })}
      </div>

      {(activeDef.supportsColor || activeDef.supportsSize) && (
        <div className="settings-cluster" aria-label="Selected tool settings">
          {activeDef.supportsColor && (
            <div className="setting-group">
              <span className="setting-group-label">Color</span>
              <div className="color-swatches">
                {COLOR_PALETTE.map((color) => {
                  const selected = toolSettings.color.toLowerCase() === color.toLowerCase();
                  return (
                    <button
                      key={color}
                      type="button"
                      className={`swatch-btn ${selected ? 'selected' : ''}`}
                      style={{ color }}
                      aria-label={`Color ${color}`}
                      aria-pressed={selected}
                      onClick={() => onUpdateSettings({ color })}
                    />
                  );
                })}
                <input
                  type="color"
                  className="custom-color-input"
                  value={toolSettings.color}
                  aria-label="Custom color"
                  title="Custom color"
                  onChange={(e) => onUpdateSettings({ color: e.target.value })}
                />
              </div>
            </div>
          )}

          {activeDef.supportsSize && (
            <div className="setting-group">
              <span className="setting-group-label">Size</span>
              <div className="size-select-row">
                <input
                  type="range"
                  className="size-input"
                  min={1}
                  max={activeTool === 'highlighter' || activeTool === 'eraser' ? 32 : 16}
                  step={0.5}
                  value={toolSettings.size}
                  aria-label="Stroke size"
                  onChange={(e) => onUpdateSettings({ size: Number(e.target.value) })}
                />
                <span className="size-readout">{toolSettings.size.toFixed(1)}</span>
              </div>
            </div>
          )}

          {activeDef.supportsOpacity && (
            <div className="setting-group">
              <span className="setting-group-label">Opacity</span>
              <div className="size-select-row">
                <input
                  type="range"
                  className="size-input"
                  style={{ width: 58 }}
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={toolSettings.opacity}
                  aria-label="Stroke opacity"
                  onChange={(e) => onUpdateSettings({ opacity: Number(e.target.value) })}
                />
                <span className="size-readout">{Math.round(toolSettings.opacity * 100)}%</span>
              </div>
            </div>
          )}

          {activeDef.supportsColor && activeDef.supportsSize && (
            <div className="setting-group" aria-hidden="true">
              <span className="setting-group-label">Preview</span>
              <svg
                width="48"
                height="22"
                viewBox="0 0 48 22"
                style={{
                  background: '#1a202c',
                  borderRadius: 4,
                  border: '1px solid var(--chrome-border)',
                }}
              >
                <path
                  d="M6 15 Q 18 4, 26 12 T 42 8"
                  fill="none"
                  stroke={toolSettings.color}
                  strokeWidth={Math.min(toolSettings.size, 10)}
                  strokeOpacity={toolSettings.opacity}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

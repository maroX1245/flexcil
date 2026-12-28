import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { Stroke, StrokePoint, ToolId, ToolSettings } from '../types/models';

interface StrokeSurfaceProps {
  strokes: Stroke[];
  activeTool: ToolId;
  toolSettings: ToolSettings;
  className?: string;
  interactive: boolean;
  onAddStroke: (stroke: Stroke) => void;
  onEraseStroke: (strokeId: string) => void;
  onMoveStrokes?: (ids: string[], dx: number, dy: number) => void;
}

interface LaserTrail {
  id: number;
  points: StrokePoint[];
  createdAt: number;
  color: string;
  size: number;
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function strokeHitTest(stroke: Stroke, nx: number, ny: number, threshold: number): boolean {
  const pts = stroke.points;
  if (pts.length === 0) return false;
  if (stroke.tool === 'shape' && pts.length >= 2) {
    const [a, b] = [pts[0], pts[pts.length - 1]];
    const minX = Math.min(a.x, b.x);
    const maxX = Math.max(a.x, b.x);
    const minY = Math.min(a.y, b.y);
    const maxY = Math.max(a.y, b.y);
    return (
      distToSegment(nx, ny, minX, minY, maxX, minY) <= threshold ||
      distToSegment(nx, ny, maxX, minY, maxX, maxY) <= threshold ||
      distToSegment(nx, ny, maxX, maxY, minX, maxY) <= threshold ||
      distToSegment(nx, ny, minX, maxY, minX, minY) <= threshold
    );
  }
  if (pts.length === 1) return Math.hypot(nx - pts[0].x, ny - pts[0].y) <= threshold;
  for (let i = 1; i < pts.length; i++) {
    if (distToSegment(nx, ny, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y) <= threshold) {
      return true;
    }
  }
  return false;
}

/**
 * Smooth quadratic Bézier path builder using midpoint interpolation.
 * Eliminates jagged straight segments for silky, professional ink feel.
 */
function pointsToSmoothPathD(points: StrokePoint[], width: number, height: number): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const x = points[0].x * width;
    const y = points[0].y * height;
    return `M ${x} ${y} L ${x + 0.1} ${y + 0.1}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x * width} ${points[0].y * height} L ${points[1].x * width} ${points[1].y * height}`;
  }
  let d = `M ${points[0].x * width} ${points[0].y * height}`;
  for (let i = 1; i < points.length - 1; i++) {
    const cx = points[i].x * width;
    const cy = points[i].y * height;
    const mx = ((points[i].x + points[i + 1].x) * 0.5) * width;
    const my = ((points[i].y + points[i + 1].y) * 0.5) * height;
    d += ` Q ${cx} ${cy}, ${mx} ${my}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x * width} ${last.y * height}`;
  return d;
}

function pointInPolygon(px: number, py: number, polygon: StrokePoint[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function getStrokeBounds(stroke: Stroke) {
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  for (const p of stroke.points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

type RenderableStroke = {
  id: string;
  tool: Stroke['tool'];
  color: string;
  size: number;
  opacity: number;
  points: StrokePoint[];
};

const StrokeItem = memo(function StrokeItem({
  stroke,
  width,
  height,
}: {
  stroke: RenderableStroke;
  width: number;
  height: number;
}) {
  if (stroke.tool === 'shape' && stroke.points.length >= 2) {
    const a = stroke.points[0];
    const b = stroke.points[stroke.points.length - 1];
    const x = Math.min(a.x, b.x) * width;
    const y = Math.min(a.y, b.y) * height;
    const w = Math.abs(b.x - a.x) * width;
    const h = Math.abs(b.y - a.y) * height;
    return (
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.size}
        strokeOpacity={stroke.opacity}
        rx={3}
      />
    );
  }

  const d = pointsToSmoothPathD(stroke.points, width, height);

  if (stroke.tool === 'pencil') {
    return (
      <g style={{ opacity: stroke.opacity * 0.92 }}>
        <path
          d={d}
          fill="none"
          stroke={stroke.color}
          strokeWidth={stroke.size}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#lumen-pencil-texture)"
        />
        <path
          d={d}
          fill="none"
          stroke={stroke.color}
          strokeWidth={Math.max(0.8, stroke.size * 0.45)}
          strokeOpacity={0.35}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (stroke.tool === 'brush') {
    return (
      <g>
        <path
          d={d}
          fill="none"
          stroke={stroke.color}
          strokeWidth={stroke.size * 1.15}
          strokeOpacity={stroke.opacity * 0.28}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke={stroke.color}
          strokeWidth={stroke.size * 0.85}
          strokeOpacity={stroke.opacity}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (stroke.tool === 'highlighter') {
    return (
      <path
        d={d}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.size}
        strokeOpacity={stroke.opacity}
        strokeLinecap="butt"
        strokeLinejoin="round"
        style={{ mixBlendMode: 'multiply' }}
      />
    );
  }

  if (stroke.tool === 'fountain') {
    return (
      <path
        d={d}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.size}
        strokeOpacity={stroke.opacity}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  // Ballpoint & default
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke.color}
      strokeWidth={stroke.size}
      strokeOpacity={stroke.opacity}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
});

export function StrokeSurface({
  strokes,
  activeTool,
  toolSettings,
  className,
  interactive,
  onAddStroke,
  onEraseStroke,
  onMoveStrokes,
}: StrokeSurfaceProps) {
  const containerRef = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = useState({ width: 800, height: 1000 });
  const [draftPoints, setDraftPoints] = useState<StrokePoint[] | null>(null);
  const [laserTrails, setLaserTrails] = useState<LaserTrail[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const isDrawingRef = useRef(false);
  const isMovingRef = useRef(false);
  const lastMovePtRef = useRef<StrokePoint | null>(null);
  const draftPointsRef = useRef<StrokePoint[]>([]);
  const rafRef = useRef<number | null>(null);
  const laserIdRef = useRef(0);

  useEffect(() => {
    if (activeTool !== 'lasso') {
      setSelectedIds([]);
      isMovingRef.current = false;
    }
  }, [activeTool]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (laserTrails.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setLaserTrails((prev) => prev.filter((t) => now - t.createdAt < 950));
    }, 50);
    return () => window.clearInterval(timer);
  }, [laserTrails.length]);

  const toNormalized = useCallback((clientX: number, clientY: number): StrokePoint => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / (rect.width || 1))),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / (rect.height || 1))),
      t: Date.now(),
    };
  }, []);

  const scheduleDraftFlush = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      setDraftPoints([...draftPointsRef.current]);
    });
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || activeTool === 'select' || activeTool === 'text' || activeTool === 'image') {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toNormalized(e.clientX, e.clientY);

    if (activeTool === 'lasso') {
      if (selectedIds.length > 0) {
        const selectedStrokes = strokes.filter((s) => selectedIds.includes(s.id));
        if (selectedStrokes.length > 0) {
          let minX = 1;
          let minY = 1;
          let maxX = 0;
          let maxY = 0;
          for (const s of selectedStrokes) {
            const b = getStrokeBounds(s);
            minX = Math.min(minX, b.minX);
            minY = Math.min(minY, b.minY);
            maxX = Math.max(maxX, b.maxX);
            maxY = Math.max(maxY, b.maxY);
          }
          const pad = 0.02;
          if (pt.x >= minX - pad && pt.x <= maxX + pad && pt.y >= minY - pad && pt.y <= maxY + pad) {
            isMovingRef.current = true;
            lastMovePtRef.current = pt;
            return;
          }
        }
      }
      setSelectedIds([]);
      isDrawingRef.current = true;
      draftPointsRef.current = [pt];
      setDraftPoints([pt]);
      return;
    }

    isDrawingRef.current = true;

    if (activeTool === 'eraser') {
      const threshold = Math.max(0.015, toolSettings.size / Math.max(size.width, 400));
      const hit = [...strokes].reverse().find((s) => strokeHitTest(s, pt.x, pt.y, threshold));
      if (hit) onEraseStroke(hit.id);
      return;
    }

    if (activeTool === 'laser') {
      laserIdRef.current += 1;
      setLaserTrails((prev) => [
        ...prev,
        { id: laserIdRef.current, points: [pt], createdAt: Date.now(), color: toolSettings.color, size: toolSettings.size },
      ]);
      return;
    }

    draftPointsRef.current = [pt];
    setDraftPoints([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = toNormalized(e.clientX, e.clientY);

    if (isMovingRef.current && lastMovePtRef.current && selectedIds.length > 0 && onMoveStrokes) {
      const dx = pt.x - lastMovePtRef.current.x;
      const dy = pt.y - lastMovePtRef.current.y;
      if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
        onMoveStrokes(selectedIds, dx, dy);
        lastMovePtRef.current = pt;
      }
      return;
    }

    if (!isDrawingRef.current) return;

    if (activeTool === 'eraser') {
      const threshold = Math.max(0.015, toolSettings.size / Math.max(size.width, 400));
      const hit = [...strokes].reverse().find((s) => strokeHitTest(s, pt.x, pt.y, threshold));
      if (hit) onEraseStroke(hit.id);
      return;
    }

    if (activeTool === 'laser') {
      setLaserTrails((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        return [...prev.slice(0, -1), { ...last, points: [...last.points, pt], createdAt: Date.now() }];
      });
      return;
    }

    if (activeTool === 'shape') {
      const first = draftPointsRef.current[0] ?? pt;
      draftPointsRef.current = [first, pt];
    } else {
      const prevLast = draftPointsRef.current[draftPointsRef.current.length - 1];
      // Lightweight distance filter to avoid redundant micro-points
      if (prevLast && Math.hypot(pt.x - prevLast.x, pt.y - prevLast.y) < 0.0012) {
        return;
      }
      draftPointsRef.current.push(pt);
    }
    scheduleDraftFlush();
  };

  const finishStroke = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (isMovingRef.current) {
      isMovingRef.current = false;
      lastMovePtRef.current = null;
      return;
    }
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const pts = draftPointsRef.current;
    draftPointsRef.current = [];
    setDraftPoints(null);

    if (activeTool === 'lasso' && pts.length >= 3) {
      const hitIds = strokes
        .filter((s) => s.points.some((p) => pointInPolygon(p.x, p.y, pts)))
        .map((s) => s.id);
      setSelectedIds(hitIds);
      return;
    }

    if (activeTool !== 'eraser' && activeTool !== 'laser' && activeTool !== 'lasso' && pts.length > 0) {
      const validTool = activeTool as Stroke['tool'];
      const stroke: Stroke = {
        id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tool: validTool,
        color: toolSettings.color,
        size: toolSettings.size,
        opacity: toolSettings.opacity,
        points: pts,
        createdAt: Date.now(),
      };
      onAddStroke(stroke);
    }
  };

  return (
    <svg
      ref={containerRef}
      className={className}
      style={{
        pointerEvents: interactive ? 'auto' : 'none',
        cursor: !interactive ? 'default' : activeTool === 'eraser' ? 'cell' : 'crosshair',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      aria-label="Annotation drawing layer"
    >
      <defs>
        <filter id="lumen-pencil-texture" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      {strokes.map((s) => (
        <StrokeItem key={s.id} stroke={s} width={size.width} height={size.height} />
      ))}

      {selectedIds.length > 0 && (() => {
        const selectedStrokes = strokes.filter((s) => selectedIds.includes(s.id));
        if (selectedStrokes.length === 0) return null;
        let minX = 1;
        let minY = 1;
        let maxX = 0;
        let maxY = 0;
        for (const s of selectedStrokes) {
          const b = getStrokeBounds(s);
          minX = Math.min(minX, b.minX);
          minY = Math.min(minY, b.minY);
          maxX = Math.max(maxX, b.maxX);
          maxY = Math.max(maxY, b.maxY);
        }
        const pad = 8;
        return (
          <rect
            x={minX * size.width - pad}
            y={minY * size.height - pad}
            width={(maxX - minX) * size.width + pad * 2}
            height={(maxY - minY) * size.height + pad * 2}
            fill="rgba(83, 105, 216, 0.08)"
            stroke="#5369d8"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            rx={4}
            pointerEvents="none"
          />
        );
      })()}

      {draftPoints && activeTool === 'lasso' && (
        <path
          d={`${pointsToSmoothPathD(draftPoints, size.width, size.height)} Z`}
          fill="rgba(83, 105, 216, 0.1)"
          stroke="#5369d8"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      )}

      {draftPoints &&
        activeTool !== 'eraser' &&
        activeTool !== 'laser' &&
        activeTool !== 'lasso' &&
        activeTool !== 'select' &&
        activeTool !== 'text' &&
        activeTool !== 'image' && (
          <StrokeItem
            stroke={{
              id: 'draft',
              tool: activeTool,
              color: toolSettings.color,
              size: toolSettings.size,
              opacity: toolSettings.opacity,
              points: draftPoints,
            }}
            width={size.width}
            height={size.height}
          />
        )}

      {laserTrails.map((trail) => {
        const age = Date.now() - trail.createdAt;
        const opacity = Math.max(0, 1 - age / 950);
        return (
          <path
            key={trail.id}
            d={pointsToSmoothPathD(trail.points, size.width, size.height)}
            fill="none"
            stroke={trail.color}
            strokeWidth={trail.size}
            strokeOpacity={opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}

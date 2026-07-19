import React from "react";
import { Responsive, WidthProvider } from "react-grid-layout/legacy";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const ResponsiveGridLayout = WidthProvider(Responsive);

// ══════════════════════════════════════════════════════════════════
// GRID LAYOUT — react-grid-layout wrapper with glassmorphism styling
// ══════════════════════════════════════════════════════════════════

export default function GridLayout({
  layouts,
  onLayoutChange,
  editMode,
  children,
  cols = { lg: 12, md: 10, sm: 6 },
  rowHeight = 60,
}) {
  return (
    <>
      <ResponsiveGridLayout
        className="layout"
        layouts={layouts}
        onLayoutChange={(layout, allLayouts) => onLayoutChange?.(layout, allLayouts)}
        breakpoints={{ lg: 1200, md: 768, sm: 480 }}
        cols={cols}
        rowHeight={rowHeight}
        isDraggable={editMode}
        isResizable={editMode}
        draggableHandle=".widget-drag-handle"
        margin={[16, 16]}
        containerPadding={[0, 0]}
        useCSSTransforms={true}
      >
        {children}
      </ResponsiveGridLayout>
      <style>{`
        .react-grid-item.react-grid-placeholder {
          background: rgba(34, 211, 238, 0.08) !important;
          border: 2px dashed rgba(34, 211, 238, 0.3) !important;
          border-radius: 12px !important;
          opacity: 1 !important;
        }
        /* Custom resize handle styling */
        .react-grid-item > .react-resizable-handle {
          opacity: 0.5;
          transition: opacity 0.2s, transform 0.2s;
          background-image: none !important;
          width: 20px;
          height: 20px;
          bottom: 4px;
          right: 4px;
        }
        .react-grid-item > .react-resizable-handle::after {
          content: "";
          position: absolute;
          right: 4px;
          bottom: 4px;
          width: 8px;
          height: 8px;
          border-right: 2px solid rgba(34, 211, 238, 0.8);
          border-bottom: 2px solid rgba(34, 211, 238, 0.8);
          border-radius: 1px;
        }
        .react-grid-item:hover > .react-resizable-handle,
        .react-grid-item.react-grid-item--resizing > .react-resizable-handle {
          opacity: 1;
          transform: scale(1.2);
        }
      `}</style>
    </>
  );
}

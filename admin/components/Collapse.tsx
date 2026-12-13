'use client';

import type { ReactNode } from 'react';

interface CollapseProps {
  open: boolean;
  children: ReactNode;
}

export function Collapse({ open, children }: CollapseProps) {
  return (
    <div
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateRows: open ? '1fr' : '0fr',
        transition: 'grid-template-rows 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
      aria-hidden={!open}
    >
      <div
        style={{
          minHeight: 0,
          overflow: 'hidden',
          visibility: open ? 'visible' : 'hidden',
          transition: 'visibility 220ms ease',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

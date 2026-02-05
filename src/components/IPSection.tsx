'use client';

import { ComponentSlider } from './ComponentSlider';
import { IPCoverageMap } from './IPCoverageMap';
import { useIPComponents } from '@/hooks';

export function IPSection() {
  const ipComponents = useIPComponents();

  return (
    <div className="space-y-4">
      {/* Visual coverage map */}
      <IPCoverageMap />

      {/* IP sub-component sliders */}
      <div className="space-y-3">
        {ipComponents.map((component) => (
          <ComponentSlider key={component.id} component={component} />
        ))}
      </div>
    </div>
  );
}

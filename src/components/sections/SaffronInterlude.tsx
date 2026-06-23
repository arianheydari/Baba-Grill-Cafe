'use client';

import { useState } from 'react';
import SaffronThreads from '@/components/SaffronThreads';
import PersianPattern from '@/components/ui/PersianPattern';

export default function SaffronInterlude() {
  const [engineFailed, setEngineFailed] = useState(false);

  return (
    <section
      className="saffron-section-wrapper relative h-[100vh] w-full overflow-hidden bg-baba-burgundy"
      aria-label="Interactive saffron threads"
    >
      <PersianPattern variant="emboss" opacity={0.14} size={72} />

      {!engineFailed && (
        <SaffronThreads onError={() => setEngineFailed(true)} />
      )}
    </section>
  );
}

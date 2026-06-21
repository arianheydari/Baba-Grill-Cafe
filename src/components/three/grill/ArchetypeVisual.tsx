'use client';

import type { GrillArchetype } from '@/lib/data/grillVisuals';
import type { SidePropVariant } from './archetypes/SideProp';
import KoobidehSkewer from './archetypes/KoobidehSkewer';
import JoojehSkewer from './archetypes/JoojehSkewer';
import VegSkewer from './archetypes/VegSkewer';
import MixedStarterSkewer from './archetypes/MixedStarterSkewer';
import SideProp from './archetypes/SideProp';

const SIDE_PROP_VARIANTS: Record<string, SidePropVariant> = {
  'side-pot': 'pot',
  'cold-plate': 'plate',
  'flat-plate': 'pan',
  'breakfast-pan': 'breakfast-pan',
  'dessert-bowl': 'bowl',
  'drink-prop': 'samovar',
  garnish: 'garnish',
};

const SKEWER_ARCHETYPES = new Set<GrillArchetype>([
  'koobideh',
  'joojeh',
  'veg',
  'mixed-starter',
]);

function ArchetypeVisual({
  archetype,
  mini,
}: {
  archetype: GrillArchetype;
  mini?: boolean;
}) {
  const scale = mini ? 0.82 : 1;

  if (SKEWER_ARCHETYPES.has(archetype)) {
    return (
      <group scale={scale}>
        {archetype === 'koobideh' && <KoobidehSkewer />}
        {archetype === 'joojeh' && <JoojehSkewer />}
        {archetype === 'veg' && <VegSkewer />}
        {archetype === 'mixed-starter' && <MixedStarterSkewer />}
      </group>
    );
  }

  const variant = SIDE_PROP_VARIANTS[archetype];
  if (variant) {
    return (
      <group scale={scale}>
        <SideProp variant={variant} />
      </group>
    );
  }

  return <KoobidehSkewer />;
}

export default ArchetypeVisual;

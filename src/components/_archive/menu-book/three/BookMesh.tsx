'use client';

import type * as THREE from 'three';
import type { SpringValue } from '@react-spring/three';
import BackCover from './BackCover';
import PageBlock from './PageBlock';
import BookSpine from './BookSpine';
import FrontCover from './FrontCover';
import OpenPages from './OpenPages';

export default function BookMesh({
  leather,
  arabesque,
  paper,
  coverRotation,
}: {
  leather: THREE.CanvasTexture;
  arabesque: THREE.CanvasTexture;
  paper: THREE.CanvasTexture;
  coverRotation: SpringValue<number>;
}) {
  return (
    <group>
      <BackCover leather={leather} />
      <PageBlock paper={paper} />
      <BookSpine leather={leather} />
      <FrontCover
        leather={leather}
        arabesque={arabesque}
        coverRotation={coverRotation}
      />
      <OpenPages paper={paper} />
    </group>
  );
}

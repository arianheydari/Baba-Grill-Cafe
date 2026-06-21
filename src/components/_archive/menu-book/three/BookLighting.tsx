'use client';

export default function BookLighting() {
  return (
    <>
      <ambientLight intensity={0.32} color="#FFF8EE" />

      <directionalLight
        intensity={0.9}
        color="#FFE8C8"
        position={[-2.5, 5, 3.5]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />

      {/* Warm fill — lifts leather detail on the cover */}
      <pointLight
        intensity={1.8}
        color="#E8C47A"
        position={[0.8, 1.8, 2.2]}
        distance={8}
        decay={2}
      />

      {/* Subtle gold rim — separates book from dark background */}
      <pointLight
        intensity={0.45}
        color="#C4973A"
        position={[-2, 0.4, -1.2]}
        distance={7}
        decay={2}
      />
    </>
  );
}

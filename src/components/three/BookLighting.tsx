'use client';

export default function BookLighting() {
  return (
    <>
      <ambientLight intensity={0.28} color="#FFF5E6" />

      <directionalLight
        intensity={1.1}
        color="#FFF0D6"
        position={[-3, 4, 3]}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Gold accent — catches the embossed cover details */}
      <pointLight
        intensity={2.4}
        color="#E8C47A"
        position={[0.6, 2.2, 1.8]}
        distance={9}
        decay={2}
      />

      {/* Cool rim — separates the book from the dark background */}
      <pointLight
        intensity={0.35}
        color="#5060AA"
        position={[-2.5, 0.5, -1.5]}
        distance={6}
        decay={2}
      />
    </>
  );
}

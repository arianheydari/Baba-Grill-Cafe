'use client';

import { Component, useEffect, useState, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { PAGE_D } from './constants';
import { menu } from '@/lib/data/menu';

/** Keeps a content hiccup from tearing down the whole WebGL canvas. */
class ContentBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const cormorant = 'var(--font-cormorant), serif';
const nastaliq = 'var(--font-nastaliq), serif';

function OpenPagesHTML({
  selectedCategory,
  setSelectedCategory,
}: {
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  const [renderedCategory, setRenderedCategory] = useState(selectedCategory);
  const [fade, setFade] = useState(1);

  // Page-turn transition on category change.
  useEffect(() => {
    if (selectedCategory === renderedCategory) return;
    setFade(0);
    const t = window.setTimeout(() => {
      setRenderedCategory(selectedCategory);
      setFade(1);
    }, 180);
    return () => window.clearTimeout(t);
  }, [selectedCategory, renderedCategory]);

  const category =
    menu.find((c) => c.id === renderedCategory) ?? menu[0];

  return (
    <div
      style={{
        display: 'flex',
        width: 600,
        userSelect: 'none',
      }}
    >
      {/* LEFT PAGE — category list */}
      <div
        style={{
          width: 300,
          padding: 24,
          background: 'rgba(240,227,200,0.96)',
          borderRight: '1px solid rgba(196,151,58,0.3)',
        }}
      >
        <div
          dir="rtl"
          lang="fa"
          style={{
            fontFamily: nastaliq,
            fontSize: 18,
            color: '#C4973A',
            textAlign: 'center',
          }}
        >
          منو
        </div>
        <div
          style={{
            borderTop: '1px solid rgba(196,151,58,0.3)',
            margin: '8px 0 16px',
          }}
        />
        {menu.map((c) => {
          const selected = c.id === selectedCategory;
          return (
            <div
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              style={{
                padding: '7px 12px',
                fontFamily: cormorant,
                fontStyle: 'italic',
                fontSize: 15,
                color: selected ? '#C4973A' : '#3D2010',
                cursor: 'pointer',
                borderLeft: selected
                  ? '2px solid #C4973A'
                  : '2px solid transparent',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span>{c.name}</span>
              <span
                dir="rtl"
                lang="fa"
                style={{
                  fontFamily: nastaliq,
                  fontSize: 12,
                  color: 'rgba(196,151,58,0.6)',
                }}
              >
                {c.persianName}
              </span>
            </div>
          );
        })}
      </div>

      {/* RIGHT PAGE — items of selected category */}
      <div
        style={{
          width: 300,
          padding: 24,
          background: 'rgba(240,227,200,0.96)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            opacity: fade,
            transform: fade ? 'translateX(0)' : 'translateX(10px)',
            transition: 'opacity 180ms ease, transform 180ms ease',
          }}
        >
          <div
            style={{
              fontFamily: cormorant,
              fontStyle: 'italic',
              fontSize: 18,
              color: '#3D2010',
            }}
          >
            {category.name}
          </div>
          <div
            dir="rtl"
            lang="fa"
            style={{ fontFamily: nastaliq, fontSize: 13, color: '#C4973A' }}
          >
            {category.persianName}
          </div>
          <div
            style={{
              borderTop: '1px solid rgba(196,151,58,0.3)',
              margin: '8px 0 12px',
            }}
          />
          <div style={{ maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
            {category.items.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(196,151,58,0.15)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 10,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: cormorant,
                      fontStyle: 'italic',
                      fontWeight: 600,
                      fontSize: 13,
                      color: '#3D2010',
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: '#6B4C2A',
                      marginTop: 2,
                      lineHeight: 1.4,
                    }}
                  >
                    {item.description}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: cormorant,
                    fontWeight: 600,
                    fontSize: 14,
                    color: '#C4973A',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.price}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OpenPageContent({
  visible,
  selectedCategory,
  setSelectedCategory,
}: {
  visible: boolean;
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  if (!visible) return null;
  return (
    <Html
      transform
      position={[0, 0, PAGE_D / 2 + 0.02]}
      distanceFactor={1.8}
      style={{ pointerEvents: 'auto' }}
    >
      <ContentBoundary>
        <OpenPagesHTML
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      </ContentBoundary>
    </Html>
  );
}

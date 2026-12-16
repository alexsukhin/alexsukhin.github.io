import { useEffect, useRef } from 'react';
import outline from '../assets/jellyfish.png?inline';
import { startJellyfish } from './jellyfish.js';

export default function Jellyfish() {
  const box = useRef(null);

  useEffect(() => startJellyfish(box.current, outline), []);

  return (
    <div
      ref={box}
      className="jellyfish"
      role="img"
      aria-label="A pink and purple jellyfish made of drifting dots"
    />
  );
}

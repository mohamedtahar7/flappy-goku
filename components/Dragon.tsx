import React from "react";
import styles from "./Dragon.module.css";

interface DragonProps {
  y: number;
  velocity: number;
  isFlapping: boolean;
  isPlaying: boolean;
}

export default function Dragon({
  y,
  velocity,
  isFlapping,
  isPlaying,
}: DragonProps) {
  const tiltAngle = isPlaying ? Math.min(Math.max(velocity * 2.4, -22), 42) : 0;

  return (
    <div
      className={styles.dragonWrapper}
      style={{
        transform: `translate3d(0, ${y}px, 0) rotate(${tiltAngle}deg)`,
      }}
    >
      <img
        src="/goku.png"
        alt="Goku 2D character"
        draggable={false}
        className={`${styles.spriteImg} ${
          isFlapping ? styles.flapBoost : styles.hoverIdle
        }`}
      />
    </div>
  );
}

import React from "react";
import styles from "./Obstacle.module.css";

export interface ObstacleData {
  id: number;
  x: number;
  gapTop: number;
  gapHeight: number;
  passed: boolean;
}

interface ObstacleProps {
  data: ObstacleData;
  gameHeight: number;
}

export default function Obstacle({ data, gameHeight }: ObstacleProps) {
  const bottomPillarHeight = Math.max(
    0,
    gameHeight - (data.gapTop + data.gapHeight),
  );

  return (
    <>
      {/* Top Pillar */}
      <div
        className={`${styles.pillar} ${styles.pillarTop}`}
        style={{
          transform: `translate3d(${data.x}px, 0, 0)`,
          height: `${data.gapTop}px`,
        }}
      >
        <div className={`${styles.cap} ${styles.capTop}`} />
      </div>

      {/* Bottom Pillar */}
      <div
        className={`${styles.pillar} ${styles.pillarBottom}`}
        style={{
          transform: `translate3d(${data.x}px, 0, 0)`,
          bottom: "0px",
          height: `${bottomPillarHeight}px`,
        }}
      >
        <div className={`${styles.cap} ${styles.capBottom}`} />
      </div>
    </>
  );
}

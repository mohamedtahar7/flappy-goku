import React from "react";
import styles from "./Hud.module.css";

export type GameStatus = "IDLE" | "PLAYING" | "GAME_OVER";

interface HudProps {
  status: GameStatus;
  score: number;
  highScore: number;
  isNewRecord: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
}

export default function Hud({
  status,
  score,
  highScore,
  isNewRecord,
  isMuted,
  onToggleMute,
  onStart,
}: HudProps) {
  return (
    <div className={styles.hudContainer}>
      <button
        type="button"
        className={styles.muteButton}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        aria-label={isMuted ? "Unmute music" : "Mute music"}
      >
        {isMuted ? "Sound: Off" : "Sound: On"}
      </button>

      {status === "PLAYING" && (
        <div className={styles.scoreBoard}>
          <span className={styles.currentScore}>{score}</span>
          <span className={styles.bestBadge}>Best: {highScore}</span>
        </div>
      )}

      {status === "IDLE" && (
        <div className={styles.overlayCard}>
          <h1 className={styles.title}>Flappy Dragon</h1>
          <p className={styles.subtitle}>
            Press <strong>Space</strong>, <strong>Up Arrow</strong>, or{" "}
            <strong>Click</strong> to fly through the pillars.
          </p>
          <button
            type="button"
            className={styles.actionButton}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onStart();
            }}
          >
            Take Flight
          </button>
        </div>
      )}

      {status === "GAME_OVER" && (
        <div className={styles.overlayCard}>
          {isNewRecord && (
            <span className={styles.newRecordTag}>New High Score!</span>
          )}
          <h2 className={styles.title}>Game Over</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Score</span>
              <span className={styles.statValue}>{score}</span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Best</span>
              <span className={`${styles.statValue} ${styles.statValueGold}`}>
                {highScore}
              </span>
            </div>
          </div>
          <button
            type="button"
            className={styles.actionButton}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onStart();
            }}
          >
            Fly Again
          </button>
        </div>
      )}
    </div>
  );
}

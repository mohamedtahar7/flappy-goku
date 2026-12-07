"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Dragon from "./Dragon";
import Obstacle, { ObstacleData } from "./Obstacle";
import Hud, { GameStatus } from "./Hud";
import styles from "./Game.module.css";

const DRAGON_X = 190;
const DRAGON_WIDTH = 98;
const DRAGON_HEIGHT = 64;
const GRAVITY = 0.5;
const JUMP_STRENGTH = -8.6;
const OBSTACLE_WIDTH = 116;

// Brisk start -> progressively faster and tighter as score increases
const START_OBSTACLE_SPEED = 7.6;
const MAX_OBSTACLE_SPEED = 16.0;
const SPEED_STEP_PER_SCORE = 0.28;

const START_SPAWN_INTERVAL = 1050; // ms between obstacles at start
const MIN_SPAWN_INTERVAL = 480; // ms at high scores (fast arrival)
const SPAWN_STEP_PER_SCORE = 28;

const START_GAP_HEIGHT = 230;
const MIN_GAP_HEIGHT = 168;
const GAP_SHRINK_PER_SCORE = 2.4;

const BG_SCROLL_FACTOR = 0.4;

export default function Game() {
  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: 1280,
    height: 720,
  });

  const [status, setStatus] = useState<GameStatus>("IDLE");
  const [dragonY, setDragonY] = useState<number>(320);
  const [velocity, setVelocity] = useState<number>(0);
  const [isFlapping, setIsFlapping] = useState<boolean>(false);
  const [obstacles, setObstacles] = useState<ObstacleData[]>([]);
  const [bgOffset, setBgOffset] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const viewportRef = useRef<{ width: number; height: number }>({
    width: 1280,
    height: 720,
  });
  const statusRef = useRef<GameStatus>("IDLE");
  const dragonYRef = useRef<number>(320);
  const velocityRef = useRef<number>(0);
  const obstaclesRef = useRef<ObstacleData[]>([]);
  const bgOffsetRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const highScoreRef = useRef<number>(0);
  const lastSpawnTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);
  const flapTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const obstacleIdCounter = useRef<number>(0);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const gameOverAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const bgm = new Audio("/bgm.MP3");
    bgm.loop = true;
    bgm.volume = 0.4;
    bgmRef.current = bgm;

    const loseSound = new Audio("/bgm2.mp3");
    loseSound.loop = false;
    loseSound.volume = 0.55;
    gameOverAudioRef.current = loseSound;

    return () => {
      bgm.pause();
      loseSound.pause();
      bgmRef.current = null;
      gameOverAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.muted = isMuted;
    }
    if (gameOverAudioRef.current) {
      gameOverAudioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      viewportRef.current = { width, height };
      setViewport({ width, height });

      if (statusRef.current === "IDLE") {
        const centerY = Math.max(80, height / 2 - 41);
        dragonYRef.current = centerY;
        setDragonY(centerY);
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("flappy_dragon_best");
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed)) {
        setHighScore(parsed);
        highScoreRef.current = parsed;
      }
    }
  }, []);

  const triggerFlapVisual = useCallback(() => {
    setIsFlapping(true);
    if (flapTimeoutRef.current) clearTimeout(flapTimeoutRef.current);
    flapTimeoutRef.current = setTimeout(() => setIsFlapping(false), 200);
  }, []);

  const endGame = useCallback(() => {
    statusRef.current = "GAME_OVER";
    setStatus("GAME_OVER");
    setShake(true);
    setTimeout(() => setShake(false), 260);

    if (bgmRef.current) {
      bgmRef.current.pause();
      bgmRef.current.currentTime = 0;
    }
    if (gameOverAudioRef.current) {
      gameOverAudioRef.current.currentTime = 0;
      gameOverAudioRef.current.play().catch(() => {});
    }

    if (scoreRef.current > highScoreRef.current) {
      highScoreRef.current = scoreRef.current;
      setHighScore(scoreRef.current);
      setIsNewRecord(true);
      localStorage.setItem("flappy_dragon_best", scoreRef.current.toString());
    }
  }, []);

  const startGame = useCallback(() => {
    const startY = Math.max(80, viewportRef.current.height / 2 - 41);
    const now = performance.now();
    statusRef.current = "PLAYING";
    dragonYRef.current = startY;
    velocityRef.current = JUMP_STRENGTH;
    obstaclesRef.current = [];
    scoreRef.current = 0;
    obstacleIdCounter.current = 0;
    // First obstacle arrives quickly after takeoff
    lastSpawnTimeRef.current = now - START_SPAWN_INTERVAL + 180;

    setStatus("PLAYING");
    setDragonY(startY);
    setVelocity(JUMP_STRENGTH);
    setObstacles([]);
    setScore(0);
    setIsNewRecord(false);
    triggerFlapVisual();

    if (gameOverAudioRef.current) {
      gameOverAudioRef.current.pause();
      gameOverAudioRef.current.currentTime = 0;
    }
    if (bgmRef.current) {
      bgmRef.current.currentTime = 0;
      bgmRef.current.play().catch(() => {});
    }
  }, [triggerFlapVisual]);

  const flap = useCallback(() => {
    if (statusRef.current === "PLAYING") {
      velocityRef.current = JUMP_STRENGTH;
      setVelocity(JUMP_STRENGTH);
      triggerFlapVisual();
    } else if (statusRef.current === "IDLE") {
      startGame();
    }
  }, [startGame, triggerFlapVisual]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (statusRef.current === "GAME_OVER") {
          startGame();
        } else {
          flap();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flap, startGame]);

  useEffect(() => {
    let lastTime = performance.now();

    const update = (now: number) => {
      const deltaMs = now - lastTime;
      lastTime = now;
      const dt = Math.min(deltaMs / 16.667, 2);
      const { width: gameWidth, height: gameHeight } = viewportRef.current;

      if (statusRef.current === "IDLE") {
        const baseY = Math.max(80, gameHeight / 2 - 41);
        const hoverY = baseY + Math.sin(now / 280) * 10;
        dragonYRef.current = hoverY;
        setDragonY(hoverY);
      } else if (statusRef.current === "PLAYING") {
        velocityRef.current += GRAVITY * dt;
        dragonYRef.current += velocityRef.current * dt;

        if (dragonYRef.current < 0) {
          dragonYRef.current = 0;
          velocityRef.current = 0;
        }

        const maxY = gameHeight - DRAGON_HEIGHT;
        if (dragonYRef.current >= maxY) {
          dragonYRef.current = maxY;
          setDragonY(maxY);
          endGame();
          animationFrameRef.current = requestAnimationFrame(update);
          return;
        }

        const currentScore = scoreRef.current;

        // Deterministic speed & arrival interval that ramp up with score
        const currentSpeed = Math.min(
          MAX_OBSTACLE_SPEED,
          START_OBSTACLE_SPEED + currentScore * SPEED_STEP_PER_SCORE,
        );

        const spawnInterval = Math.max(
          MIN_SPAWN_INTERVAL,
          START_SPAWN_INTERVAL - currentScore * SPAWN_STEP_PER_SCORE,
        );

        const currentGapHeight = Math.max(
          MIN_GAP_HEIGHT,
          START_GAP_HEIGHT - currentScore * GAP_SHRINK_PER_SCORE,
        );

        bgOffsetRef.current =
          (bgOffsetRef.current - currentSpeed * BG_SCROLL_FACTOR * dt) %
          gameWidth;
        setBgOffset(bgOffsetRef.current);

        if (now - lastSpawnTimeRef.current >= spawnInterval) {
          const nextIndex = ++obstacleIdCounter.current;
          const margin = 80;
          const minGapTop = margin;
          const maxGapTop = Math.max(
            minGapTop + 20,
            gameHeight - currentGapHeight - margin,
          );
          const centerGapTop = (minGapTop + maxGapTop) / 2;
          const maxSwing = (maxGapTop - minGapTop) / 2;

          // Deterministic wave pattern: gentle early on, wider swings as score rises
          const difficultyRatio = Math.min(currentScore / 22, 1);
          const waveAmplitude = maxSwing * (0.25 + 0.75 * difficultyRatio);
          const waveValue =
            Math.sin(nextIndex * 1.15) * 0.75 +
            Math.cos(nextIndex * 0.55) * 0.25;
          const gapTop = Math.round(centerGapTop + waveValue * waveAmplitude);

          obstaclesRef.current.push({
            id: nextIndex,
            x: gameWidth + 20,
            gapTop,
            gapHeight: currentGapHeight,
            passed: false,
          });
          lastSpawnTimeRef.current = now;
        }

        const dragonLeft = DRAGON_X + 12;
        const dragonRight = DRAGON_X + DRAGON_WIDTH;
        const dragonTop = dragonYRef.current + 10;
        const dragonBottom = dragonYRef.current + DRAGON_HEIGHT;

        let hitDetected = false;

        obstaclesRef.current = obstaclesRef.current
          .map((obs) => {
            const nextX = obs.x - currentSpeed * dt;

            if (!obs.passed && nextX + OBSTACLE_WIDTH < DRAGON_X) {
              obs.passed = true;
              scoreRef.current += 1;
              setScore(scoreRef.current);
            }

            const obsLeft = nextX;
            const obsRight = nextX + OBSTACLE_WIDTH;

            const overlapsX = dragonRight > obsLeft && dragonLeft < obsRight;
            if (overlapsX) {
              const hitsTopPillar = dragonTop < obs.gapTop;
              const hitsBottomPillar =
                dragonBottom > obs.gapTop + obs.gapHeight;

              if (hitsTopPillar || hitsBottomPillar) {
                hitDetected = true;
              }
            }

            return { ...obs, x: nextX };
          })
          .filter((obs) => obs.x + OBSTACLE_WIDTH > -120);

        setDragonY(dragonYRef.current);
        setVelocity(velocityRef.current);
        setObstacles([...obstaclesRef.current]);

        if (hitDetected) {
          endGame();
        }
      }

      animationFrameRef.current = requestAnimationFrame(update);
    };

    animationFrameRef.current = requestAnimationFrame(update);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [endGame]);

  return (
    <div
      className={`${styles.gameFrame} ${shake ? styles.shake : ""}`}
      onPointerDown={flap}
      role="application"
      aria-label="Flappy Dragon Game"
    >
      <div
        className={styles.bgLayer}
        style={{
          transform: `translate3d(${bgOffset}px, 0, 0)`,
        }}
      />
      <div
        className={styles.bgLayer}
        style={{
          transform: `translate3d(${bgOffset + viewport.width}px, 0, 0)`,
        }}
      />

      {obstacles.map((obs) => (
        <Obstacle key={obs.id} data={obs} gameHeight={viewport.height} />
      ))}

      <Dragon
        y={dragonY}
        velocity={velocity}
        isFlapping={isFlapping}
        isPlaying={status === "PLAYING"}
      />

      <Hud
        status={status}
        score={score}
        highScore={highScore}
        isNewRecord={isNewRecord}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onStart={startGame}
      />
    </div>
  );
}

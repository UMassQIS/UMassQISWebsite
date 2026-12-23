import { useEffect, useRef, useState } from 'react';

export const WAVE_CANVAS_CONFIG = {
  framesPerSecond: 30,
  animationSpeed: .2,
  maxDevicePixelRatio: 1.5,
  ringCount: 18,
  maxDotsPerRing: 96,
  focusRing: 5,
  depthOfField: 4.2,
  dotRadius: 2,
  tiltDegrees: 20,
  rotationDegrees: -19,
  waveAmplitude: 1,
};

const FRAME_INTERVAL = 1000 / WAVE_CANVAS_CONFIG.framesPerSecond;
const degreesToRadians = (degrees: number) => degrees * (Math.PI / 180);

export function WaveCanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [domReady, setDomReady] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const markDomReady = () => setDomReady(true);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', markDomReady, { once: true });
    } else {
      markDomReady();
    }

    return () => document.removeEventListener('DOMContentLoaded', markDomReady);
  }, []);

  useEffect(() => {
    if (!domReady) {
      return;
    }

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    return animate(canvas, context, () => setCanvasReady(true));
  }, [domReady]);

  return (
    <div
      className={`hero-visual${canvasReady ? ' hero-visual--ready' : ''}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="hero-visual__canvas" />
    </div>
  );
}

function animate(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, onReady: () => void) {
  let cssWidth = 0;
  let cssHeight = 0;
  let animationFrameId: number | undefined;
  let animationTimerId: number | undefined;
  let isIntersecting = true;
  let isWindowFocused = document.hasFocus();
  let isDisposed = false;
  let hasDrawn = false;
  let elapsedBeforePause = 0;
  let animationStartedAt = performance.now();

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(bounds.width));
    const nextHeight = Math.max(1, Math.round(bounds.height));
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      WAVE_CANVAS_CONFIG.maxDevicePixelRatio,
    );

    cssWidth = nextWidth;
    cssHeight = nextHeight;

    const bitmapWidth = Math.round(nextWidth * pixelRatio);
    const bitmapHeight = Math.round(nextHeight * pixelRatio);

    if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) {
      canvas.width = bitmapWidth;
      canvas.height = bitmapHeight;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }
  }

  function drawRing(ringIndex: number, time: number) {
    const shortestSide = Math.min(cssWidth, cssHeight);
    const centerX = cssWidth * (cssWidth > 700 ? 0.7 : 0.62);
    const centerY = cssHeight * 0.54;
    const ringGap = shortestSide * 0.055;
    const radius = shortestSide * 0.055 + ringIndex * ringGap;
    const waveHeight = shortestSide * 0.055;
    const cameraDistance = shortestSide * 2.4;
    // Smaller tilt values flatten the rings toward the horizon. At 90 degrees
    // the underlying circles face the camera more directly.
    const pitch = degreesToRadians(WAVE_CANVAS_CONFIG.tiltDegrees);
    const roll = degreesToRadians(WAVE_CANVAS_CONFIG.rotationDegrees);
    const cosPitch = Math.cos(pitch);
    const sinPitch = Math.sin(pitch);
    const cosRoll = Math.cos(roll);
    const sinRoll = Math.sin(roll);
    const focusDepth = Math.max(0.1, WAVE_CANVAS_CONFIG.depthOfField);
    const focus = Math.exp(-Math.pow(
      (ringIndex - WAVE_CANVAS_CONFIG.focusRing) / focusDepth,
      2,
    ));
    const dotCount = Math.min(
      WAVE_CANVAS_CONFIG.maxDotsPerRing,
      Math.max(36, Math.round(radius / 5)),
    );
    const dotRadius = WAVE_CANVAS_CONFIG.dotRadius * (
      0.8 + focus * 0.65 + (1 - focus) * 0.25
    );

    context.beginPath();

    for (let pointIndex = 0; pointIndex < dotCount; pointIndex += 1) {
      const angle = (pointIndex / dotCount) * Math.PI * 2;
      const breathing = 1 + Math.sin(time * 0.42 + ringIndex * 0.31) * 0.025;
      const worldX = Math.cos(angle) * radius * breathing;
      const worldZ = Math.sin(angle) * radius;
      const wave = (
        Math.sin(worldX * 0.018 + time * 0.72)
        + Math.cos(worldZ * 0.024 - time * 0.48)
        + Math.sin((worldX + worldZ) * 0.011 + time * 0.27)
      ) * waveHeight * 0.34 * WAVE_CANVAS_CONFIG.waveAmplitude;

      const pitchedY = wave * cosPitch - worldZ * sinPitch;
      const pitchedZ = wave * sinPitch + worldZ * cosPitch;
      const rotatedX = worldX * cosRoll - pitchedY * sinRoll;
      const rotatedY = worldX * sinRoll + pitchedY * cosRoll;
      const perspective = cameraDistance / Math.max(cameraDistance * 0.35, cameraDistance + pitchedZ);
      const screenX = centerX + rotatedX * perspective;
      const screenY = centerY + rotatedY * perspective;

      context.moveTo(screenX + dotRadius, screenY);
      context.arc(screenX, screenY, dotRadius, 0, Math.PI * 2);
    }

    // Each ring is a single batched fill of circular particles. A soft shadow
    // makes rings outside the focal plane feel defocused without joining the
    // dots into stroked lines.
    context.fillStyle = `rgba(255, 244, 225, ${0.025 + focus * 0.04})`;
    context.shadowColor = 'rgba(255, 244, 225, 0.28)';
    context.shadowBlur = 3 + (1 - focus) * 4;
    context.fill();

    context.fillStyle = `rgba(255, 255, 255, ${0.08 + focus * 0.68})`;
    context.shadowColor = 'rgba(255, 255, 255, 0.5)';
    context.shadowBlur = focus * 2.5;
    context.fill();
    context.shadowBlur = 0;
  }

  function draw(time: number) {
    if (cssWidth === 0 || cssHeight === 0) {
      resizeCanvas();
    }

    context.clearRect(0, 0, cssWidth, cssHeight);
    const animationTime = time * WAVE_CANVAS_CONFIG.animationSpeed;

    for (
      let ringIndex = WAVE_CANVAS_CONFIG.ringCount - 1;
      ringIndex >= 0;
      ringIndex -= 1
    ) {
      drawRing(ringIndex, animationTime);
    }

    if (!hasDrawn) {
      hasDrawn = true;
      onReady();
    }
  }

  function stopAnimation() {
    if (animationFrameId !== undefined) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = undefined;
    }

    if (animationTimerId !== undefined) {
      window.clearTimeout(animationTimerId);
      animationTimerId = undefined;
    }
  }

  function shouldAnimate() {
    return (
      !document.hidden
      && isWindowFocused
      && isIntersecting
      && !reducedMotionQuery.matches
    );
  }

  function scheduleNextFrame() {
    if (!shouldAnimate() || isDisposed) {
      return;
    }

    animationTimerId = window.setTimeout(() => {
      animationFrameId = requestAnimationFrame(runAnimationFrame);
    }, FRAME_INTERVAL);
  }

  function runAnimationFrame(now: number) {
    animationFrameId = undefined;
    animationTimerId = undefined;
    const elapsed = elapsedBeforePause + (now - animationStartedAt) / 1000;
    draw(elapsed);
    scheduleNextFrame();
  }

  function startAnimation() {
    stopAnimation();
    resizeCanvas();

    if (!shouldAnimate()) {
      draw(elapsedBeforePause);
      return;
    }

    animationStartedAt = performance.now();
    animationFrameId = requestAnimationFrame(runAnimationFrame);
  }

  function pauseAnimation() {
    if (animationFrameId !== undefined || animationTimerId !== undefined) {
      elapsedBeforePause += (performance.now() - animationStartedAt) / 1000;
    }

    stopAnimation();
  }

  function updatePlayback() {
    if (shouldAnimate()) {
      startAnimation();
    } else {
      pauseAnimation();

      if (!hasDrawn) {
        resizeCanvas();
        draw(elapsedBeforePause);
      }
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    resizeCanvas();
    const elapsed = elapsedBeforePause + (
      shouldAnimate() ? (performance.now() - animationStartedAt) / 1000 : 0
    );
    draw(elapsed);
  });

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    isIntersecting = entry.isIntersecting;
    updatePlayback();
  }, { rootMargin: '80px' });

  const handleVisibilityChange = () => updatePlayback();
  const handleReducedMotionChange = () => updatePlayback();
  const handleWindowFocus = () => {
    isWindowFocused = true;
    updatePlayback();
  };
  const handleWindowBlur = () => {
    isWindowFocused = false;
    updatePlayback();
  };

  resizeObserver.observe(canvas);
  intersectionObserver.observe(canvas);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleWindowFocus);
  window.addEventListener('blur', handleWindowBlur);
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
  startAnimation();

  return () => {
    isDisposed = true;
    stopAnimation();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleWindowFocus);
    window.removeEventListener('blur', handleWindowBlur);
    reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
  };
}

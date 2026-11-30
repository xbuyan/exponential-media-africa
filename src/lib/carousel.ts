import { useEffect, type RefObject } from 'react';

export type CarouselDirection = 'prev' | 'next';

export interface CarouselScrollPlan {
  jumpLeft: number | null;
  targetLeft: number;
  shouldScroll: boolean;
}

export interface ComputeCarouselPlanInput {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  direction: CarouselDirection;
  isMarquee?: boolean;
}

const manualPauseUntilMap = new WeakMap<HTMLElement, number>();

export function computeCarouselScrollPlan({
  scrollLeft,
  scrollWidth,
  clientWidth,
  direction,
  isMarquee = false,
}: ComputeCarouselPlanInput): CarouselScrollPlan {
  const maxScroll = Math.max(0, scrollWidth - clientWidth);
  if (maxScroll <= 1 || clientWidth <= 0) {
    return { jumpLeft: null, targetLeft: scrollLeft, shouldScroll: false };
  }

  const rawStep = Math.max(280, Math.round(clientWidth * 0.65));

  if (isMarquee) {
    const halfWidth = scrollWidth / 2;
    const canWrapHalf = halfWidth > 1 && halfWidth <= maxScroll;

    if (canWrapHalf) {
      const step = Math.min(rawStep, Math.max(160, Math.floor(halfWidth * 0.85)));

      if (direction === 'prev') {
        if (scrollLeft >= step) {
          return {
            jumpLeft: null,
            targetLeft: Math.max(0, scrollLeft - step),
            shouldScroll: true,
          };
        }

        const wrappedStart = scrollLeft + halfWidth;
        if (wrappedStart <= maxScroll) {
          return {
            jumpLeft: wrappedStart,
            targetLeft: Math.max(0, wrappedStart - step),
            shouldScroll: true,
          };
        }

        if (scrollLeft > 2) {
          return {
            jumpLeft: null,
            targetLeft: 0,
            shouldScroll: true,
          };
        }

        return {
          jumpLeft: maxScroll,
          targetLeft: Math.max(0, maxScroll - step),
          shouldScroll: true,
        };
      }

      if (scrollLeft >= halfWidth) {
        const wrappedStart = Math.max(0, scrollLeft - halfWidth);
        return {
          jumpLeft: wrappedStart,
          targetLeft: Math.min(maxScroll, wrappedStart + step),
          shouldScroll: true,
        };
      }

      if (scrollLeft < maxScroll - 2) {
        return {
          jumpLeft: null,
          targetLeft: Math.min(maxScroll, scrollLeft + step),
          shouldScroll: true,
        };
      }

      const wrappedStart = Math.max(0, scrollLeft - halfWidth);
      return {
        jumpLeft: wrappedStart,
        targetLeft: Math.min(maxScroll, wrappedStart + step),
        shouldScroll: true,
      };
    }
  }

  const step = Math.min(rawStep, maxScroll);
  if (direction === 'prev') {
    if (scrollLeft <= 2) {
      return { jumpLeft: null, targetLeft: maxScroll, shouldScroll: true };
    }
    return {
      jumpLeft: null,
      targetLeft: Math.max(0, scrollLeft - step),
      shouldScroll: true,
    };
  }

  if (scrollLeft >= maxScroll - 2) {
    return { jumpLeft: null, targetLeft: 0, shouldScroll: true };
  }
  return {
    jumpLeft: null,
    targetLeft: Math.min(maxScroll, scrollLeft + step),
    shouldScroll: true,
  };
}

export function scrollCarouselElement(
  el: HTMLElement | null,
  direction: CarouselDirection
): void {
  if (!el) return;

  const isMarquee = Boolean(
    el.querySelector('.animate-recent-work, .animate-marquee-left, .animate-marquee-right')
  );
  const plan = computeCarouselScrollPlan({
    scrollLeft: el.scrollLeft,
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
    direction,
    isMarquee,
  });

  if (!plan.shouldScroll) return;

  manualPauseUntilMap.set(el, performance.now() + 750);

  if (plan.jumpLeft !== null) {
    const prevBehavior = el.style.scrollBehavior;
    el.style.scrollBehavior = 'auto';
    el.scrollLeft = plan.jumpLeft;
    el.style.scrollBehavior = prevBehavior;
    window.requestAnimationFrame(() => {
      el.scrollTo({ left: plan.targetLeft, behavior: 'smooth' });
    });
    return;
  }

  el.scrollTo({ left: plan.targetLeft, behavior: 'smooth' });
}

interface UseMarqueeAutoScrollOptions {
  direction?: 'left' | 'right';
  durationSeconds?: number;
  enabled?: boolean;
  resetKey?: string | number;
}

export function useMarqueeAutoScroll(
  ref: RefObject<HTMLElement | null>,
  {
    direction = 'left',
    durationSeconds = 68,
    enabled = true,
    resetKey,
  }: UseMarqueeAutoScrollOptions = {}
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.dataset.marqueeDriven = 'true';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!enabled || prefersReducedMotion) {
      return () => {
        delete el.dataset.marqueeDriven;
      };
    }

    let isHovered = false;
    let isPointerDown = false;
    let isFocusedWithin = false;
    let initializedDirection = direction === 'left';
    let exactScroll = el.scrollLeft;
    let lastTime = performance.now();
    let rafId = 0;

    const handlePointerEnter = () => {
      isHovered = true;
    };
    const handlePointerLeave = () => {
      isHovered = false;
      isPointerDown = false;
    };
    const handlePointerDown = () => {
      isPointerDown = true;
    };
    const handlePointerUp = () => {
      isPointerDown = false;
      exactScroll = el.scrollLeft;
    };
    const handleFocusIn = () => {
      isFocusedWithin = true;
    };
    const handleFocusOut = () => {
      isFocusedWithin = el.contains(document.activeElement);
    };

    el.addEventListener('pointerenter', handlePointerEnter);
    el.addEventListener('pointerleave', handlePointerLeave);
    el.addEventListener('pointerdown', handlePointerDown);
    el.addEventListener('pointerup', handlePointerUp);
    el.addEventListener('focusin', handleFocusIn);
    el.addEventListener('focusout', handleFocusOut);

    const stepFrame = (now: number) => {
      const halfWidth = el.scrollWidth / 2;
      const hasOverflow = el.scrollWidth > el.clientWidth + 1 && halfWidth > 1;

      if (!initializedDirection && hasOverflow) {
        initializedDirection = true;
        if (direction === 'right' && el.scrollLeft <= 1) {
          el.scrollLeft = halfWidth;
          exactScroll = el.scrollLeft;
        }
      }

      const pauseUntil = manualPauseUntilMap.get(el) || 0;
      const paused =
        isHovered ||
        isPointerDown ||
        isFocusedWithin ||
        document.hidden ||
        now < pauseUntil;

      if (hasOverflow && !paused) {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        const speed = halfWidth / Math.max(10, durationSeconds);

        if (Math.abs(el.scrollLeft - exactScroll) > 2) {
          exactScroll = el.scrollLeft;
        }

        if (direction === 'left') {
          exactScroll += speed * dt;
          if (exactScroll >= halfWidth) {
            exactScroll -= halfWidth;
          }
        } else {
          exactScroll -= speed * dt;
          if (exactScroll <= 0) {
            exactScroll += halfWidth;
          }
        }

        el.scrollLeft = exactScroll;
      } else {
        exactScroll = el.scrollLeft;
      }

      lastTime = now;
      rafId = window.requestAnimationFrame(stepFrame);
    };

    rafId = window.requestAnimationFrame(stepFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointerenter', handlePointerEnter);
      el.removeEventListener('pointerleave', handlePointerLeave);
      el.removeEventListener('pointerdown', handlePointerDown);
      el.removeEventListener('pointerup', handlePointerUp);
      el.removeEventListener('focusin', handleFocusIn);
      el.removeEventListener('focusout', handleFocusOut);
      delete el.dataset.marqueeDriven;
    };
  }, [ref, direction, durationSeconds, enabled, resetKey]);
}

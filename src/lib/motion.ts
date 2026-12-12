/** Central motion config. Every animation reads from here (framer-motion). */
export const duration = { fast: 0.25, base: 0.6, slow: 1.0, loader: 1.8 } as const;

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

/** Snappy spring for sliding indicators (menu category pill). */
export const spring = { type: "spring", stiffness: 420, damping: 34 } as const;

/** Short, small fade for items that change often (menu results). */
export const fadeIn = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: duration.fast, ease: ease.out } },
  exit: { opacity: 0, transition: { duration: duration.fast * 0.6, ease: ease.inOut } },
};

/** Dialog panels (dish detail). */
export const dialogPanel = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: duration.fast * 1.4, ease: ease.out } },
  exit: { opacity: 0, y: 12, scale: 0.99, transition: { duration: duration.fast * 0.8, ease: ease.inOut } },
};

/** Side drawer (selection). */
export const drawerPanel = {
  hidden: { x: "100%" },
  show: { x: 0, transition: { duration: duration.base * 0.75, ease: ease.out } },
  exit: { x: "100%", transition: { duration: duration.fast, ease: ease.inOut } },
};

export const backdrop = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.fast } },
  exit: { opacity: 0, transition: { duration: duration.fast } },
};

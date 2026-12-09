import { MotionConfig } from "framer-motion";
// Honors the visitor's "reduce motion" system setting for every animation on the site.
export function Providers({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

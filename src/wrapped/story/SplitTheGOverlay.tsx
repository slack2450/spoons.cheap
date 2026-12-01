import { AnimatePresence, motion } from 'framer-motion';
import { useStoryReducedMotion } from './motion';
import type { WrappedPub } from '../types';
import { buildSplitTheGUrl } from './splitTheG';

/**
 * Full-screen overlay hosting the Split the G mini-game in an iframe. The iframe only mounts
 * while open, so the game's assets load lazily. See splitTheG.ts for the URL contract.
 */
export function SplitTheGOverlay({
  open,
  pub,
  onClose,
}: {
  open: boolean;
  pub: WrappedPub;
  onClose: () => void;
}) {
  const reduced = useStoryReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060f0b]/88 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={reduced ? false : { y: 24, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, scale: 0.96, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative h-[100dvh] w-full overflow-hidden bg-[#120d0a] sm:h-[min(820px,92dvh)] sm:max-w-[430px] sm:rounded-[2.25rem] sm:border sm:border-white/20 sm:shadow-[0_32px_100px_rgba(0,0,0,0.75)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Split the G"
              className="absolute top-[calc(env(safe-area-inset-top)+14px)] right-4 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-sm font-bold text-cream shadow-lg backdrop-blur-md transition hover:bg-black/80 hover:text-white sm:top-4"
            >
              ✕
            </button>
            <iframe
              src={buildSplitTheGUrl(pub)}
              title={`Split the G at ${pub.name}`}
              className="h-full w-full border-0"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

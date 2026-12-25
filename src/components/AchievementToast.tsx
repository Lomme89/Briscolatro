import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award } from 'lucide-react';
import { Achievement } from '../game/albo';

/** A slip of paper dropped on the table; it leaves on its own. */
export function AchievementToast({ achievement, onDone }: { achievement: Achievement | null; onDone: () => void }) {
  useEffect(() => {
    if (!achievement) return;
    const timer = setTimeout(onDone, 3600);
    return () => clearTimeout(timer);
  }, [achievement, onDone]);

  return (
    <div className="fixed inset-x-0 bottom-3 sm:bottom-auto sm:top-3 z-[95] flex justify-center px-3 pointer-events-none" role="status">
      <AnimatePresence mode="wait">
        {achievement && (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1, rotate: -0.8 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 260 }}
            className="bar-paper rounded-[3px] px-4 py-2.5 flex items-center gap-3 max-w-sm"
          >
            <Award size={26} strokeWidth={1.6} className="ink-red shrink-0" aria-hidden />
            <span>
              <span className="font-pixel ink text-[19px] leading-tight block">{achievement.name}</span>
              <span className="font-retro ink-dim text-[16px] leading-tight block">{achievement.text}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

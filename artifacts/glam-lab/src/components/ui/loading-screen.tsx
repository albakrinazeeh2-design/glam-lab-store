import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export function LoadingScreen() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <motion.div
        animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center"
      >
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </motion.div>
      <p className="text-muted-foreground font-medium animate-pulse text-lg">
        جاري التحميل...
      </p>
    </div>
  );
}

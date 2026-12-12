"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { duration, ease } from "@/lib/motion";

export function Loader() {
  const [visible,setVisible] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setVisible(false), reduce ? 100 : duration.loader * 500);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div initial={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:duration.fast,ease:ease.inOut }} style={{ position:"fixed", zIndex:100, inset:0, background:"var(--bg-primary)", display:"grid", placeItems:"center" }}>
          <motion.div initial={{ opacity:0, scale:.96 }} animate={{ opacity:1, scale:1 }} transition={{ duration:duration.slow,ease:ease.out }} style={{ textAlign:"center" }}>
            <div className="ornament" style={{ width:"7rem", height:"7rem", margin:"0 auto 1.25rem", display:"grid", placeItems:"center", borderRadius:"999px 999px 0 0", borderBottom:0 }}>
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:duration.base,delay:.25 }} style={{ width:"1px", height:"3.5rem", background:"var(--gold)" }}/>
            </div>
            <div style={{ fontFamily:"var(--font-heading)", fontSize:"clamp(2rem,6vw,3.5rem)" }}>Le Derviche</div>
            <div style={{ color:"var(--gold)", fontSize:".58rem", letterSpacing:".35em", textTransform:"uppercase", marginTop:".5rem" }}>Bischwiller</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

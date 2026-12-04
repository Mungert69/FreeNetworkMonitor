import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";

const QuantumSecureHub = lazy(() => import("./QuantumSecureHub"));

export default function DeferredQuantumHub({ onAssistant }) {
  const container = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Box ref={container} sx={{ minHeight: 320 }}>
      {visible ? (
        <Suspense fallback={<Skeleton variant="rounded" height={420} />}>
          <QuantumSecureHub onAssistant={onAssistant} />
        </Suspense>
      ) : (
        <Skeleton variant="rounded" height={420} />
      )}
    </Box>
  );
}

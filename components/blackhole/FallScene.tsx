"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { SCHWARZSCHILD } from "@/lib/render/schwarzschild";
import { cameraUniforms, turnNearHorizon } from "@/lib/render/camera";

interface Props {
  /** Distance de la caméra au centre, en rayons de l'horizon. */
  distance: MotionValue<number>;
  active: boolean;
  animate: boolean;
  onFail: () => void;
}

export default function FallScene({ distance, active, animate, onFail }: Props) {
  const orbit = useRef(0);
  const [version, setVersion] = useState(0);

  // Sans animation, une nouvelle image n'est calculée que lorsque la distance change.
  useEffect(() => (animate ? undefined : distance.on("change", () => setVersion((v) => v + 1))), [distance, animate]);

  const frame = useCallback(
    ({ delta }: FrameInfo) => {
      const d = distance.get();
      if (animate) orbit.current += delta * 0.04;
      const turn = turnNearHorizon(d, 4, 1.5);
      return {
        uDiskNormal: [0, 1, 0.16],
        uDiskInner: 3,
        uDiskOuter: 12,
        uDiskPower: 1.05,
        uDiskKelvin: 5600,
        uMouseLens: 0,
        ...cameraUniforms({ distance: d, azimuth: orbit.current, elevation: 0.12, fov: 50 + 45 * turn, turn }),
      };
    },
    [distance, animate]
  );

  return <RayCanvas fragment={SCHWARZSCHILD} active={active} animate={animate} frame={frame} version={version} onFail={onFail} />;
}

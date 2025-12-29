import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";

// @ts-ignore
import { spline } from "@georgedoescode/spline";

import {
    Canvas,
    LinearGradient,
    Path,
    Skia,
    vec,
} from "@shopify/react-native-skia";
import { createNoise2D } from "simplex-noise";

function createPoints(centerX: number, centerY: number, containerSize?: number, morphOffset?: number) {
  const points = [];
  // how many points do we need
  const numPoints = 6;
  // used to equally space each point around the circle
  const angleStep = (Math.PI * 2) / numPoints;
  // the radius of the circle - scale based on container size, leaving room for morphing
  // Use 30% of container size to leave room for ±morphOffset
  const rad = containerSize ? Math.min(containerSize * 0.3, (containerSize / 2) - (morphOffset || 20)) : 90;

  for (let i = 1; i <= numPoints; i++) {
    // x & y coordinates of the current point
    const theta = i * angleStep;

    const x = centerX + Math.cos(theta) * rad;
    const y = centerY + Math.sin(theta) * rad;

    // store the point
    points.push({
      x: x,
      y: y,
      /* we need to keep a reference to the point's original {x, y} coordinates
       for when we modulate the values later */
      originX: x,
      originY: y,
      // more on this in a moment!
      noiseOffsetX: Math.random() * 1000,
      noiseOffsetY: Math.random() * 1000,
    });
  }

  return points;
}

function map(
  n: number,
  start1: number,
  end1: number,
  start2: number,
  end2: number
) {
  return ((n - start1) / (end1 - start1)) * (end2 - start2) + start2;
}

interface MorphingCircleProps {
  width?: number;
  height?: number;
  colors?: [string, string]; // Gradient colors
}

export const MorphingCircle = ({ width: propWidth, height: propHeight, colors = ["green", "yellow"] }: MorphingCircleProps = {}) => {
  const windowDimensions = useWindowDimensions();
  const width = propWidth ?? windowDimensions.width;
  const height = propHeight ?? windowDimensions.height;
  const centerX = width / 2;
  const centerY = height / 2;
  
  const noiseStep = 0.001; // Even slower animation
  const containerSize = Math.min(width, height);
  // Scale morph offset based on container size - reduced for less movement
  const morphOffset = Math.max(3, containerSize * 0.015); // Reduced to 1.5% for minimal movement
  
  // Initialize with initial path using useMemo
  const initialPath = useMemo(() => {
    const initialPoints = createPoints(centerX, centerY, containerSize, morphOffset);
    return spline(initialPoints, 1, true);
  }, [centerX, centerY, containerSize, morphOffset]);
  
  // Use React useState instead of Skia hooks
  const [pathString, setPathString] = useState(initialPath);
  const [colorNoiseVec, setColorNoiseVec] = useState(vec(256, 0));

  // Update path when dimensions change
  useEffect(() => {
    setPathString(initialPath);
  }, [initialPath]);

  // Use useEffect with requestAnimationFrame for animation
  useEffect(() => {
    const noise = createNoise2D();
    let animationFrame: number;
    let currentPoints = createPoints(centerX, centerY, containerSize, morphOffset); // Regular JS variable
    let currentHueOffset = 0; // Regular JS variable

    const animate = () => {
      const newPoints = [];
      for (let i = 0; i < currentPoints.length; i++) {
        const point = currentPoints[i];

        // return a pseudo random value between -1 / 1 based on this point's current x, y positions in "time"
        const nX = noise(point.noiseOffsetX, point.noiseOffsetX);
        const nY = noise(point.noiseOffsetY, point.noiseOffsetY);
        // map this noise value to a new value, using scaled morph offset
        const x = map(nX, -1, 1, point.originX - morphOffset, point.originX + morphOffset);
        const y = map(nY, -1, 1, point.originY - morphOffset, point.originY + morphOffset);
        
        // Clamp to bounds to ensure we stay within container
        const clampedX = Math.max(0, Math.min(width, x));
        const clampedY = Math.max(0, Math.min(height, y));

        // update the point's current coordinates (use clamped values)
        point.x = clampedX;
        point.y = clampedY;

        // progress the point's x, y values through "time"
        point.noiseOffsetX += noiseStep;
        point.noiseOffsetY += noiseStep;

        newPoints.push(point);
      }
      currentPoints = newPoints;
      currentHueOffset += noiseStep / 2;

      // Update state to trigger re-render
      const pathData = spline(currentPoints, 1, true);
      setPathString(pathData);

      const hueNoise = noise(currentHueOffset, currentHueOffset);
      const newValue = map(hueNoise, -1, 1, 0, 360);
      setColorNoiseVec(vec(256, newValue));

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [centerX, centerY, noiseStep, width, height, containerSize, morphOffset]);

  // Create path directly from string
  const path = pathString ? Skia.Path.MakeFromSVGString(pathString) : Skia.Path.Make();

  return (
    <Canvas style={{ width, height }}>
      {pathString && (
        <Path path={path}>
          <LinearGradient
            start={vec(0, 0)}
            end={colorNoiseVec}
            colors={colors}
          />
        </Path>
      )}
    </Canvas>
  );
};

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
  },
});


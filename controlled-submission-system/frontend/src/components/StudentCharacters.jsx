import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useAnimations, useFBX } from "@react-three/drei";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { LoopOnce, MathUtils } from "three";
import "./StudentCharacters.css";

function AnimatedStudent({ type, status, side }) {
  const group = useRef();
  const [entered, setEntered] = useState(false);

  const basePath = `/models/${type}/${type}-`;

  const walkingModel = useFBX(`${basePath}Walking.fbx`);
  const idleFile = useFBX(`${basePath}Idle.fbx`);
  const shakeFile = useFBX(`${basePath}Head-shake.fbx`);

  const character = useMemo(
    () => clone(walkingModel),
    [walkingModel]
  );

  const clips = useMemo(() => {
    const walk = walkingModel.animations[0]?.clone();
    const idle = idleFile.animations[0]?.clone();
    const shake = shakeFile.animations[0]?.clone();

    if (walk) walk.name = "walk";
    if (idle) idle.name = "idle";
    if (shake) shake.name = "shake";

    return [walk, idle, shake].filter(Boolean);
  }, [walkingModel, idleFile, shakeFile]);

  const { actions } = useAnimations(clips, group);

  // Walk into position, then stand idle.
  useEffect(() => {
    Object.values(actions).forEach((action) => action.stop());

    setEntered(false);

    if (actions.walk) {
      actions.walk.reset().fadeIn(0.25).play();
    }

    const timer = setTimeout(() => {
      actions.walk?.fadeOut(0.3);
      actions.idle?.reset().fadeIn(0.3).play();
      setEntered(true);
    }, 2400);

    return () => clearTimeout(timer);
  }, [actions]);

  // Password error reactions.
  useEffect(() => {
    if (!entered) return;

    const shouldShake =
      status === "third-error" ||
      (status === "first-error" && type === "male") ||
      (status === "second-error" && type === "female");

    Object.values(actions).forEach((action) => action.stop());

    if (shouldShake && actions.shake) {
      const duration = shakeFile.animations[0]?.duration || 1.5;

      actions.shake.reset();
      actions.shake.setLoop(LoopOnce, 1);
      actions.shake.clampWhenFinished = true;
      actions.shake.fadeIn(0.2).play();

      const timer = setTimeout(() => {
        actions.shake?.fadeOut(0.2);
        actions.idle?.reset().fadeIn(0.2).play();
      }, duration * 1000);

      return () => clearTimeout(timer);
    }

    if (actions.idle) {
      actions.idle.reset().fadeIn(0.2).play();
    }
  }, [status, entered, type, actions, shakeFile]);

  const targetX = side * 0.85;

  useFrame((_, delta) => {
    if (!group.current) return;

    group.current.position.x = MathUtils.damp(
      group.current.position.x,
      targetX,
      entered ? 5 : 2,
      delta
    );
  });

  return (
    <group
      ref={group}
      position={[side * 2.4, -1.45, 0]}
      scale={0.02}
    >
      <primitive object={character} />
    </group>
  );
}

function Scene({ status }) {
  return (
    <>
      <ambientLight intensity={2} />

      <directionalLight
        position={[3, 6, 5]}
        intensity={2.5}
      />

      <directionalLight
        position={[-4, 3, 2]}
        intensity={1}
      />

      <AnimatedStudent
        type="female"
        side={-1}
        status={status}
      />

      <AnimatedStudent
        type="male"
        side={1}
        status={status}
      />
    </>
  );
}

export default function StudentCharacters({ status = "idle" }) {
  return (
    <div className="student-companions">
      <Canvas
        camera={{
          position: [0, 1.1, 7],
          fov: 35,
        }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          <Scene status={status} />
        </Suspense>
      </Canvas>
    </div>
  );
}
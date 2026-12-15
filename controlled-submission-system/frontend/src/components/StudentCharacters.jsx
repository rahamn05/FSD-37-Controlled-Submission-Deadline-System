import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, useAnimations, useFBX } from "@react-three/drei";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { MathUtils } from "three";
import "./StudentCharacters.css";

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="model-missing-notice">
          <strong>3D model loading issue</strong>
          <p>{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function AnimatedStudent({ type, status, side, focusedField }) {
  const group = useRef();
  const [entered, setEntered] = useState(false);
  const shakeTimer = useRef(0);

  const basePath = `/models/${type}/${type}-`;

  const walkingModel = useFBX(`${basePath}Walking.fbx`);
  const idleFile = useFBX(`${basePath}Idle.fbx`);

  // Use idleFile as the base mesh so the resting posture & floor alignment are exact
  const character = useMemo(() => {
    const cloned = clone(idleFile);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return cloned;
  }, [idleFile]);

  const clips = useMemo(() => {
    const walk = walkingModel.animations[0]?.clone();
    const idle = idleFile.animations[0]?.clone();

    if (walk) walk.name = "walk";
    if (idle) idle.name = "idle";

    return [walk, idle].filter(Boolean);
  }, [walkingModel, idleFile]);

  const { actions } = useAnimations(clips, group);

  useEffect(() => {
    Object.values(actions).forEach((action) => action.stop());
    setEntered(false);

    if (actions.walk) {
      actions.walk.reset().fadeIn(0.25).play();
    }

    const timer = setTimeout(() => {
      actions.walk?.fadeOut(0.35);
      actions.idle?.reset().fadeIn(0.35).play();
      setEntered(true);
    }, 2200);

    return () => clearTimeout(timer);
  }, [actions]);

  useEffect(() => {
    if (!entered) return;

    const shouldShake =
      status === "third-error" ||
      (status === "first-error" && type === "male") ||
      (status === "second-error" && type === "female");

    if (shouldShake) {
      shakeTimer.current = 1.2;
    }
  }, [status, entered, type]);

  const targetX = side * 0.68;

  // Calibrated scale & Y-floor offset for Mixamo female vs male rigs
  const modelScale = type === "male" ? 0.0095 : 0.0165;
  const modelY = -1.42;

  useFrame((_, delta) => {
    if (!group.current) return;

    group.current.position.x = MathUtils.damp(
      group.current.position.x,
      targetX,
      entered ? 5 : 2.2,
      delta
    );

    let targetRotY = -side * 0.15;
    if (entered) {
      if (focusedField === "email") {
        targetRotY = 0.35;
      } else if (focusedField === "password") {
        targetRotY = -0.55;
      }
    }

    if (shakeTimer.current > 0) {
      shakeTimer.current = Math.max(0, shakeTimer.current - delta);
      group.current.rotation.y =
        targetRotY + Math.sin(shakeTimer.current * 24) * 0.35;
    } else {
      group.current.rotation.y = MathUtils.damp(
        group.current.rotation.y,
        targetRotY,
        4,
        delta
      );
    }
  });

  return (
    <group
      ref={group}
      position={[side * 2.4, modelY, 0]}
      scale={modelScale}
    >
      <primitive object={character} />
    </group>
  );
}

function Scene({ status, focusedField }) {
  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight position={[4, 7, 5]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[-5, 4, 3]} intensity={1.1} color="#93c5fd" />
      <pointLight position={[0, 2, 4]} intensity={0.8} color="#e0f2fe" />

      <Suspense fallback={null}>
        <AnimatedStudent
          type="female"
          side={-1}
          status={status}
          focusedField={focusedField}
        />
        <AnimatedStudent
          type="male"
          side={1}
          status={status}
          focusedField={focusedField}
        />
        <ContactShadows
          position={[0, -1.42, 0]}
          opacity={0.42}
          scale={7}
          blur={2.2}
          far={4}
        />
      </Suspense>
    </>
  );
}

export default function StudentCharacters({
  status = "idle",
  focusedField = "idle"
}) {
  return (
    <div className="student-companions">
      <ModelErrorBoundary>
        <Canvas
          camera={{
            position: [0, 0.25, 6.8],
            fov: 35
          }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
        >
          <Scene status={status} focusedField={focusedField} />
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
}
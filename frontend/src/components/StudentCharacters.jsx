import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, useAnimations, useFBX } from "@react-three/drei";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { Box3, MathUtils, Vector3 } from "three";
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

function InteractiveMaleStudent({
  hasError = false,
  errorTrigger = 0,
  focusedField,
  emailLength = 0,
  isSubmitting = false,
  onFaceTouch
}) {
  const group = useRef();
  const burstTimer = useRef(0);
  const nodTimer = useRef(0);
  const blushTimer = useRef(0);
  const prevLen = useRef(emailLength);

  const idleFile = useFBX("/models/male/male-Idle.fbx");

  const { character, blushUniforms } = useMemo(() => {
    const cloned = clone(idleFile);

    const box = new Box3().setFromObject(cloned);
    const size = new Vector3();
    box.getSize(size);
    const neckY = box.min.y + size.y * 0.74;
    const capBottomY = box.min.y + size.y * 0.87;

    const uniformsList = [];

    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          const mats = Array.isArray(child.material)
            ? child.material.map((m) => m.clone())
            : [child.material.clone()];

          child.material = Array.isArray(child.material) ? mats : mats[0];

          mats.forEach((mat) => {
            const uBlush = { value: 0.0 };
            uniformsList.push(uBlush);

            mat.onBeforeCompile = (shader) => {
              shader.uniforms.uBlush = uBlush;
              shader.uniforms.uNeckY = { value: neckY };
              shader.uniforms.uCapY = { value: capBottomY };

              shader.vertexShader = shader.vertexShader
                .replace(
                  "#include <common>",
                  `#include <common>
                   varying vec3 vCharPos;`
                )
                .replace(
                  "#include <begin_vertex>",
                  `#include <begin_vertex>
                   vCharPos = position;`
                );

              shader.fragmentShader = shader.fragmentShader
                .replace(
                  "#include <common>",
                  `#include <common>
                   uniform float uBlush;
                   uniform float uNeckY;
                   uniform float uCapY;
                   varying vec3 vCharPos;`
                )
                .replace(
                  "#include <dithering_fragment>",
                  `
                  float chinMask = smoothstep(uNeckY, uNeckY + 8.0, vCharPos.y);
                  float capMask = 1.0 - smoothstep(uCapY - 4.0, uCapY + 3.0, vCharPos.y);
                  float faceMask = chinMask * capMask;

                  float luminance = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
                  float skinWeight = smoothstep(0.18, 0.42, luminance);

                  float finalBlush = uBlush * faceMask * skinWeight;
                  vec3 redFace = vec3(0.95, 0.18, 0.18);
                  gl_FragColor.rgb = mix(gl_FragColor.rgb, redFace, finalBlush * 0.68);
                  #include <dithering_fragment>
                  `
                );
            };
            mat.customProgramCacheKey = () => "face-only-blush-v1";
            mat.needsUpdate = true;
          });
        }
      }
    });

    return { character: cloned, blushUniforms: uniformsList };
  }, [idleFile]);

  const clips = useMemo(() => {
    const idle = idleFile.animations[0]?.clone();
    if (idle) idle.name = "idle";
    return [idle].filter(Boolean);
  }, [idleFile]);

  const { actions } = useAnimations(clips, group);

  useEffect(() => {
    Object.values(actions).forEach((action) => action.stop());
    if (actions.idle) {
      actions.idle.reset().fadeIn(0.25).play();
    }
  }, [actions]);

  useEffect(() => {
    if (focusedField === "email" && emailLength !== prevLen.current) {
      nodTimer.current = 0.25;
    }
    prevLen.current = emailLength;
  }, [emailLength, focusedField]);

  useEffect(() => {
    if (errorTrigger > 0) {
      burstTimer.current = 1.0;
    }
  }, [errorTrigger]);

  const handleCharacterClick = (e) => {
    e.stopPropagation();
    const clickedFace = e.point && e.point.y > 0.32;
    if (clickedFace) {
      blushTimer.current = 2.5;
      if (onFaceTouch) onFaceTouch();
    }
  };

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();

    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    let targetRotY = pointerX * 0.45;
    let targetRotX = -pointerY * 0.14;

    if (hasError && !isSubmitting) {
      targetRotY = 0;
      targetRotX = 0.04;
    } else if (focusedField === "email") {
      const typeSweep = Math.min(0.2, (emailLength % 15) * 0.015);
      targetRotY = 0.38 + typeSweep;
      targetRotX = 0.04;
    } else if (focusedField === "password") {
      targetRotY = -1.15;
      targetRotX = -0.05;
    } else if (isSubmitting) {
      targetRotY = 0;
      targetRotX = -0.06;
    }

    if (blushTimer.current > 0) {
      targetRotX += 0.12;
    }

    if (burstTimer.current > 0) {
      burstTimer.current = Math.max(0, burstTimer.current - delta);
      group.current.rotation.y = targetRotY + Math.sin(t * 24) * 0.42;
    } else if (hasError && !isSubmitting) {
      group.current.rotation.y = targetRotY + Math.sin(t * 14) * 0.26;
    } else {
      group.current.rotation.y = MathUtils.damp(
        group.current.rotation.y,
        targetRotY,
        6,
        delta
      );
    }

    group.current.rotation.x = MathUtils.damp(
      group.current.rotation.x,
      targetRotX,
      6,
      delta
    );

    if (blushTimer.current > 0) {
      blushTimer.current = Math.max(0, blushTimer.current - delta);
    }
    const blushStrength = Math.min(1, blushTimer.current / 1.2);
    blushUniforms.forEach((u) => {
      u.value = blushStrength;
    });

    let targetY = -1.58;
    if (isSubmitting) {
      targetY = -1.58 + Math.abs(Math.sin(t * 12)) * 0.14;
    } else if (nodTimer.current > 0) {
      nodTimer.current = Math.max(0, nodTimer.current - delta);
      targetY = -1.58 + Math.sin((nodTimer.current / 0.25) * Math.PI) * 0.04;
    }

    group.current.position.y = MathUtils.damp(
      group.current.position.y,
      targetY,
      10,
      delta
    );

    const targetZ = focusedField === "email" || isSubmitting ? 0.32 : 0;
    group.current.position.z = MathUtils.damp(
      group.current.position.z,
      targetZ,
      5,
      delta
    );
  });

  return (
    <group
      ref={group}
      position={[0, -1.58, 0]}
      scale={0.0165}
      onClick={handleCharacterClick}
      onPointerOver={(e) => {
        if (e.point && e.point.y > 0.32) {
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <primitive object={character} />
    </group>
  );
}

function Scene({
  hasError,
  errorTrigger,
  focusedField,
  emailLength,
  isSubmitting,
  onFaceTouch
}) {
  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight position={[4, 7, 5]} intensity={2.5} color="#ffffff" />
      <directionalLight position={[-5, 4, 3]} intensity={1.2} color="#93c5fd" />
      <pointLight position={[0, 2, 4]} intensity={0.9} color="#e0f2fe" />

      <Suspense fallback={null}>
        <InteractiveMaleStudent
          hasError={hasError}
          errorTrigger={errorTrigger}
          focusedField={focusedField}
          emailLength={emailLength}
          isSubmitting={isSubmitting}
          onFaceTouch={onFaceTouch}
        />
        <ContactShadows
          position={[0, -1.58, 0]}
          opacity={0.45}
          scale={5.5}
          blur={2}
          far={4}
        />
      </Suspense>
    </>
  );
}

export default function StudentCharacters({
  hasError = false,
  errorTrigger = 0,
  focusedField = "idle",
  emailLength = 0,
  isSubmitting = false,
  onFaceTouch
}) {
  return (
    <div className="student-companions">
      <ModelErrorBoundary>
        <Canvas
          camera={{
            position: [0, 0.2, 5.4],
            fov: 35
          }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
        >
          <Scene
            hasError={hasError}
            errorTrigger={errorTrigger}
            focusedField={focusedField}
            emailLength={emailLength}
            isSubmitting={isSubmitting}
            onFaceTouch={onFaceTouch}
          />
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
}
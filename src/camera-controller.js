import * as THREE from 'three';

/**
 * Dedicated third-person orbit camera.
 *
 * Camera yaw/pitch are independent from character rotation. Movement reads the
 * same yaw through getMoveBasis(). Automatic yaw follow only runs while the
 * character is moving; manual pitch is never reset by the follow system.
 */
export class ThirdPersonCamera {
  constructor(scene, camera, surface, options = {}) {
    this.scene = scene;
    this.camera = camera;
    this.surface = surface;

    this.distance = options.distance ?? 8;
    this.minDistance = options.minDistance ?? 3.5;
    this.maxDistance = options.maxDistance ?? 13;
    this.yaw = options.yaw ?? Math.PI;
    this.pitch = options.pitch ?? 0.18;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;
    this.lookResponse = options.lookResponse ?? 9.5;
    this.defaultPitch = options.defaultPitch ?? 0.18;
    this.minPitch = options.minPitch ?? -0.28;
    this.maxPitch = options.maxPitch ?? 0.82;

    this.lookSensitivity = options.lookSensitivity ?? 0.0022;
    this.recenterDelay = options.recenterDelay ?? 0.85;
    this.recenterSpeed = options.recenterSpeed ?? 2.0;
    this.positionFollowSpeed = options.positionFollowSpeed ?? 14;
    this.targetFollowSpeed = options.targetFollowSpeed ?? 16;

    this.lastManualLookAt = -Infinity;
    this.target = new THREE.Vector3();
    this.desiredPosition = new THREE.Vector3();
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.bindInput();
    this.update(1, new THREE.Vector3(), this.yaw, false);
  }

  bindInput() {
    const surface = this.surface;
    if (surface) {
      surface.addEventListener('click', () => {
        if (document.pointerLockElement !== surface && !document.pointerLockElement) {
          surface.requestPointerLock?.();
        }
      });
    }

    window.addEventListener('mousemove', event => {
      if (!surface || document.pointerLockElement !== surface) return;
      // Positive mouse X rotates the view to the right.
      this.targetYaw += event.movementX * this.lookSensitivity;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch + event.movementY * this.lookSensitivity,
        this.minPitch,
        this.maxPitch
      );
      this.lastManualLookAt = performance.now();
    });

    window.addEventListener('wheel', event => {
      if (surface && document.pointerLockElement === surface) return;
      this.distance = THREE.MathUtils.clamp(
        this.distance + Math.sign(event.deltaY) * 0.75,
        this.minDistance,
        this.maxDistance
      );
    }, { passive: true });
  }

  /** Returns a ground-plane basis matching the visible camera orientation. */
  getMoveBasis() {
    this.forward.set(-Math.sin(this.yaw), 0, Math.cos(this.yaw)).normalize();
    this.right.set(-Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();
    return { forward: this.forward, right: this.right };
  }

  update(dt, characterPosition, characterHeading, moving) {
    const now = performance.now();
    const manualLookBufferElapsed = now - this.lastManualLookAt;
    const canAutoFollow = moving && manualLookBufferElapsed >= this.recenterDelay;

    // Only ease the horizontal camera angle while the player is moving.
    // When standing still, keep the exact angle the player selected.
    if (canAutoFollow) {
      const yawDelta = Math.atan2(
        Math.sin(-characterHeading - this.targetYaw),
        Math.cos(-characterHeading - this.targetYaw)
      );
      const recenterBlend = 1 - Math.exp(-this.recenterSpeed * dt);
      this.targetYaw += yawDelta * recenterBlend;
      // Gently restore the default vertical viewing angle while moving.
      // Manual vertical look remains fixed while idle and during the delay.
      this.targetPitch += (this.defaultPitch - this.targetPitch) * recenterBlend;
    }

    const yawDelta = Math.atan2(
      Math.sin(this.targetYaw - this.yaw),
      Math.cos(this.targetYaw - this.yaw)
    );
    this.yaw += yawDelta * (1 - Math.exp(-this.lookResponse * dt));
    this.pitch = THREE.MathUtils.damp(this.pitch, this.targetPitch, this.lookResponse, dt);

    this.target.set(characterPosition.x, characterPosition.y + 1.58, characterPosition.z);
    const targetBlend = 1 - Math.exp(-this.targetFollowSpeed * dt);
    if (!this._targetInitialized) {
      this.camera.position.set(
        characterPosition.x + Math.sin(this.yaw) * this.distance * Math.cos(this.pitch),
        this.target.y + Math.sin(this.pitch) * this.distance,
        characterPosition.z - Math.cos(this.yaw) * this.distance * Math.cos(this.pitch)
      );
      this.camera.lookAt(this.target);
      this._targetInitialized = true;
    }

    this.cameraTarget ??= this.target.clone();
    this.cameraTarget.lerp(this.target, targetBlend);

    const horizontalDistance = this.distance * Math.cos(this.pitch);
    this.desiredPosition.set(
      this.cameraTarget.x + Math.sin(this.yaw) * horizontalDistance,
      this.cameraTarget.y + Math.sin(this.pitch) * this.distance,
      this.cameraTarget.z - Math.cos(this.yaw) * horizontalDistance
    );

    const positionBlend = 1 - Math.exp(-this.positionFollowSpeed * dt);
    this.camera.position.lerp(this.desiredPosition, positionBlend);
    this.camera.lookAt(this.cameraTarget);
  }
}

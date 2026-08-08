// src/threeViewer/utils/locomotionMath.ts

/** Interpola ángulos de forma segura (evita giros de 360°) */
export const lerpAngle = (a: number, b: number, t: number): number => {
	const diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
	return a + diff * Math.min(t, 1);
};

/** Aplica aceleración o desaceleración suave */
export const applySmoothSpeed = (
	currentSpeed: number,
	targetSpeed: number,
	delta: number,
	acceleration: number,
	deceleration: number,
): number => {
	const diff = targetSpeed - currentSpeed;
	const rate = diff > 0 ? acceleration : deceleration;
	const change = rate * delta;

	if (Math.abs(diff) < change) {
		return targetSpeed;
	}
	return currentSpeed + Math.sign(diff) * change;
};

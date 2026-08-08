import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

export type QueueItem<TArgs extends unknown[] = unknown[]> = [
	(...args: TArgs) => void | Promise<void>,
	number,
	TArgs?,
];

/**
 * Espera un delay usando el reloj de Three.js.
 * Se puede cancelar si `shouldCancel()` retorna true.
 */
function waitForClockDelay(
	clock: THREE.Clock,
	delayMs: number,
	shouldCancel: () => boolean,
): Promise<void> {
	return new Promise((resolve) => {
		// Three.js Clock trabaja en segundos
		const startTime = clock.getElapsedTime();
		const delaySeconds = delayMs / 1000;

		function tick() {
			if (shouldCancel()) {
				resolve();
				return;
			}
			const elapsed = clock.getElapsedTime() - startTime;
			if (elapsed >= delaySeconds) {
				resolve();
			} else {
				requestAnimationFrame(tick);
			}
		}

		// Si el delay es 0 o negativo, resolver inmediatamente
		if (delayMs <= 0) {
			resolve();
		} else {
			requestAnimationFrame(tick);
		}
	});
}

export function useQueue(clock: THREE.Clock, cancelSignal: boolean = false) {
	const cancelRef = useRef(false);
	const prevSignalRef = useRef(cancelSignal);
	const runningRef = useRef(false);
	const [isRunning, setIsRunning] = useState(false);
	const [count, setCount] = useState<number>(0);

	// 1. Detectar transición de false → true en cancelSignal
	useEffect(() => {
		const wasFalse = !prevSignalRef.current;
		const isNowTrue = cancelSignal;

		if (wasFalse && isNowTrue) {
			cancelRef.current = true; // ¡Cortar la secuencia!
		}

		prevSignalRef.current = cancelSignal;
	}, [cancelSignal]);

	// 2. Método explícito para cancelar (útil para botones, etc.)
	const stop = useCallback(() => {
		cancelRef.current = true;
	}, []);

	// 3. Resetear la bandera cuando cancelSignal vuelve a false
	useEffect(() => {
		if (!cancelSignal) {
			cancelRef.current = false;
		}
	}, [cancelSignal]);

	// 4. Ejecutar el queue
	const executeQueue = useCallback(
		async (queue: QueueItem[]) => {
			if (runningRef.current) return;

			runningRef.current = true;
			cancelRef.current = false;
			setIsRunning(true);

			try {
				for (const [fn, delay, args = []] of queue) {
					// Verificar cancelación antes de ejecutar
					if (cancelRef.current) break;

					try {
						await Promise.resolve(fn(...args));
					} catch (error) {
						console.error("Error en tarea del queue:", error);
					}

					// Verificar cancelación antes del delay
					if (cancelRef.current) break;

					// Esperar usando el clock de Three.js
					await waitForClockDelay(clock, delay, () => cancelRef.current);
				}
			} finally {
				runningRef.current = false;
				setCount((prev) => prev + 1);
				setIsRunning(false);
			}
		},
		[clock],
	);

	return { executeQueue, stop, isRunning, count };
}

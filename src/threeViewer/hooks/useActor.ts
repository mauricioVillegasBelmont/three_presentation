// hooks/useActor.ts
import { useEffect, useState } from "react";

type DataValue =
	| string
	| number
	| boolean
	| null
	| undefined
	| DataValue[]
	| { [key: string]: DataValue };
interface DirectorEventData {
	type: string;
	data: Record<string, DataValue>;
}

export const useActor = (
	actorId: string,
	onDirectorEvent?: (type: string, data: DataValue) => void
) => {
	useEffect(() => {
		// Suscribirse a eventos del director
		const handleDirectorEvent = (event: Event) => {
			const customEvent = event as CustomEvent<DirectorEventData>;
			const { type, data } = customEvent.detail;

			// Cada actor decide cómo responder
			onDirectorEvent?.(type, data);
		};

		window.addEventListener("director:event" as any, handleDirectorEvent);

		return () => {
			window.removeEventListener("director:event" as any, handleDirectorEvent);
		};
	}, [actorId, onDirectorEvent]);

	// Los actores pueden tener su propio estado
	const [actorState, setActorState] = useState({
		isAnimating: false,
		currentAnimation: null as string | null,
	});

	return { actorState, setActorState };
};

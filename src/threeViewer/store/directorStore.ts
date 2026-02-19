// stores/directorStore.js
// Usando Zustand para el estado global (más liviano que Redux para 3D)

import { create } from "zustand";

interface DirectorEvent {
	time: number;
	scene?: string;
	type?: string;
	data?: any;
	triggered?: boolean;
}

interface DirectorStore {
	currentTime: number;
	isPlaying: boolean;
	currentScene: string;
	sceneDuration: number;
	timeline: DirectorEvent[];
	play: () => void;
	pause: () => void;
	stop: () => void;
	processEvents: (deltaTime: number) => void;
	loadScript: (newTimeline: DirectorEvent[]) => void;
	processNextEvents: () => void;
}

export const useDirectorStore = create<DirectorStore>((set, get) => ({
	// Estado actual
	currentTime: 0,
	isPlaying: false,
	currentScene: "idle",
	sceneDuration: 0,

	// Timeline de eventos
	timeline: [],

	// Acciones del director
	play: () => {
		set({ isPlaying: true, currentTime: 0 });
		get().processNextEvents();
	},

	pause: () => set({ isPlaying: false }),

	stop: () => set({ isPlaying: false, currentTime: 0 }),

	// Procesa eventos según el tiempo actual
	processEvents: (deltaTime: number) => {
		const state = get();
		if (!state.isPlaying) return;

		const newTime = state.currentTime + deltaTime;
		set({ currentTime: newTime });

		// Busca eventos que deberían dispararse ahora
		const eventsToTrigger = state.timeline.filter(
			(event: DirectorEvent) => event.time <= newTime && !event.triggered
		);

		eventsToTrigger.forEach((event: DirectorEvent) => {
			// Marcar como triggered para no repetir
			event.triggered = true;

			// Emitir evento global
			window.dispatchEvent(
				new CustomEvent("director:event", {
					detail: event,
				})
			);
		});
	},

	// Método para agregar nuevos guiones
	loadScript: (newTimeline: DirectorEvent[]) => set({ timeline: newTimeline }),

	processNextEvents: () => {
		// Placeholder for future implementation
	},
}));

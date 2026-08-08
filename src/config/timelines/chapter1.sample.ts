// timelines/chapter1.js
export const chapter1Timeline = [
	// Escena 1: Introducción
	{ time: 0, scene: "intro" },
	{ time: 0, type: "CAMERA_MOVE", data: { target: [0, 5, 2], duration: 0 } },
	{ time: 0, type: "LIGHT_SET", data: { intensity: 1, color: "#ffffff" } },

	// Entrada del héroe
	{
		time: 1,
		type: "CHARACTER_ENTER",
		data: { id: "hero", position: [-5, 0, 0] },
	},
	{ time: 1.5, type: "CAMERA_MOVE", data: { target: [0, 3, 8], duration: 2 } },

	// Secuencia de diálogo
	{ time: 3, type: "CHARACTER_TALK", data: { id: "hero", duration: 4 } },
	{ time: 3, type: "LIGHT_CHANGE", data: { intensity: 1.5, duration: 1 } },

	// Momento dramático
	{ time: 5, type: "CAMERA_ZOOM", data: { focalLength: 50, duration: 2 } },
	{
		time: 5.5,
		type: "CHARACTER_EMOTE",
		data: { id: "hero", emote: "surprised" },
	},

	// Transición
	{ time: 8, type: "SCENE_CHANGE", data: { next: "battle" } },
];

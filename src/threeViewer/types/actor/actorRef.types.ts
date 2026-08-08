// types/actor/actorRef.types.ts
import type { ActorCommand } from "./actorCommand.types";

/**
 * Ref mínima - solo expone lo necesario para control externo
 * El resto del control se hace vía actorStore.dispatch(actorId, command)
 */
export type ActorRef = {
	// Identificación
	readonly actorId: string;
	readonly modelId: string;

	// Consultas (solo lectura)
	getCurrentState: () => string | null;
	getCurrentAnimation: () => string | null;
	isPlaying: () => boolean;

	// Comando genérico - alternativa a métodos específicos
	dispatch: (command: ActorCommand) => void;
};

export { CanvasScene } from "src/threeViewer/components/scene/CanvasScene";
export { Model3dWrapper } from "src/threeViewer/components/characters/model3d";
export { Actor } from "src/threeViewer/components/actors/Actor.DEPRECATE.back";

export { AnimationControllerUI } from "src/threeViewer/controllers.back/AnimationControllerUI";
export { AnimationControllerScene } from "src/threeViewer/controllers.back/AnimationControllerScene";
export { useActorTimeline } from "src/threeViewer/hooks/useActorTimeline";
export { useActorExternalControl } from "src/threeViewer/hooks/useActorExternalControl";

export { useActorStore } from "src/threeViewer/store/actorStore";
export { useDirectorStore } from "src/threeViewer/store/directorStore";

export type {
	ActorRef,
	ActorControlMode,
	ActorEvent,
	ActorEventType,
	ActorEventData,
	ActorTimeline,
	ActorState,
	ActorPropertyAnimation,
} from "src/threeViewer/types/actor.types";

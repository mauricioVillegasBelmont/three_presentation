import type { ActorReducer } from "threeViewer/types";

export const actorReducer: ActorReducer = (state, action) => {
	switch (action.type) {
		case "SET_MODE":
			return { ...state, controlMode: action.payload };
		case "SET_TIMELINE_LOADED":
			return { ...state, isTimelineLoaded: action.payload };
		case "SET_EXTERNAL_CONTROL":
			return { ...state, isExternalControlEnabled: action.payload };
		default:
			return state;
	}
};

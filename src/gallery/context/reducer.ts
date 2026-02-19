import { initGalleryState } from "gallery/context/context";
import type { GalleryState, GalleryAction } from "gallery/types/types";

export const galleryReducer = (
	state: GalleryState = initGalleryState,
	action: GalleryAction
): GalleryState => {
	switch (action.type) {
		case "SET_CURRENT_SECTION":
			return {
				...state,
				currentSection: action.payload.index,
				swipeDirection: action.payload.direction || null,
			};

		case "SET_CURRENT_PAGE": {
			const newCurrentPage = [...state.currentPage];
			newCurrentPage[action.payload.sectionIndex] = action.payload.pageIndex;

			return {
				...state,
				currentPage: newCurrentPage,
				swipeDirection: action.payload.direction || null,
			};
		}

		case "START_ANIMATION":
			return {
				...state,
				isAnimating: true,
			};

		case "END_ANIMATION":
			return {
				...state,
				isAnimating: false,
				swipeDirection: null,
			};

		case "REGISTER_SECTION": {
			const newTotalPages = [...state.totalPagesPerSection];
			newTotalPages[action.payload.sectionIndex] = action.payload.pageCount;

			// Initialize currentPage for this section if not already present
			const newCurrentPageState = [...state.currentPage];
			if (newCurrentPageState[action.payload.sectionIndex] === undefined) {
				newCurrentPageState[action.payload.sectionIndex] = 0;
			}

			return {
				...state,
				totalSections: Math.max(
					state.totalSections,
					action.payload.sectionIndex + 1
				),
				totalPagesPerSection: newTotalPages,
				currentPage: newCurrentPageState,
			};
		}

		case "SET_SWIPE_DIRECTION":
			return {
				...state,
				swipeDirection: action.payload.direction,
			};

		default:
			return state;
	}
};

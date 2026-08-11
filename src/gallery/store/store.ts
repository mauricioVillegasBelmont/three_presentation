import { create } from "zustand";
import type { GalleryState, SwipeDirection } from "gallery/types/types";

interface GalleryStore extends GalleryState {
	// Actions
	goToSection: (index: number) => void;
	goToPage: (sectionIndex: number, pageIndex: number) => void;
	currentPageIndex: () => number;
	handleSwipe: (direction: SwipeDirection) => void;
	registerSection: (sectionIndex: number, pageCount: number) => void;
	startAnimation: (animationDuration: number) => void;
	endAnimation: () => void;
	setSwipeDirection: (direction: SwipeDirection) => void;
}

const initialState: GalleryState = {
	currentSection: 0,
	currentPage: [0],
	totalSections: 0,
	totalPagesPerSection: [],
	isAnimating: false,
	swipeDirection: null,
};

export const useGalleryStore = create<GalleryStore>((set, get) => ({
	...initialState,

	goToSection: (index: number) => {
		const { isAnimating, currentSection, totalSections } = get();
		if (isAnimating || index < 0 || index >= totalSections) return;

		const direction = index > currentSection ? "down" : "up";
		set({
			currentSection: index,
			swipeDirection: direction,
		});
		get().startAnimation(500);
	},

	goToPage: (sectionIndex: number, pageIndex: number) => {
		const { isAnimating, currentPage, totalSections, totalPagesPerSection } =
			get();
		if (
			isAnimating ||
			sectionIndex < 0 ||
			sectionIndex >= totalSections ||
			pageIndex < 0 ||
			pageIndex >= (totalPagesPerSection[sectionIndex] || 0)
		)
			return;

		const direction =
			pageIndex > (currentPage[sectionIndex] || 0) ? "right" : "left";
		const newCurrentPage = [...currentPage];
		newCurrentPage[sectionIndex] = pageIndex;

		set({
			currentPage: newCurrentPage,
			swipeDirection: direction,
		});
		get().startAnimation(500);
	},

	currentPageIndex: () => {
		const { currentPage, currentSection } = get();
		return currentPage[currentSection];
	},

	handleSwipe: (direction: SwipeDirection) => {
		const {
			isAnimating,
			currentSection,
			currentPage,
			totalSections,
			totalPagesPerSection,
		} = get();
		if (isAnimating || !direction) return;

		set({ swipeDirection: direction });

		switch (direction) {
			case "down":
				if (currentSection < totalSections - 1) {
					get().goToSection(currentSection + 1);
				}
				break;
			case "up":
				if (currentSection > 0) {
					get().goToSection(currentSection - 1);
				}
				break;
			case "right": {
				const maxPageIndex = (totalPagesPerSection[currentSection] || 1) - 1;
				if ((currentPage[currentSection] || 0) < maxPageIndex) {
					get().goToPage(
						currentSection,
						(currentPage[currentSection] || 0) + 1,
					);
				}
				break;
			}
			case "left":
				if ((currentPage[currentSection] || 0) > 0) {
					get().goToPage(
						currentSection,
						(currentPage[currentSection] || 0) - 1,
					);
				}
				break;
		}
	},

	registerSection: (sectionIndex: number, pageCount: number) => {
		const { totalPagesPerSection, currentPage, totalSections } = get();

		// Don't re-register if already registered with same page count
		if (totalPagesPerSection[sectionIndex] === pageCount) return;

		const newTotalPages = [...totalPagesPerSection];
		newTotalPages[sectionIndex] = pageCount;

		const newCurrentPage = [...currentPage];
		if (newCurrentPage[sectionIndex] === undefined) {
			newCurrentPage[sectionIndex] = 0;
		}

		set({
			totalSections: Math.max(totalSections, sectionIndex + 1),
			totalPagesPerSection: newTotalPages,
			currentPage: newCurrentPage,
		});
	},

	startAnimation: (animationDuration: number) => {
		set({ isAnimating: true });
		setTimeout(() => {
			get().endAnimation();
		}, animationDuration);
	},

	endAnimation: () => {
		set({
			isAnimating: false,
			swipeDirection: null,
		});
	},

	setSwipeDirection: (direction: SwipeDirection) => {
		set({ swipeDirection: direction });
	},
}));

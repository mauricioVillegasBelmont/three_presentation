import { createContext, useContext } from "react";
import type { GalleryContextProps } from "gallery/types/types";

export const initGalleryState = {
	currentSection: 0,
	currentPage: [0],
	totalSections: 0,
	totalPagesPerSection: [],
	isAnimating: false,
	swipeDirection: null,
};

const GalleryContext = createContext<GalleryContextProps | undefined>(
	undefined
);

export const useGallery = () => {
	const context = useContext(GalleryContext);
	if (!context) {
		throw new Error("useGallery must be used within a GalleryProvider");
	}
	return context;
};

export default GalleryContext;

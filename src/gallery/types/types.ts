export interface GalleryState {
  currentSection: number;
  currentPage: number[];
  totalSections: number;
  totalPagesPerSection: number[];
  isAnimating: boolean;
  swipeDirection: 'up' | 'down' | 'left' | 'right' | null;
}

export interface GalleryAction {
  type: string;
  payload?: any;
}

export interface GalleryContextProps {
  state: GalleryState;
  goToSection: (index: number) => void;
  goToPage: (sectionIndex: number, pageIndex: number) => void;
  handleSwipe: (direction: 'up' | 'down' | 'left' | 'right') => void;
  registerSection: (sectionIndex: number, pageCount: number) => void;
}

export interface SectionProps {
  index: number;
  children: React.ReactNode;
  title?: string;
}

export interface PageProps {
  children: React.ReactNode;
  pageSpan?: number;
}

export type SwipeDirection = 'up' | 'down' | 'left' | 'right' | null;
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";

interface CanvasSceneProps {
	children: React.ReactNode;
	fallback?: React.ReactNode | null;
}

export const CanvasScene: React.FC<CanvasSceneProps> = (props) => {
	const { children, fallback = null } = props;
	return (
		<Canvas shadows>
			<Suspense fallback={fallback}>{children}</Suspense>
		</Canvas>
	);
};

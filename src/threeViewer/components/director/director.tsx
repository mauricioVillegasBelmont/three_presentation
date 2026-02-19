// components/Director.js
import { useEffect } from "react";
import { useDirectorStore } from "threeViewer/store/directorStore";
// import { useDirectorStore } from "../stores/directorStore";
// import { chapter1Timeline } from "../timelines/chapter1";

interface DirectorProps {
	children: React.ReactNode;
	timeLine: any;
	debugMode?: boolean;
}

export const Director: React.FC<DirectorProps> = (props) => {
	const { children, timeLine, debugMode = false } = props;
	const { loadScript } = useDirectorStore();

	// Cargar el guión al montar
	useEffect(() => {
		loadScript(timeLine);
	}, [loadScript, timeLine]);

	// Controles para debug (opcional)
	if (debugMode) {
		return (
			<group>
				{children}
				{/* Overlay de controles */}
				{/* <mesh position={[0, 0, 0]}>
					<ControlsUI onPlay={play} onPause={pause} />
				</mesh> */}
			</group>
		);
	}

	return <group>{children}</group>;
};

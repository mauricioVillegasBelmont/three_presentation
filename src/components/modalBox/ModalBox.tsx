import React, { useState, useRef, useEffect, useCallback } from "react";

import "./styles.css";

export interface ModalBoxProps {
	children: React.ReactNode | string;
	title: React.ReactNode | string;
	cta: React.ReactNode | string;
	showBackdrop?: boolean;
	className?: string;
	titleClassName?: string;
	contentClassName?: string;
	dialogClassName?: string;
	buttonClassName?: string;
}

export const ModalBox = ({
	children, // content
	title,
	showBackdrop = true,
	cta, // trigger button content
	className = "",
	titleClassName = "",
	contentClassName = "",
	dialogClassName = "",
	buttonClassName = "",
}: ModalBoxProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const dialogRef = useRef<HTMLDialogElement | null>(null);
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	// Abrir modal
	const openModal = useCallback(() => {
		setIsOpen(true);
	}, []);

	// Cerrar modal
	const closeModal = useCallback(() => {
		setIsOpen(false);
		// Devolver el foco al trigger después de cerrar
		setTimeout(() => {
			triggerRef.current?.focus();
		}, 0);
	}, []);

	// Manejar click fuera del diálogo
	const handleOutsideClick = useCallback(
		(e: MouseEvent) => {
			const target = e.target;
			if (!(target instanceof HTMLElement)) return;
			const rect = target.getBoundingClientRect();
			if (
				rect.left > e.clientX ||
				rect.right < e.clientX ||
				rect.top > e.clientY ||
				rect.bottom < e.clientY
			) {
				closeModal();
			}
		},
		[closeModal],
	);

	// Manejar tecla Escape
	const handleKeyDown = useCallback(
		(e: KeyboardEvent) => {
			const keys = [
				"Escape",
				"ArrowDown",
				"ArrowUp",
				"ArrowLeft",
				"ArrowRight",
				"PageDown",
				"PageUp",
				"End",
				"Home",
				"Delete",
				" ",
			];
			if (keys.includes(e.key)) {
				closeModal();
			}
		},
		[closeModal],
	);
	// Manejar tecla Escape
	const handleWheel = useCallback(() => {
		closeModal();
	}, [closeModal]);

	// Agregar event listeners cuando el modal está abierto
	useEffect(() => {
		if (isOpen) {
			document.addEventListener("mousedown", handleOutsideClick);
			document.addEventListener("keydown", handleKeyDown);
			document.addEventListener("wheel", handleWheel);

			// Enfocar el diálogo al abrir
			dialogRef.current?.focus();

			// Prevenir wheel del body
			document.body.style.overflow = "hidden";
		} else {
			document.removeEventListener("mousedown", handleOutsideClick);
			document.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("wheel", handleWheel);

			// Restaurar scroll del body
			document.body.style.overflow = "";
		}

		return () => {
			document.removeEventListener("mousedown", handleOutsideClick);
			document.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("wheel", handleWheel);
			document.body.style.overflow = "";
		};
	}, [isOpen, handleOutsideClick, handleKeyDown]);

	useEffect(() => {
		if (!dialogRef.current) return;
		if (isOpen) {
			if (showBackdrop) {
				dialogRef.current.showModal();
			} else {
				dialogRef.current.show();
			}
		} else {
			dialogRef.current.close();
		}
	}, [isOpen, showBackdrop]);

	// Ocultar botón trigger cuando el modal está abierto
	const showTrigger = !isOpen;

	return (
		<>
			{showTrigger && (
				<button
					ref={triggerRef}
					onClick={openModal}
					className={`modalBox__cta  ${buttonClassName}`}
					aria-haspopup="dialog"
					aria-expanded={isOpen}
				>
					{cta}
				</button>
			)}

			{/* Diálogo con/sin backdrop */}
			<div
				className={`
          modalBox__wrapper
          ${showBackdrop ? "bg-black/50" : "pointer-events-none"}
          ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}
          ${className}
        `}
				role="presentation"
			>
				<dialog
					ref={dialogRef}
					// open={isOpen}
					className={`
						modalBox__dialog

            ${showBackdrop ? "" : "pointer-events-auto"}
            ${isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"}
            ${dialogClassName}
          `}
					aria-labelledby="modal-title"
					aria-modal="true"
					tabIndex={-1}
				>
					{/* Header con título y botón cerrar */}
					<div className="flex items-center justify-between mb-4">
						<h2
							id="modal-title"
							className={`text-xl font-semibold text-gray-900 ${titleClassName}`}
						>
							{title}
						</h2>
						<button
							onClick={closeModal}
							className="modalBox__dialog--close"
							aria-label="Cerrar diálogo"
						>
							<svg
								className="w-5 h-5 text-gray-500"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
						</button>
					</div>

					{/* Contenido del diálogo */}
					<div className={`${contentClassName}`}>{children}</div>
				</dialog>
			</div>
		</>
	);
};

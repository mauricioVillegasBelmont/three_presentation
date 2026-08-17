import React from "react";
import { isMobile } from "is-mobile";

import { Gallery, Section, Page } from "gallery/index";
import "gallery/styles.css";

import { Logo } from "components/logo/Logo";
import { ModalBox } from "components/modalBox/ModalBox";

const GalleryDemo: React.FC = () => {
	const mobile = isMobile();
	return (
		<Gallery>
			<Section index={0} title="INTRODUCCIÓN">
				<Page>
					<div className="h-full w-full px-4 py-4 relative ">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">INTRODUCCIÓN BÁSICA</h2>
									<ModalBox
										title={"INTRODUCCIÓN BÁSICA"}
										cta={"Ver introducción"}
									>
										<p>
											El organismo denominado Xenomorfo constituye una forma de
											vida extraterrestre altamente especializada, identificada
											por su estructura biomecánica, capacidad depredadora y
											extraordinaria adaptabilidad. Los primeros registros
											humanos verificables proceden de las investigaciones
											realizadas sobre LV-426 y el incidente asociado a la nave
											USCSS Nostromo. Su origen evolutivo permanece sin
											determinar. Para propósitos operacionales, Weyland-Yutani
											clasifica al espécimen como organismo hostil, altamente
											adaptable y de interés biológico excepcional.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[0_0_auto_auto] max-w-[25vw]">
									<h2 className="title">INTRODUCCIÓN BÁSICA</h2>
									<p className="content">
										El organismo denominado Xenomorfo constituye una forma de
										vida extraterrestre altamente especializada, identificada
										por su estructura biomecánica, capacidad depredadora y
										extraordinaria adaptabilidad. Los primeros registros humanos
										verificables proceden de las investigaciones realizadas
										sobre LV-426 y el incidente asociado a la nave USCSS
										Nostromo. Su origen evolutivo permanece sin determinar. Para
										propósitos operacionales, Weyland-Yutani clasifica al
										espécimen como organismo hostil, altamente adaptable y de
										interés biológico excepcional.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<>
								<div className="grid grid-cols-2">
									<Logo />
									<div className="flex flex-col items-end gap-4">
										<h2 className="title">CARACTERÍSTICAS</h2>
										<ModalBox
											title={"CARACTERÍSTICAS PSICOSOCIALES"}
											cta={"Ver comportamiento"}
										>
											<p>
												El comportamiento xenomorfo presenta una marcada
												organización social y una dependencia funcional de
												estructuras de colmena. La reproducción se efectúa
												mediante organismos especializados que utilizan
												huéspedes vivos, mientras los individuos adultos
												participan en defensa, exploración, adquisición de
												alimento y expansión territorial. La comunicación parece
												depender principalmente de señales químicas, acústicas y
												conductuales. La anidación se concentra en espacios
												protegidos y húmedos, donde las presas capturadas pueden
												permanecer inmovilizadas durante periodos prolongados.
											</p>
										</ModalBox>
										<ModalBox
											title={"CARACTERÍSTICAS FÍSICAS"}
											cta={"Ver características"}
										>
											<p>
												Un ejemplar Drone adulto puede alcanzar aproximadamente
												2,0-2,5 metros de altura, aunque las dimensiones varían
												según casta, huésped y desarrollo. Su estructura combina
												exoesqueleto resistente, musculatura excepcional y una
												notable flexibilidad articular. El peso exacto es
												difícil de establecer debido a diferencias morfológicas
												entre especímenes. Presenta visión y percepción
												ambiental altamente adaptadas a espacios oscuros, además
												de una resistencia física considerable y una anatomía
												diseñada para desplazamiento, escalada y captura.
											</p>
										</ModalBox>
									</div>
								</div>
							</>
						) : (
							<>
								<div className="safeContent">
									<Logo />
									<div className="infoContainer inset-[auto_0_0_auto] max-w-[30vw]">
										<h2 className="title">CARACTERÍSTICAS</h2>
										<p className="content">
											El comportamiento xenomorfo presenta una marcada
											organización social y una dependencia funcional de
											estructuras de colmena. La reproducción se efectúa
											mediante organismos especializados que utilizan huéspedes
											vivos, mientras los individuos adultos participan en
											defensa, exploración, adquisición de alimento y expansión
											territorial. La comunicación parece depender
											principalmente de señales químicas, acústicas y
											conductuales. La anidación se concentra en espacios
											protegidos y húmedos, donde las presas capturadas pueden
											permanecer inmovilizadas durante periodos prolongados.
										</p>

										<p className="content">
											Un ejemplar Drone adulto puede alcanzar aproximadamente
											2,0-2,5 metros de altura, aunque las dimensiones varían
											según casta, huésped y desarrollo. Su estructura combina
											exoesqueleto resistente, musculatura excepcional y una
											notable flexibilidad articular. El peso exacto es difícil
											de establecer debido a diferencias morfológicas entre
											especímenes. Presenta visión y percepción ambiental
											altamente adaptadas a espacios oscuros, además de una
											resistencia física considerable y una anatomía diseñada
											para desplazamiento, escalada y captura.
										</p>
									</div>
								</div>
							</>
						)}
					</div>
				</Page>
			</Section>

			<Section index={1} title="DESPLAZAMIENTO">
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">DESPLAZAMIENTO / CAMINAR</h2>
									<ModalBox
										title={"DESPLAZAMIENTO"}
										cta={"Leer más acerca de caminar"}
									>
										<p>
											Durante el desplazamiento convencional, el xenomorfo
											demuestra una eficiencia biomecánica superior a la humana.
											Puede recorrer instalaciones manteniendo un perfil
											acústico reducido, utilizando superficies verticales y
											zonas elevadas para ampliar sus rutas de aproximación. Su
											comportamiento de búsqueda combina exploración territorial
											con períodos prolongados de inmovilidad. Esta capacidad
											convierte corredores, conductos y estructuras industriales
											en entornos favorables. Una ausencia momentánea del
											objetivo no debe interpretarse como retirada: puede
											indicar únicamente una fase de acecho.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[auto_auto_0_0] max-w-[25vw]">
									<h2 className="title">DESPLAZAMIENTO / CAMINAR</h2>
									<p className="content">
										Durante el desplazamiento convencional, el xenomorfo
										demuestra una eficiencia biomecánica superior a la humana.
										Puede recorrer instalaciones manteniendo un perfil acústico
										reducido, utilizando superficies verticales y zonas elevadas
										para ampliar sus rutas de aproximación. Su comportamiento de
										búsqueda combina exploración territorial con períodos
										prolongados de inmovilidad. Esta capacidad convierte
										corredores, conductos y estructuras industriales en entornos
										favorables. Una ausencia momentánea del objetivo no debe
										interpretarse como retirada: puede indicar únicamente una
										fase de acecho.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">DESPLAZAMIENTO / CORRER</h2>
									<ModalBox
										title={"DESPLAZAMIENTO"}
										cta={"Leer más acerca de correr"}
									>
										<p>
											Cuando identifica una amenaza o presa, el xenomorfo puede
											pasar de inmovilidad a desplazamiento explosivo en una
											fracción de segundo. Su aceleración y coordinación
											permiten superar ampliamente la capacidad de reacción de
											un humano sin entrenamiento especializado. Puede mantener
											velocidades elevadas durante persecuciones cortas y
											utilizar simultáneamente brazos, piernas y cola para
											estabilizarse. La fuerza de propulsión procede de una
											musculatura altamente desarrollada, permitiéndole cubrir
											grandes distancias dentro de instalaciones antes de que un
											objetivo pueda establecer una posición segura.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[0_0_auto_auto] max-w-[25vw]">
									<h2 className="title">DESPLAZAMIENTO / CORRER</h2>
									<p className="content">
										Cuando identifica una amenaza o presa, el xenomorfo puede
										pasar de inmovilidad a desplazamiento explosivo en una
										fracción de segundo. Su aceleración y coordinación permiten
										superar ampliamente la capacidad de reacción de un humano
										sin entrenamiento especializado. Puede mantener velocidades
										elevadas durante persecuciones cortas y utilizar
										simultáneamente brazos, piernas y cola para estabilizarse.
										La fuerza de propulsión procede de una musculatura altamente
										desarrollada, permitiéndole cubrir grandes distancias dentro
										de instalaciones antes de que un objetivo pueda establecer
										una posición segura.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
			</Section>

			<Section index={2} title="ATAQUES">
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">ATAQUE CON GARRAS</h2>
									<ModalBox
										title={"ATAQUE CON GARRAS"}
										cta={"Leer más acerca de sus garras"}
									>
										<p>
											Las extremidades anteriores constituyen herramientas de
											captura y ataque de elevada eficacia. Las garras pueden
											penetrar tejidos blandos, romper protecciones ligeras y
											producir lesiones profundas mediante movimientos rápidos y
											coordinados. Un impacto directo sobre un humano puede
											provocar fracturas, desgarros severos o incapacidad
											inmediata. La amenaza aumenta cuando el espécimen utiliza
											ambas extremidades simultáneamente para inmovilizar a la
											víctima. Se recomienda evitar el combate cuerpo a cuerpo
											bajo cualquier circunstancia operacional.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[auto_auto_0_0] max-w-[25vw]">
									<h2 className="title">ATAQUE CON GARRAS</h2>
									<p className="content">
										Las extremidades anteriores constituyen herramientas de
										captura y ataque de elevada eficacia. Las garras pueden
										penetrar tejidos blandos, romper protecciones ligeras y
										producir lesiones profundas mediante movimientos rápidos y
										coordinados. Un impacto directo sobre un humano puede
										provocar fracturas, desgarros severos o incapacidad
										inmediata. La amenaza aumenta cuando el espécimen utiliza
										ambas extremidades simultáneamente para inmovilizar a la
										víctima. Se recomienda evitar el combate cuerpo a cuerpo
										bajo cualquier circunstancia operacional.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">ATAQUE CON COLA</h2>
									<ModalBox
										title={"ATAQUE CON COLA"}
										cta={"Leer más acerca de su cola"}
									>
										<p>
											La cola funciona como mecanismo de equilibrio, movilidad y
											armamento. Su extremo presenta una estructura rígida y
											puntiaguda capaz de utilizarse como instrumento de
											penetración. Durante un ataque, puede emplearse desde
											ángulos inesperados, especialmente cuando la presa
											concentra su atención sobre las extremidades anteriores.
											El movimiento es rápido y difícil de anticipar a corta
											distancia. Su utilización resulta particularmente eficaz
											en espacios confinados, donde el espécimen puede atacar
											lateralmente o desde posiciones elevadas.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[auto_0_0_auto] max-w-[45vw]">
									<h2 className="title">ATAQUE CON COLA</h2>
									<p className="content">
										La cola funciona como mecanismo de equilibrio, movilidad y
										armamento. Su extremo presenta una estructura rígida y
										puntiaguda capaz de utilizarse como instrumento de
										penetración. Durante un ataque, puede emplearse desde
										ángulos inesperados, especialmente cuando la presa concentra
										su atención sobre las extremidades anteriores. El movimiento
										es rápido y difícil de anticipar a corta distancia. Su
										utilización resulta particularmente eficaz en espacios
										confinados, donde el espécimen puede atacar lateralmente o
										desde posiciones elevadas.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">ATAQUE CON BOCA SECUNDARIA</h2>
									<ModalBox
										title={"ATAQUE CON BOCA SECUNDARIA"}
										cta={"Leer más acerca de su boca secundaria"}
									>
										<p>
											La mandíbula interna constituye una de las características
											más peligrosas del organismo. Oculta dentro de la cavidad
											bucal principal, puede proyectarse hacia adelante con
											velocidad suficiente para sorprender incluso a objetivos
											que hayan identificado al espécimen. Su estructura está
											especializada para penetración y desgarro a corta
											distancia. El mecanismo parece utilizarse principalmente
											durante la captura o ejecución de presas. La proximidad al
											cráneo del objetivo incrementa considerablemente la
											eficacia del ataque.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[0_0_auto_auto] max-w-[25vw]">
									<h2 className="title">ATAQUE CON BOCA SECUNDARIA</h2>
									<p className="content">
										La mandíbula interna constituye una de las características
										más peligrosas del organismo. Oculta dentro de la cavidad
										bucal principal, puede proyectarse hacia adelante con
										velocidad suficiente para sorprender incluso a objetivos que
										hayan identificado al espécimen. Su estructura está
										especializada para penetración y desgarro a corta distancia.
										El mecanismo parece utilizarse principalmente durante la
										captura o ejecución de presas. La proximidad al cráneo del
										objetivo incrementa considerablemente la eficacia del
										ataque.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
			</Section>

			<Section index={3} title="ELIMINAR UN XENOMORFO">
				<Page>
					<div className="h-full w-full px-4 py-4 relative">
						{mobile ? (
							<div className="grid grid-cols-2">
								<Logo />
								<div className="flex flex-col items-end gap-4">
									<h2 className="title">
										DIFICULTADES PARA ELIMINAR UN XENOMORFO
									</h2>
									<ModalBox
										title={"DIFICULTADES PARA ELIMINAR UN XENOMORFO"}
										cta={"Leer más acerca de su muerte"}
									>
										<p>
											La neutralización de un xenomorfo representa un riesgo
											excepcional debido a su resistencia física y a la
											naturaleza corrosiva de su sangre. Las lesiones
											penetrantes pueden provocar pérdida significativa de
											fluidos, capaces de dañar materiales, estructuras y
											personal cercano. Un espécimen aparentemente incapacitado
											no debe considerarse seguro hasta confirmar ausencia
											absoluta de actividad. Los reflejos neuromusculares y la
											resistencia del organismo pueden permitir movimientos
											posteriores a lesiones aparentemente incapacitantes.
											Procedimiento recomendado: distancia, contención y mínima
											exposición.
										</p>
									</ModalBox>
								</div>
							</div>
						) : (
							<div className="safeContent">
								<Logo />
								<div className="infoContainer inset-[auto_0_0_auto] max-w-[25vw]">
									<h2 className="title">
										DIFICULTADES PARA ELIMINAR UN XENOMORFO
									</h2>
									<p className="content">
										La neutralización de un xenomorfo representa un riesgo
										excepcional debido a su resistencia física y a la naturaleza
										corrosiva de su sangre. Las lesiones penetrantes pueden
										provocar pérdida significativa de fluidos, capaces de dañar
										materiales, estructuras y personal cercano. Un espécimen
										aparentemente incapacitado no debe considerarse seguro hasta
										confirmar ausencia absoluta de actividad. Los reflejos
										neuromusculares y la resistencia del organismo pueden
										permitir movimientos posteriores a lesiones aparentemente
										incapacitantes. Procedimiento recomendado: distancia,
										contención y mínima exposición.
									</p>
								</div>
							</div>
						)}
					</div>
				</Page>
			</Section>
		</Gallery>
	);
};

export default GalleryDemo;

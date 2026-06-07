import type { RiskRow, PPEItem } from "@/context/RiskAnalysContext";

function uid(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export const DEFAULT_RISKS: RiskRow[] = [
  {
    id: uid(),
    arbetsmoment: "Arbete från ställning",
    risk: "Fall från höjd",
    konsekvens: "Personskada",
    skyddsatgard:
      "Godkänd och korrekt monterad ställning används. Ställningen kontrolleras före användning. Hjul låses vid arbete.",
  },
  {
    id: uid(),
    arbetsmoment: "Förflyttning av material på höjd",
    risk: "Fallande föremål",
    konsekvens: "Personskada på personal eller tredje man",
    skyddsatgard:
      "Arbetsområdet spärras av vid behov. Material säkras under arbetet.",
  },
  {
    id: uid(),
    arbetsmoment: "Montering av ventilationskanaler",
    risk: "Kläm- och skärskador",
    konsekvens: "Skador på händer och fingrar",
    skyddsatgard:
      "Skyddshandskar används vid hantering av kanaler och detaljer.",
  },
  {
    id: uid(),
    arbetsmoment: "Kapning med batteridriven plåtsax",
    risk: "Skärskador och vassa kanter",
    konsekvens: "Handskador",
    skyddsatgard:
      "Skyddshandskar används. Verktyg används enligt tillverkarens anvisningar.",
  },
  {
    id: uid(),
    arbetsmoment: "Borrning i tak",
    risk: "Damm och partiklar i ögon",
    konsekvens: "Ögonskador",
    skyddsatgard:
      "Skyddsglasögon används vid all borrning och infästning.",
  },
  {
    id: uid(),
    arbetsmoment: "Manuell hantering av ventilationsmaterial",
    risk: "Belastningsskador",
    konsekvens: "Muskel- och ryggbesvär",
    skyddsatgard:
      "Lyft utförs med rätt teknik. Tunga komponenter hanteras av två personer vid behov.",
  },
  {
    id: uid(),
    arbetsmoment: "Elverktyg",
    risk: "Personskada från felaktig användning",
    konsekvens: "Skär- eller klämskador",
    skyddsatgard:
      "Endast utbildad personal använder verktygen. Verktyg kontrolleras före användning.",
  },
  {
    id: uid(),
    arbetsmoment: "Arbete i verksamhetslokal",
    risk: "Kollision med andra yrkesgrupper eller kunder",
    konsekvens: "Personskada",
    skyddsatgard:
      "Arbetsområdet hålls ordnat och kommunikation sker med övriga entreprenörer och beställaren.",
  },
];

export const DEFAULT_PPE: PPEItem[] = [
  { id: uid(), ppe_label: "Arbetskläder" },
  { id: uid(), ppe_label: "Skyddshandskar" },
  { id: uid(), ppe_label: "Skyddsglasögon vid borrning" },
  { id: uid(), ppe_label: "Skyddsskor med tåhätta" },
  { id: uid(), ppe_label: "Hörselskydd vid behov" },
];

export const DEFAULT_ARBETSBESKRIVNING =
  "Montering av ventilationskanaler och tillhörande komponenter i takhöjd circa 3,5 meter över golv. " +
  "Arbete utförs från mobil arbetsställning. Kapning av ventilationsrör sker med batteridriven plåtsax. " +
  "Infästningar monteras i tak genom borrning.";

export const DEFAULT_ANSVAR =
  "Samtliga medarbetare från TOHUS AB ansvarar för att följa denna riskanalys, använda föreskriven " +
  "skyddsutrustning samt omedelbart rapportera eventuella risker eller tillbud till arbetsledaren.";

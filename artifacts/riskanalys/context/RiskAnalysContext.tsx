import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  DEFAULT_ANSVAR,
  DEFAULT_ARBETSBESKRIVNING,
  DEFAULT_PPE,
  DEFAULT_RISKS,
} from "@/constants/defaults";

export interface RiskRow {
  id: string;
  arbetsmoment: string;
  risk: string;
  konsekvens: string;
  skyddsatgard: string;
}

export interface PPEItem {
  id: string;
  ppe_label: string;
}

export interface CompanyData {
  company_name: string;
  company_tagline: string;
  website: string;
  phone: string;
  email: string;
  logoBase64: string | null;
  logoMime: string | null;
}

export interface ProjectData {
  projekt: string;
  entreprenor: string;
  arbetsmoment_info: string;
  datum: string;
  ansvarig: string;
}

export interface RiskAnalysData {
  company: CompanyData;
  project: ProjectData;
  arbetsbeskrivning: string;
  risks: RiskRow[];
  ppe_items: PPEItem[];
  ansvar_text: string;
  sign_ansvarig: string;
  sign_datum: string;
  signatureBase64: string | null;
  signatureMime: string | null;
}

export interface SavedAnalysis {
  id: string;
  name: string;
  savedAt: string;
  data: RiskAnalysData;
}

const STORAGE_KEY = "riskanalys_data_v1";
const SAVES_KEY = "riskanalys_saves_v1";

const defaultData: RiskAnalysData = {
  company: {
    company_name: "TOHUS AB",
    company_tagline: "VVS bolag",
    website: "www.tohus.se",
    phone: "073-253 15 10",
    email: "robert@tohus.se",
    logoBase64: null,
    logoMime: null,
  },
  project: {
    projekt: "",
    entreprenor: "TOHUS AB",
    arbetsmoment_info: "Installation av ventilationssystem",
    datum: "",
    ansvarig: "",
  },
  arbetsbeskrivning: DEFAULT_ARBETSBESKRIVNING,
  risks: DEFAULT_RISKS,
  ppe_items: DEFAULT_PPE,
  ansvar_text: DEFAULT_ANSVAR,
  sign_ansvarig: "",
  sign_datum: "",
  signatureBase64: null,
  signatureMime: null,
};

interface RiskAnalysContextType {
  data: RiskAnalysData;
  updateCompany: (company: Partial<CompanyData>) => void;
  updateProject: (project: Partial<ProjectData>) => void;
  setArbetsbeskrivning: (text: string) => void;
  setAnsvarText: (text: string) => void;
  setSignAnsvarig: (text: string) => void;
  setSignDatum: (text: string) => void;
  setSignatureImage: (base64: string | null, mime: string | null) => void;
  addRisk: (risk: Omit<RiskRow, "id">) => void;
  updateRisk: (id: string, risk: Partial<RiskRow>) => void;
  deleteRisk: (id: string) => void;
  addPPE: (label: string) => void;
  updatePPE: (id: string, label: string) => void;
  deletePPE: (id: string) => void;
  resetToDefaults: () => void;
  newAnalysis: () => void;
  saves: SavedAnalysis[];
  saveAnalysis: (name: string) => void;
  loadAnalysis: (id: string) => void;
  deleteSave: (id: string) => void;
  isLoaded: boolean;
}

const RiskAnalysContext = createContext<RiskAnalysContextType | null>(null);

function genId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function RiskAnalysProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, setData] = useState<RiskAnalysData>(defaultData);
  const [saves, setSaves] = useState<SavedAnalysis[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(SAVES_KEY),
    ])
      .then(([stored, storedSaves]) => {
        if (stored) setData(JSON.parse(stored) as RiskAnalysData);
        if (storedSaves) setSaves(JSON.parse(storedSaves) as SavedAnalysis[]);
      })
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, []);

  const persist = useCallback((next: RiskAnalysData) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const persistSaves = useCallback((next: SavedAnalysis[]) => {
    AsyncStorage.setItem(SAVES_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const update = useCallback(
    (updater: (prev: RiskAnalysData) => RiskAnalysData) => {
      setData((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const updateCompany = useCallback(
    (company: Partial<CompanyData>) => {
      update((d) => ({ ...d, company: { ...d.company, ...company } }));
    },
    [update],
  );

  const updateProject = useCallback(
    (project: Partial<ProjectData>) => {
      update((d) => ({ ...d, project: { ...d.project, ...project } }));
    },
    [update],
  );

  const setArbetsbeskrivning = useCallback(
    (text: string) => update((d) => ({ ...d, arbetsbeskrivning: text })),
    [update],
  );

  const setAnsvarText = useCallback(
    (text: string) => update((d) => ({ ...d, ansvar_text: text })),
    [update],
  );

  const setSignAnsvarig = useCallback(
    (text: string) => update((d) => ({ ...d, sign_ansvarig: text })),
    [update],
  );

  const setSignDatum = useCallback(
    (text: string) => update((d) => ({ ...d, sign_datum: text })),
    [update],
  );

  const setSignatureImage = useCallback(
    (base64: string | null, mime: string | null) =>
      update((d) => ({ ...d, signatureBase64: base64, signatureMime: mime })),
    [update],
  );

  const addRisk = useCallback(
    (risk: Omit<RiskRow, "id">) => {
      update((d) => ({ ...d, risks: [...d.risks, { ...risk, id: genId() }] }));
    },
    [update],
  );

  const updateRisk = useCallback(
    (id: string, risk: Partial<RiskRow>) => {
      update((d) => ({
        ...d,
        risks: d.risks.map((r) => (r.id === id ? { ...r, ...risk } : r)),
      }));
    },
    [update],
  );

  const deleteRisk = useCallback(
    (id: string) => {
      update((d) => ({ ...d, risks: d.risks.filter((r) => r.id !== id) }));
    },
    [update],
  );

  const addPPE = useCallback(
    (label: string) => {
      update((d) => ({
        ...d,
        ppe_items: [...d.ppe_items, { id: genId(), ppe_label: label }],
      }));
    },
    [update],
  );

  const updatePPE = useCallback(
    (id: string, label: string) => {
      update((d) => ({
        ...d,
        ppe_items: d.ppe_items.map((p) =>
          p.id === id ? { ...p, ppe_label: label } : p,
        ),
      }));
    },
    [update],
  );

  const deletePPE = useCallback(
    (id: string) => {
      update((d) => ({
        ...d,
        ppe_items: d.ppe_items.filter((p) => p.id !== id),
      }));
    },
    [update],
  );

  const resetToDefaults = useCallback(() => {
    update(() => defaultData);
  }, [update]);

  const newAnalysis = useCallback(() => {
    update((d) => ({
      ...defaultData,
      company: d.company,
    }));
  }, [update]);

  const saveAnalysis = useCallback(
    (name: string) => {
      setData((current) => {
        setSaves((prev) => {
          const entry: SavedAnalysis = {
            id: genId(),
            name,
            savedAt: new Date().toISOString(),
            data: current,
          };
          const next = [entry, ...prev];
          persistSaves(next);
          return next;
        });
        return current;
      });
    },
    [persistSaves],
  );

  const loadAnalysis = useCallback(
    (id: string) => {
      setSaves((prev) => {
        const found = prev.find((s) => s.id === id);
        if (found) {
          setData(found.data);
          persist(found.data);
        }
        return prev;
      });
    },
    [persist],
  );

  const deleteSave = useCallback(
    (id: string) => {
      setSaves((prev) => {
        const next = prev.filter((s) => s.id !== id);
        persistSaves(next);
        return next;
      });
    },
    [persistSaves],
  );

  return (
    <RiskAnalysContext.Provider
      value={{
        data,
        updateCompany,
        updateProject,
        setArbetsbeskrivning,
        setAnsvarText,
        setSignAnsvarig,
        setSignDatum,
        setSignatureImage,
        addRisk,
        updateRisk,
        deleteRisk,
        addPPE,
        updatePPE,
        deletePPE,
        resetToDefaults,
        newAnalysis,
        saves,
        saveAnalysis,
        loadAnalysis,
        deleteSave,
        isLoaded,
      }}
    >
      {children}
    </RiskAnalysContext.Provider>
  );
}

export function useRiskAnalys() {
  const ctx = useContext(RiskAnalysContext);
  if (!ctx) throw new Error("useRiskAnalys must be used within RiskAnalysProvider");
  return ctx;
}

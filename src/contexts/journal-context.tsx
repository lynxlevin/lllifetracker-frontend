import { createContext, type Dispatch, type ReactNode, type SetStateAction, useState } from "react";

interface JournalContextType {
    isJournalStale: boolean;
    setIsJournalStale: Dispatch<SetStateAction<boolean>>;
}

export const JournalContext = createContext<JournalContextType>({
    isJournalStale: false,
    setIsJournalStale: () => {},
});

export const JournalProvider = ({ children }: { children: ReactNode }) => {
    const [isJournalStale, setIsJournalStale] = useState(false);

    return <JournalContext.Provider value={{ isJournalStale, setIsJournalStale }}>{children}</JournalContext.Provider>;
};

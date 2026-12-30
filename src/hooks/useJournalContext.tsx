import { useCallback, useContext, useState } from "react";
import { JournalAPI } from "../apis/JournalAPI";
import { JournalContext } from "../contexts/journal-context";
import type { JournalSearchParams } from "../types/journal";
import useGlobalErrorContext from "./useGlobalErrorContext";

const useJournalContext = () => {
    const journalContext = useContext(JournalContext);
    const { isError, handleAPIErrorThrowing } = useGlobalErrorContext();

    const [isLoading, setIsLoading] = useState(false);

    const isJournalStale = journalContext.isJournalStale;
    const setIsJournalStale = journalContext.setIsJournalStale;

    const listJournals = async () => {
        setIsLoading(true);
        return await JournalAPI.list()
            .then((res) => {
                setIsJournalStale(false);
                return res.data;
            })
            .catch((e) => handleAPIErrorThrowing(e, "listJournals"))
            .finally(() => {
                setIsLoading(false);
            });
    };
    const isListJournalsError = useCallback(() => {
        return isError(null, "listJournals");
    }, [isError]);

    const searchJournals = async (params: JournalSearchParams) => {
        setIsLoading(true);
        return await JournalAPI.search({ text: params.text, tag_ids: params.tags.map((tag) => tag.id) })
            .then((res) => {
                setIsJournalStale(false);
                return res.data;
            })
            .catch((e) => handleAPIErrorThrowing(e, "searchJournals"))
            .finally(() => {
                setIsLoading(false);
            });
    };
    const isSearchJournalsError = useCallback(() => {
        return isError(null, "searchJournals");
    }, [isError]);

    return {
        isLoading,
        isJournalStale,
        setIsJournalStale,
        listJournals,
        isListJournalsError,
        searchJournals,
        isSearchJournalsError,
    };
};

export default useJournalContext;

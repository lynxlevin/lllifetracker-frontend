import { ThinkingNoteAPI, type ThinkingNoteProps, type ThinkingNoteUpdateProps } from "../apis/ThinkingNoteAPI";
import type { ThinkingNote } from "../types/journal";
import useGlobalErrorContext from "./useGlobalErrorContext";
import useJournalContext from "./useJournalContext";

export type ThinkingNoteStatus = "active" | "resolved";

const useThinkingNoteAPI = () => {
    const { setIsJournalStale } = useJournalContext();
    const { handleAPIErrorThrowing } = useGlobalErrorContext();

    const createThinkingNote = async (params: ThinkingNoteProps) => {
        await ThinkingNoteAPI.create(params)
            .then((_) => setIsJournalStale(true))
            .catch(handleAPIErrorThrowing);
    };

    const updateActiveThinkingNote = async (id: string, params: ThinkingNoteUpdateProps) => {
        await ThinkingNoteAPI.update(id, params)
            .then((_) => setIsJournalStale(true))
            .catch(handleAPIErrorThrowing);
    };

    const resolveThinkingNote = async (thinkingNote: ThinkingNote) => {
        await ThinkingNoteAPI.update(thinkingNote.id, {
            question: thinkingNote.question,
            thought: thinkingNote.thought,
            answer: thinkingNote.answer,
            tag_ids: thinkingNote.tags.map((tag) => tag.id),
            resolved_at: new Date().toISOString(),
        })
            .then((_) => setIsJournalStale(true))
            .catch(handleAPIErrorThrowing);
    };

    const unResolveThinkingNote = async (thinkingNote: ThinkingNote) => {
        await ThinkingNoteAPI.update(thinkingNote.id, {
            question: thinkingNote.question,
            thought: thinkingNote.thought,
            answer: thinkingNote.answer,
            tag_ids: thinkingNote.tags.map((tag) => tag.id),
            resolved_at: null,
        })
            .then((_) => setIsJournalStale(true))
            .catch(handleAPIErrorThrowing);
    };

    const deleteThinkingNote = async (thinkingNote: ThinkingNote) => {
        await ThinkingNoteAPI.delete(thinkingNote.id)
            .then((_) => setIsJournalStale(true))
            .catch(handleAPIErrorThrowing);
    };

    return {
        createThinkingNote,
        updateActiveThinkingNote,
        resolveThinkingNote,
        unResolveThinkingNote,
        deleteThinkingNote,
    };
};

export default useThinkingNoteAPI;

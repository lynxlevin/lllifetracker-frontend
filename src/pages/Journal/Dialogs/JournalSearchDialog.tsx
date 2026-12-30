import { Button, Dialog, DialogActions, DialogContent, FormControlLabel, Stack, Switch, TextField } from "@mui/material";
import type { Dispatch, SetStateAction } from "react";
import TagSelect from "../../../components/TagSelect";
import useJournalContext from "../../../hooks/useJournalContext";
import type { JournalKind, JournalSearchParams } from "../../../types/journal";
import type { Tag } from "../../../types/tag";

interface JournalSearchDialogProps {
    onClose: () => void;
    journalKindFilter: JournalKind[];
    setJournalKindFilter: Dispatch<SetStateAction<JournalKind[]>>;
    searchParams?: JournalSearchParams;
    setSearchParams: Dispatch<SetStateAction<JournalSearchParams | undefined>>;
}

const JournalSearchDialog = ({ onClose: onCloseProp, journalKindFilter, setJournalKindFilter, searchParams, setSearchParams }: JournalSearchDialogProps) => {
    const { setIsJournalStale } = useJournalContext();

    const clearParams = () => {
        setSearchParams(undefined);
        setIsJournalStale(true);
        setJournalKindFilter(["Diary", "ThinkingNote", "ReadingNote"]);
    };

    const onClose = () => {
        console.log(searchParams);
        if ((searchParams?.text === undefined || searchParams.text.length === 0) && (searchParams?.tags === undefined || searchParams.tags.length === 0))
            setSearchParams(undefined);
        onCloseProp();
    };

    const submit = () => {
        setIsJournalStale(true);
        onClose();
    };

    const handleKindSwitch = (event: React.ChangeEvent<HTMLInputElement>, kind: JournalKind) => {
        if (event.target.checked) {
            setJournalKindFilter((curr) => {
                return [...curr, kind];
            });
        } else {
            setJournalKindFilter((curr) => {
                const res = [...curr];
                const index = res.indexOf(kind);
                if (index > -1) {
                    res.splice(index, 1);
                }
                return res;
            });
        }
    };
    const handleDiarySwitch = (event: React.ChangeEvent<HTMLInputElement>) => handleKindSwitch(event, "Diary");
    const handleReadingNoteSwitch = (event: React.ChangeEvent<HTMLInputElement>) => handleKindSwitch(event, "ReadingNote");
    const handleThinkingNoteSwitch = (event: React.ChangeEvent<HTMLInputElement>) => handleKindSwitch(event, "ThinkingNote");
    return (
        <Dialog open={true} onClose={submit} fullWidth>
            <DialogContent sx={{ pr: 0.5, pl: 0.5, pt: 2 }}>
                <Stack>
                    <FormControlLabel label="日記" control={<Switch checked={journalKindFilter.includes("Diary")} onChange={handleDiarySwitch} />} />
                    <FormControlLabel
                        label="思索ノート"
                        control={<Switch checked={journalKindFilter.includes("ThinkingNote")} onChange={handleThinkingNoteSwitch} />}
                    />
                    <FormControlLabel
                        label="読書ノート"
                        control={<Switch checked={journalKindFilter.includes("ReadingNote")} onChange={handleReadingNoteSwitch} />}
                    />
                    <TextField
                        value={searchParams?.text ?? ""}
                        onChange={(event) => {
                            const value = event.target.value;
                            const text = value.length === 0 ? undefined : value;
                            setSearchParams((prev) => {
                                return { text, tags: prev?.tags ?? [] };
                            });
                        }}
                        label="内容"
                        fullWidth
                        sx={{ mb: 1 }}
                    />
                    <TagSelect
                        tags={searchParams?.tags ?? []}
                        setTags={(tags: Tag[]) => {
                            setSearchParams((prev) => {
                                return { text: prev?.text, tags };
                            });
                        }}
                    />
                </Stack>
                <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
                    <Button onClick={clearParams}>クリア</Button>
                    <Button variant="contained" onClick={submit}>
                        検索
                    </Button>
                </DialogActions>
            </DialogContent>
        </Dialog>
    );
};

export default JournalSearchDialog;

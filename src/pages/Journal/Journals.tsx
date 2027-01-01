import AddIcon from "@mui/icons-material/Add";
import MenuIcon from "@mui/icons-material/Menu";
import NotesIcon from "@mui/icons-material/Notes";
import SearchIcon from "@mui/icons-material/Search";
import ShortTextIcon from "@mui/icons-material/ShortText";
import { Badge, Box, Grid, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Tab, Tabs, Typography } from "@mui/material";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import BasePage from "../../components/BasePage";
import { JournalIcon } from "../../components/CustomIcons";
import useJournalContext from "../../hooks/useJournalContext";
import useLocalStorage from "../../hooks/useLocalStorage";
import useTagContext from "../../hooks/useTagContext";
import type { JournalKind, JournalSearchParams, Journal as JournalType } from "../../types/journal";
import JournalCreateDialog from "./Dialogs/JournalCreateDialog";
import JournalSearchDialog from "./Dialogs/JournalSearchDialog";
import Journal from "./Journal";

type DialogType = "Create" | "Filter" | "Search";

const Journals = () => {
    const [openedDialog, setOpenedDialog] = useState<DialogType>();
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const [journalKindFilter, setJournalKindFilter] = useState<JournalKind[]>(["Diary", "ThinkingNote", "ReadingNote"]);
    const [searchParams, setSearchParams] = useState<JournalSearchParams>();
    const [selectedYear, setSelectedYear] = useState<number>(2027);
    const [journals, setJournals] = useState<JournalType[]>();
    const { journalsDisplayMode, setJournalsDisplayMode } = useLocalStorage();

    const {
        isLoading: isLoadingJournal,
        listJournals,
        isListJournalsError,
        isJournalStale,
        setIsJournalStale,
        searchJournals,
        isSearchJournalsError,
    } = useJournalContext();
    const { isLoading: isLoadingTag, getTags, isGetTagsError, tags } = useTagContext();

    // TODO: fetch this from backend
    const journalStart = 2022;
    const yearSelection = [new Date().getFullYear()];
    while (yearSelection.slice(-1)[0] !== journalStart) {
        yearSelection.push(yearSelection.slice(-1)[0] - 1);
    }

    const getDialog = () => {
        switch (openedDialog) {
            case "Create":
                return <JournalCreateDialog onClose={() => setOpenedDialog(undefined)} />;
            case "Search":
                return (
                    <JournalSearchDialog
                        onClose={() => setOpenedDialog(undefined)}
                        journalKindFilter={journalKindFilter}
                        setJournalKindFilter={setJournalKindFilter}
                        searchParams={searchParams}
                        setSearchParams={setSearchParams}
                    />
                );
        }
    };

    const filteredJournals = useMemo(() => {
        if (journals === undefined) return [];

        const kindFiltered = journals.filter((journal) => {
            return journalKindFilter.includes(journal.kind);
        });

        return kindFiltered;
    }, [journalKindFilter, journals]);

    const getContent = () => {
        let lastEntryDate: string;
        return filteredJournals.map((journal) => {
            const journalId = journal.diary?.id ?? journal.reading_note?.id ?? journal.thinking_note?.id;
            const journalDate = format(
                (journal.diary?.date ?? journal.reading_note?.date ?? journal.thinking_note?.resolved_at ?? journal.thinking_note?.updated_at)!,
                "yyyy-MM-dd",
            );
            const shouldShowDate = lastEntryDate !== journalDate;
            lastEntryDate = journalDate;
            return <Journal key={journalId} journal={journal} shouldShowDate={shouldShowDate} isFromJournals itemDisplayMode={journalsDisplayMode.item} />;
        });
    };

    useEffect(() => {
        if (journals !== undefined && !isJournalStale) return;
        if (isLoadingJournal || isListJournalsError() || isSearchJournalsError()) return;
        if (openedDialog !== undefined) return;
        if (searchParams === undefined) {
            listJournals(selectedYear)
                .then((journals) => setJournals(journals))
                .catch((_) => {});
        } else {
            searchJournals(searchParams)
                .then((journals) => setJournals(journals))
                .catch((_) => {});
        }
    }, [
        journals,
        isJournalStale,
        isLoadingJournal,
        isListJournalsError,
        isSearchJournalsError,
        openedDialog,
        listJournals,
        searchJournals,
        searchParams,
        selectedYear,
    ]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: <>
    useEffect(() => {
        if (isGetTagsError()) return;
        if (tags === undefined && !isLoadingTag) getTags();
    }, [tags, isGetTagsError]);
    return (
        <BasePage pageName="Journals">
            <Box sx={{ pt: 4 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" pb={0.5}>
                    <Stack direction="row" mt={0.5} alignItems="center">
                        <JournalIcon size="small" />
                        <Typography variant="h6" textAlign="left">
                            日誌
                        </Typography>
                    </Stack>
                    <div style={{ flexGrow: 1 }} />
                    <IconButton
                        onClick={() => {
                            setOpenedDialog("Search");
                        }}
                    >
                        <Badge invisible={searchParams === undefined && journalKindFilter.length === 3} variant="dot" color="primary" overlap="circular">
                            <SearchIcon />
                        </Badge>
                    </IconButton>
                    <IconButton
                        onClick={() => {
                            setOpenedDialog("Create");
                        }}
                    >
                        <AddIcon />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={(event) => {
                            setMenuAnchor(event.currentTarget);
                        }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                        <Typography variant="body2" textAlign="center" color="grey">
                            表示オプション
                        </Typography>
                        <MenuItem
                            onClick={() => {
                                setJournalsDisplayMode({ ...journalsDisplayMode, item: "Abbreviated" });
                                setMenuAnchor(null);
                            }}
                            disabled={journalsDisplayMode.item === "Abbreviated"}
                        >
                            <ListItemIcon>
                                <ShortTextIcon />
                            </ListItemIcon>
                            <ListItemText>省略表示</ListItemText>
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                setJournalsDisplayMode({ ...journalsDisplayMode, item: "Full" });
                                setMenuAnchor(null);
                            }}
                            disabled={journalsDisplayMode.item === "Full"}
                        >
                            <ListItemIcon>
                                <NotesIcon />
                            </ListItemIcon>
                            <ListItemText>全て表示</ListItemText>
                        </MenuItem>
                    </Menu>
                </Stack>
                <Box sx={{ pb: 4 }}>
                    {searchParams === undefined && (
                        <Tabs
                            value={selectedYear}
                            onChange={(_, newValue: string | null) => {
                                if (newValue !== null) {
                                    setSelectedYear(Number(newValue));
                                    setIsJournalStale(true);
                                }
                            }}
                            variant="scrollable"
                            scrollButtons
                            allowScrollButtonsMobile
                        >
                            {yearSelection.map((year) => {
                                return <Tab key={year} value={year} label={year} />;
                            })}
                        </Tabs>
                    )}
                    <Grid container spacing={1}>
                        {getContent()}
                    </Grid>
                </Box>
                {openedDialog && getDialog()}
            </Box>
        </BasePage>
    );
};

export default Journals;

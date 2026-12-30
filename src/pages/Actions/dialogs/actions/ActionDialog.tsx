import AddIcon from "@mui/icons-material/Add";
import BookIcon from "@mui/icons-material/Book";
import BuildIcon from "@mui/icons-material/Build";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import EjectIcon from "@mui/icons-material/Eject";
import InsightsIcon from "@mui/icons-material/Insights";
import InventoryIcon from "@mui/icons-material/Inventory";
import { Button, Divider, Grid, Paper, Stack, Tab, Tabs, Typography } from "@mui/material";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import AbsoluteButton from "../../../../components/AbsoluteButton";
import ConfirmationDialog from "../../../../components/ConfirmationDialog";
import DialogWithAppBar from "../../../../components/DialogWithAppBar";
import useActionContext from "../../../../hooks/useActionContext";
import useJournalContext from "../../../../hooks/useJournalContext";
import useTagContext from "../../../../hooks/useTagContext";
import type { JournalSearchParams, Journal as JournalType } from "../../../../types/journal";
import type { Action, ActionTrackType } from "../../../../types/my_way";
import JournalCreateDialog from "../../../Journal/Dialogs/JournalCreateDialog";
import Journal from "../../../Journal/Journal";
import ActionCreateEditDialog from "./ActionCreateEditDialog";

interface ActionDialogProps {
    onClose: () => void;
    action: Action;
}

type TabName = "details" | "journals" | "settings";
type DialogType = "Edit" | "ConvertTrackType" | "Archive" | "Unarchive" | "Delete" | "DoubleCheckDelete" | "CreateJournal";

const ActionDialog = ({ onClose, action }: ActionDialogProps) => {
    const [selectedTab, setSelectedTab] = useState<TabName>("details");
    const [openedDialog, setOpenedDialog] = useState<DialogType>();
    const [journals, setJournals] = useState<JournalType[]>();

    const { archiveAction, unarchiveAction, deleteAction, convertActionTrackType } = useActionContext();
    const { searchJournals, isSearchJournalsError, isJournalStale, isLoading: isLoadingJournals } = useJournalContext();
    const { tags: tagsMaster, getTags, isGetTagsError, isLoading: isLoadingTags } = useTagContext();

    const tags = useMemo(() => {
        if (tagsMaster === undefined) return [];
        return tagsMaster.filter((tag) => tag.type === "Action" && tag.name === action.name) ?? [];
    }, [action.name, tagsMaster]);

    const getTrackTypeName = (trackType: ActionTrackType) => {
        switch (trackType) {
            case "TimeSpan":
                return "時間";
            case "Count":
                return "回数";
        }
    };

    const closeDialog = () => {
        setOpenedDialog(undefined);
    };

    const getDialog = () => {
        switch (openedDialog) {
            case "Edit": {
                return <ActionCreateEditDialog action={action} onClose={closeDialog} />;
            }
            case "ConvertTrackType": {
                const trackType = action.track_type === "Count" ? "TimeSpan" : "Count";
                return (
                    <ConfirmationDialog
                        onClose={closeDialog}
                        handleSubmit={() => {
                            convertActionTrackType(action.id, trackType)
                                .then((_) => {
                                    setOpenedDialog(undefined);
                                    onClose();
                                })
                                .catch((_) => {});
                        }}
                        title="活動：計測方法変換"
                        message={`「${action.name}」の計測方法を「${getTrackTypeName(trackType)}」へ変換します。計測済みの履歴には影響はありません。`}
                        actionName="変換する"
                    />
                );
            }
            case "Archive":
                return (
                    <ConfirmationDialog
                        onClose={closeDialog}
                        handleSubmit={() => {
                            archiveAction(action.id)
                                .then((_) => {
                                    setOpenedDialog(undefined);
                                })
                                .catch((_) => {});
                        }}
                        title="活動：非表示にする"
                        message={`「${action.name}」を非表示にします。`}
                        actionName="非表示にする"
                    />
                );
            case "Unarchive":
                return (
                    <ConfirmationDialog
                        onClose={closeDialog}
                        handleSubmit={() => {
                            unarchiveAction(action.id)
                                .then((_) => {
                                    setOpenedDialog(undefined);
                                })
                                .catch((_) => {});
                        }}
                        title="活動：見えるようにする"
                        message={`「${action.name}」を見えるようにします。`}
                        actionName="見えるようにする"
                    />
                );
            case "CreateJournal":
                return (
                    <JournalCreateDialog
                        onClose={() => {
                            closeDialog();
                        }}
                        defaultTags={[tags[0]]}
                    />
                );
            case "Delete":
                return (
                    <ConfirmationDialog
                        onClose={() => {
                            setOpenedDialog(undefined);
                        }}
                        handleSubmit={() => {
                            setOpenedDialog("DoubleCheckDelete");
                        }}
                        title="活動：削除"
                        message={`⚠️「${action.name}」を完全に削除します。⚠️`}
                        actionName="削除する"
                        actionColor="error"
                    />
                );
            case "DoubleCheckDelete":
                return (
                    <ConfirmationDialog
                        onClose={() => {
                            setOpenedDialog(undefined);
                        }}
                        handleSubmit={() => {
                            deleteAction(action.id)
                                .then((_) => {
                                    setOpenedDialog(undefined);
                                })
                                .catch((_) => {});
                        }}
                        title="活動：削除"
                        message={`⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️\n「${action.name}」を完全に削除します。\n本当に削除するんですね？このボタンを押すと今度こそ削除します。\n⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️`}
                        actionName="本当に削除する"
                        actionColor="error"
                    />
                );
        }
    };

    const getTabContent = () => {
        switch (selectedTab) {
            case "details":
                return (
                    <>
                        <Paper sx={{ padding: 2 }}>
                            <Typography variant="body2" fontWeight={100} mb={1}>
                                心構え
                            </Typography>
                            <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                                {action.discipline}
                            </Typography>
                            <Divider sx={{ my: 2 }} />
                            <Typography variant="body2" fontWeight={100} mb={1}>
                                メモ
                            </Typography>
                            <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                                {action.memo}
                            </Typography>
                            <Typography sx={{ fontSize: "0.7rem", fontWeight: 100, textAlign: "right", mt: 2 }}>
                                Since: {format(action.created_at, "yyyy/MM/dd")}
                            </Typography>
                        </Paper>
                        <AbsoluteButton
                            onClick={() => {
                                setOpenedDialog("Edit");
                            }}
                            bottom={10}
                            right={20}
                            icon={<EditIcon fontSize="large" />}
                        />
                    </>
                );
            case "journals":
                // biome-ignore lint/complexity/noUselessFragments: <>
                if (journals === undefined) return <></>;
                return (
                    <>
                        <Grid container spacing={1}>
                            {journals.map((journal) => {
                                const journalId = journal.diary?.id ?? journal.reading_note?.id ?? journal.thinking_note?.id;
                                return <Journal key={journalId} journal={journal} />;
                            })}
                        </Grid>
                        <AbsoluteButton
                            onClick={() => {
                                setOpenedDialog("CreateJournal");
                            }}
                            bottom={10}
                            right={20}
                            icon={<AddIcon fontSize="large" />}
                        />
                    </>
                );
            case "settings":
                return (
                    <Paper sx={{ padding: 2 }}>
                        <Stack alignItems="start">
                            <Stack direction="row" alignItems="center">
                                <Typography>計測方法：{getTrackTypeName(action.track_type)}</Typography>
                                <Button size="small" sx={{ marginLeft: 1 }} onClick={() => setOpenedDialog("ConvertTrackType")}>
                                    {action.track_type === "TimeSpan" ? (
                                        <>
                                            <ChangeCircleIcon />
                                            回数での計測に変更
                                        </>
                                    ) : (
                                        <>
                                            <ChangeCircleIcon />
                                            時間での計測に変更
                                        </>
                                    )}
                                </Button>
                            </Stack>
                            {action.archived ? (
                                <Button size="small" onClick={() => setOpenedDialog("Unarchive")} sx={{ mt: 1.5 }}>
                                    <EjectIcon />
                                    見えるようにする
                                </Button>
                            ) : (
                                <Button size="small" onClick={() => setOpenedDialog("Archive")} sx={{ mt: 1.5 }}>
                                    <InventoryIcon />
                                    非表示にする
                                </Button>
                            )}
                            <Button size="small" color="error" onClick={() => setOpenedDialog("Delete")} sx={{ mt: 3.5 }}>
                                <DeleteIcon />
                                削除する
                            </Button>
                        </Stack>
                    </Paper>
                );
        }
    };

    // biome-ignore lint/correctness/useExhaustiveDependencies: <>
    useEffect(() => {
        if (isGetTagsError()) return;
        if (tagsMaster !== undefined || isLoadingTags) return;
        getTags();
    }, [tagsMaster, isGetTagsError]);
    useEffect(() => {
        if (journals !== undefined && !isJournalStale) return;
        if (tags.length === 0 || isLoadingJournals || isSearchJournalsError()) return;
        const params: JournalSearchParams = { text: undefined, tags };
        searchJournals(params)
            .then((journals) => setJournals(journals))
            .catch((_) => {});
    }, [tags, isLoadingJournals, isSearchJournalsError, journals, isJournalStale, searchJournals]);
    return (
        <DialogWithAppBar
            onClose={onClose}
            appBarCenterText="活動詳細"
            content={
                <>
                    <Stack direction="row" pt={0.5}>
                        <Typography variant="h6" style={{ color: action.color }}>
                            ⚫︎
                        </Typography>
                        <Typography variant="h6" sx={{ textShadow: "lightgrey 0.4px 0.4px 0.5px" }}>
                            {action.name}
                            {action.archived ? "(非表示)" : ""}
                        </Typography>
                    </Stack>
                    <Tabs
                        value={selectedTab}
                        onChange={(_: React.SyntheticEvent, newValue: string) => setSelectedTab(newValue as TabName)}
                        centered
                        sx={{ marginBottom: "0.5rem", marginTop: "-0.5rem" }}
                    >
                        <Tab iconPosition="start" icon={<InsightsIcon />} label="詳細" value="details" />
                        <Tab iconPosition="start" icon={<BookIcon />} label={`日誌(${journals?.length ?? "-"})`} value="journals" />
                        <Tab iconPosition="start" icon={<BuildIcon />} label="設定" value="settings" />
                    </Tabs>
                    {getTabContent()}
                    {openedDialog && getDialog()}
                </>
            }
            bgColor="grey"
        />
    );
};

export default ActionDialog;

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EjectIcon from "@mui/icons-material/Eject";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import InventoryIcon from "@mui/icons-material/Inventory";
import MenuIcon from "@mui/icons-material/Menu";
import NotesIcon from "@mui/icons-material/Notes";
import ShortTextIcon from "@mui/icons-material/ShortText";
import SortIcon from "@mui/icons-material/Sort";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { Button, CircularProgress, Divider, Grow, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Paper, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { TransitionGroup } from "react-transition-group";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import { AmbitionIcon } from "../../components/CustomIcons";
import useAmbitionContext from "../../hooks/useAmbitionContext";
import useHorizontalSwipe from "../../hooks/useHorizontalSwipe";
import useLocalStorage from "../../hooks/useLocalStorage";
import type { Ambition } from "../../types/my_way";
import AmbitionDetails from "./dialogs/ambitions/AmbitionDetails";
import AmbitionDialog from "./dialogs/ambitions/AmbitionDialog";
import SortAmbitionsDialog from "./dialogs/ambitions/SortAmbitionsDialog";

type DialogType = "Create" | "Sort";
type DisplayMode = "Full" | "TitleOnly";

const AmbitionsSection = () => {
    const { isLoading, getAmbitions, isGetAmbitionsError, ambitions } = useAmbitionContext();
    const { ambitionsDisplayMode, setAmbitionsDisplayMode } = useLocalStorage();

    const [openedDialog, setOpenedDialog] = useState<DialogType>();
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

    const mapAmbitions = () => {
        if (isLoading || ambitions === undefined) return <CircularProgress style={{ marginRight: "auto", marginLeft: "auto" }} />;
        const filteredAmbitions = ambitionsDisplayMode.archivedItems === "Hide" ? ambitions.filter((ambition) => !ambition.archived) : ambitions;
        if (filteredAmbitions.length === 0)
            return (
                <Button variant="outlined" fullWidth onClick={() => setOpenedDialog("Create")}>
                    <AddIcon /> 新規作成
                </Button>
            );

        return filteredAmbitions.map((ambition) => {
            return <AmbitionItem key={ambition.id} ambition={ambition} displayMode={ambitionsDisplayMode.item} />;
        });
    };

    const getDialog = () => {
        switch (openedDialog) {
            case "Create":
                return <AmbitionDialog onClose={() => setOpenedDialog(undefined)} />;
            case "Sort":
                return <SortAmbitionsDialog onClose={() => setOpenedDialog(undefined)} />;
        }
    };

    // biome-ignore lint/correctness/useExhaustiveDependencies: <>
    useEffect(() => {
        if (isLoading) return;
        if (ambitions !== undefined) return;
        if (isGetAmbitionsError()) return;
        getAmbitions();
    }, [ambitions, isGetAmbitionsError]);
    return (
        <>
            <Stack direction="row" justifyContent="space-between" pb={1}>
                <Stack direction="row" mt={0.5} alignItems="center">
                    <AmbitionIcon size="small" />
                    <Typography variant="h6" textAlign="left">
                        大望
                    </Typography>
                </Stack>
                <Stack direction="row">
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
                            setAmbitionsDisplayMode({
                                ...ambitionsDisplayMode,
                                archivedItems: ambitionsDisplayMode.archivedItems === "Show" ? "Hide" : "Show",
                            });
                        }}
                    >
                        {ambitionsDisplayMode.archivedItems === "Show" ? <VisibilityIcon /> : <VisibilityOffIcon />}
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
                        <MenuItem
                            onClick={() => {
                                setMenuAnchor(null);
                                setOpenedDialog("Sort");
                            }}
                        >
                            <ListItemIcon>
                                <SortIcon />
                            </ListItemIcon>
                            <ListItemText>並び替え</ListItemText>
                        </MenuItem>
                        <Divider />
                        <Typography variant="body2" textAlign="center" color="grey">
                            表示オプション
                        </Typography>
                        <MenuItem
                            onClick={() => {
                                setAmbitionsDisplayMode({ ...ambitionsDisplayMode, item: "TitleOnly" });
                                setMenuAnchor(null);
                            }}
                            disabled={ambitionsDisplayMode.item === "TitleOnly"}
                        >
                            <ListItemIcon>
                                <ShortTextIcon />
                            </ListItemIcon>
                            <ListItemText>名前だけ表示</ListItemText>
                        </MenuItem>
                        <MenuItem
                            onClick={() => {
                                setAmbitionsDisplayMode({ ...ambitionsDisplayMode, item: "Full" });
                                setMenuAnchor(null);
                            }}
                            disabled={ambitionsDisplayMode.item === "Full"}
                        >
                            <ListItemIcon>
                                <NotesIcon />
                            </ListItemIcon>
                            <ListItemText>詳細も表示</ListItemText>
                        </MenuItem>
                    </Menu>
                </Stack>
            </Stack>
            <Stack spacing={1} sx={{ textAlign: "left", mt: 1, minHeight: "50px" }}>
                {mapAmbitions()}
            </Stack>
            {openedDialog && getDialog()}
        </>
    );
};

const AmbitionItem = ({ ambition, displayMode }: { ambition: Ambition; displayMode: DisplayMode }) => {
    const { archiveAmbition, unarchiveAmbition, deleteAmbition } = useAmbitionContext();
    const [openedDialog, setOpenedDialog] = useState<"Details" | "Archive" | "Unarchive" | "Delete" | "DoubleCheckDelete">();
    const { swipedLeft, swipedRight, cancelSwipe, HorizontalSwipeBox } = useHorizontalSwipe();
    const [showAll, setShowAll] = useState(false);

    const getDialog = () => {
        switch (openedDialog) {
            case "Details":
                return <AmbitionDetails ambition={ambition} onClose={() => setOpenedDialog(undefined)} />;
            case "Archive":
                return (
                    <ConfirmationDialog
                        onClose={() => {
                            setOpenedDialog(undefined);
                        }}
                        handleSubmit={() =>
                            archiveAmbition(ambition.id)
                                .then((_) => {
                                    cancelSwipe();
                                    setOpenedDialog(undefined);
                                })
                                .catch((_) => {})
                        }
                        title="大望：非表示にする"
                        message={`「${ambition.name}」を非表示にします。`}
                        actionName="非表示にする"
                    />
                );
            case "Unarchive":
                return (
                    <ConfirmationDialog
                        onClose={() => {
                            setOpenedDialog(undefined);
                        }}
                        handleSubmit={() =>
                            unarchiveAmbition(ambition.id)
                                .then((_) => {
                                    cancelSwipe();
                                    setOpenedDialog(undefined);
                                })
                                .catch((_) => {})
                        }
                        title="大望：見えるようにする"
                        message={`「${ambition.name}」を見えるようにします。`}
                        actionName="見えるようにする"
                    />
                );
            case "Delete":
                return (
                    <ConfirmationDialog
                        onClose={() => {
                            setOpenedDialog(undefined);
                        }}
                        handleSubmit={() => setOpenedDialog("DoubleCheckDelete")}
                        title="大望：削除"
                        message={`「${ambition.name}」を完全に削除します。`}
                        actionName="削除"
                        actionColor="error"
                    />
                );
            case "DoubleCheckDelete":
                return (
                    <ConfirmationDialog
                        onClose={() => {
                            setOpenedDialog(undefined);
                        }}
                        handleSubmit={() =>
                            deleteAmbition(ambition.id)
                                .then((_) => setOpenedDialog(undefined))
                                .catch((_) => {})
                        }
                        title="大望：削除"
                        message={`⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️\n「${ambition.name}」を完全に削除します。\n本当に削除するんですね？このボタンを押すと今度こそ削除します。\n⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️⚠️`}
                        actionName="削除"
                        actionColor="error"
                    />
                );
        }
    };

    useEffect(() => {
        setShowAll(displayMode === "Full");
    }, [displayMode]);

    return (
        <>
            <HorizontalSwipeBox distance={100}>
                <Stack direction="row" alignItems="center">
                    <TransitionGroup>
                        {swipedRight && (
                            <Grow in={swipedRight}>
                                {ambition.archived ? (
                                    <IconButton onClick={() => setOpenedDialog("Unarchive")}>
                                        <EjectIcon />
                                    </IconButton>
                                ) : (
                                    <IconButton onClick={() => setOpenedDialog("Archive")}>
                                        <InventoryIcon />
                                    </IconButton>
                                )}
                            </Grow>
                        )}
                    </TransitionGroup>
                    <Paper
                        sx={{ py: 1, px: 2, position: "relative", flexGrow: 1, backgroundColor: ambition.archived ? "#ededed" : "white" }}
                        onClick={() => setOpenedDialog("Details")}
                    >
                        <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body1" sx={{ textShadow: "lightgrey 0.4px 0.4px 0.5px" }}>
                                {ambition.name}
                            </Typography>
                            {displayMode === "TitleOnly" && ambition.description !== null && (
                                <IconButton
                                    size="small"
                                    sx={{ p: 0 }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowAll((prev) => !prev);
                                    }}
                                >
                                    {showAll ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                </IconButton>
                            )}
                        </Stack>
                        {showAll && (
                            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", fontWeight: 100 }}>
                                {ambition.description}
                            </Typography>
                        )}
                    </Paper>
                    <TransitionGroup>
                        {swipedLeft && (
                            <Grow in={swipedLeft}>
                                <IconButton color="error" onClick={() => setOpenedDialog("Delete")}>
                                    <DeleteIcon />
                                </IconButton>
                            </Grow>
                        )}
                    </TransitionGroup>
                </Stack>
            </HorizontalSwipeBox>
            {openedDialog && getDialog()}
        </>
    );
};

export default AmbitionsSection;

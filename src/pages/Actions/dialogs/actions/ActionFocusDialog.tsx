import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { Button, Dialog, DialogActions, DialogContent, Divider, IconButton, Stack, type SxProps, Typography } from "@mui/material";
import { addSeconds, subSeconds } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import useActionTrackContext from "../../../../hooks/useActionTrackContext";
import type { ActionTrack } from "../../../../types/action_track";
import type { Action } from "../../../../types/my_way";

interface ActionFocusDialogProps {
    onClose: () => void;
    action: Action;
    actionTrack?: ActionTrack;
}

const ActionFocusDialog = ({ onClose, action, actionTrack }: ActionFocusDialogProps) => {
    const [displayTime, setDisplayTime] = useState("");
    const [startedAt, setStartedAt] = useState<Date>();
    const [isStartedAtModified, setIsStartedAtModified] = useState(false);
    const { updateActionTrack } = useActionTrackContext();

    const sx: SxProps = {
        "& .MuiDialog-container": { alignItems: "flex-start" },
    };

    const handleClose = () => {
        switch (action.track_type) {
            case "Count":
                return onClose();
            case "TimeSpan":
                if (actionTrack === undefined || startedAt === undefined) return onClose();
                if (!isStartedAtModified) {
                    return onClose();
                }
                return updateActionTrack(actionTrack.id, startedAt, null, actionTrack.action_id)
                    .then(onClose)
                    .catch((_) => {});
        }
    };

    const countTime = useCallback(() => {
        if (startedAt === undefined) return "";
        const end = new Date();
        const isPlus = startedAt <= end;
        const duration = (isPlus ? end.getTime() - startedAt.getTime() : startedAt.getTime() - end.getTime()) / 1000;
        const hours = Math.floor(duration / 3600);
        const minutes = Math.floor((duration % 3600) / 60)
            .toString()
            .padStart(2, "0");
        const seconds = Math.floor((duration % 3600) % 60)
            .toString()
            .padStart(2, "0");
        return `${isPlus ? "" : "-"}${hours}:${minutes}:${seconds}`;
    }, [startedAt]);

    useEffect(() => {
        if (startedAt !== undefined) return;
        if (actionTrack === undefined) return;
        setStartedAt(new Date(actionTrack.started_at));
    }, [actionTrack, startedAt]);
    useEffect(() => {
        if (startedAt === undefined) return;
        if (actionTrack === undefined) return;
        setIsStartedAtModified(new Date(actionTrack.started_at).getTime() !== startedAt.getTime());
    }, [actionTrack, startedAt]);
    useEffect(() => {
        const interval = setInterval(() => setDisplayTime(countTime()), 50);
        return () => clearInterval(interval);
    }, [countTime]);
    useEffect(() => {
        document.addEventListener("visibilitychange", onClose);

        return () => {
            document.removeEventListener("visibilitychange", onClose);
        };
    }, [onClose]);
    return (
        <Dialog open={true} onClose={handleClose} fullWidth sx={sx}>
            <DialogContent>
                <Typography variant="body1" sx={{ textShadow: "lightgrey 0.4px 0.4px 0.5px", mb: 1, lineHeight: "1em" }}>
                    {action.name}
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", fontWeight: 100 }}>
                    {action.discipline}
                </Typography>
                {action?.track_type === "TimeSpan" && actionTrack !== undefined && (
                    <>
                        <Divider sx={{ mt: 2 }} />
                        <Stack direction="row" alignItems="center" justifyContent="center" gap={1} mt={1}>
                            <Typography fontSize={16}>{displayTime}</Typography>
                            <Stack direction="row">
                                <Stack>
                                    <IconButton
                                        size="small"
                                        onClick={() => setStartedAt(subSeconds(startedAt!, 10))}
                                        disabled={startedAt === undefined}
                                        sx={{ fontSize: "12px" }}
                                    >
                                        <AddIcon sx={{ fontSize: "16px" }} />
                                        10秒
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={() => setStartedAt(addSeconds(startedAt!, 10))}
                                        disabled={startedAt === undefined}
                                        sx={{ fontSize: "12px" }}
                                    >
                                        <RemoveIcon sx={{ fontSize: "16px" }} />
                                        10秒
                                    </IconButton>
                                </Stack>
                                <IconButton
                                    size="small"
                                    onClick={() => setStartedAt(new Date(actionTrack.started_at))}
                                    disabled={startedAt === undefined}
                                    sx={{ fontSize: "12px", ml: 2 }}
                                >
                                    <RestartAltIcon sx={{ fontSize: "16px" }} />
                                    元に戻す
                                </IconButton>
                            </Stack>
                        </Stack>
                    </>
                )}
                <DialogActions>
                    <Stack width="100%" mt={1} direction="row" justifyContent="center" sx={isStartedAtModified ? {} : { color: "grey" }}>
                        {isStartedAtModified ? (
                            <Button variant="contained" onClick={handleClose}>
                                更新する
                            </Button>
                        ) : (
                            <Button variant="outlined" color="inherit" onClick={handleClose}>
                                閉じる
                            </Button>
                        )}
                    </Stack>
                </DialogActions>
            </DialogContent>
        </Dialog>
    );
};

export default ActionFocusDialog;

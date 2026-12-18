import { Button, Dialog, DialogContent, Divider, Stack, Typography } from "@mui/material";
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
    const { updateActionTrack } = useActionTrackContext();

    const handleSubmit = () => {
        if (actionTrack === undefined || startedAt === undefined) return;
        if (new Date(actionTrack.started_at).getTime() === startedAt.getTime()) {
            onClose();
            return;
        }
        updateActionTrack(actionTrack.id, startedAt!, null, actionTrack.action_id)
            .then(onClose)
            .catch((_) => {});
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
        const interval = setInterval(() => setDisplayTime(countTime()), 50);
        return () => clearInterval(interval);
    }, [countTime]);
    return (
        <Dialog open={true} onClose={onClose} fullWidth>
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
                        <Stack direction="row" alignItems="center" justifyContent="space-around" gap={1} mt={1}>
                            <Typography fontSize={20}>{displayTime}</Typography>
                            <Stack alignItems="center">
                                <Typography>カウント調整</Typography>
                                <Stack direction="row">
                                    <Button
                                        size="small"
                                        onClick={() => setStartedAt(addSeconds(startedAt!, 10))}
                                        disabled={startedAt === undefined}
                                        sx={{ verticalAlign: "bottom", display: "block" }}
                                    >
                                        -10秒
                                    </Button>
                                    <Button
                                        size="small"
                                        onClick={() => setStartedAt(subSeconds(startedAt!, 10))}
                                        disabled={startedAt === undefined}
                                        sx={{ verticalAlign: "bottom", display: "block" }}
                                    >
                                        +10秒
                                    </Button>
                                </Stack>
                            </Stack>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between" mt={2}>
                            <Button variant="outlined" onClick={onClose} sx={{ color: "primary.dark" }}>
                                保存せず閉じる
                            </Button>
                            <Button variant="contained" onClick={handleSubmit} disabled={actionTrack === undefined || startedAt === undefined}>
                                保存
                            </Button>
                        </Stack>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default ActionFocusDialog;

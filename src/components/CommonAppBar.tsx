import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SyncIcon from "@mui/icons-material/Sync";
import { AppBar, Container, IconButton, Toolbar } from "@mui/material";
import useActionContext from "../hooks/useActionContext";
import useActionTrackContext from "../hooks/useActionTrackContext";
import useAmbitionContext from "../hooks/useAmbitionContext";
import useDirectionContext from "../hooks/useDirectionContext";
import useGlobalErrorContext from "../hooks/useGlobalErrorContext";
import useJournalContext from "../hooks/useJournalContext";
import useTagContext from "../hooks/useTagContext";
import useUserContext from "../hooks/useUserContext";

const CommonAppBar = ({ breadCrumbAction }: { breadCrumbAction?: () => void }) => {
    const { clearAmbitionsCache } = useAmbitionContext();
    const { clearDirectionsCache } = useDirectionContext();
    const { clearActionsCache } = useActionContext();
    const { clearTagsCache } = useTagContext();
    const { clearActionTracksCache, clearAggregationCache } = useActionTrackContext();
    const { setIsJournalStale } = useJournalContext();
    const { clearUserCache } = useUserContext();
    const { clearGlobalErrorsCache } = useGlobalErrorContext();

    const isLocal = window.location.hostname === "localhost" || window.location.hostname.startsWith("192.168.0");

    const refresh = () => {
        clearActionsCache();
        clearActionTracksCache();
        clearAggregationCache();
        clearAmbitionsCache();
        clearDirectionsCache();
        clearTagsCache();
        clearUserCache();
        clearGlobalErrorsCache();
        setIsJournalStale(true);
    };

    return (
        <Container sx={{ mb: 4 }}>
            <AppBar position="fixed" sx={{ bgcolor: "primary.light" }} elevation={0}>
                <Toolbar variant="dense">
                    {breadCrumbAction !== undefined && (
                        <IconButton onClick={breadCrumbAction}>
                            <ArrowBackIcon sx={{ color: "rgba(0,0,0,0.67)" }} />
                        </IconButton>
                    )}
                    <div style={{ flexGrow: 1 }} />
                    {isLocal && "Local"}
                    <div style={{ flexGrow: 1 }} />
                    <IconButton onClick={refresh}>
                        <SyncIcon sx={{ color: "rgba(0,0,0,0.67)" }} />
                    </IconButton>
                </Toolbar>
            </AppBar>
        </Container>
    );
};
export default CommonAppBar;

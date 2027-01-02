import { useCallback, useContext, useState } from "react";
import { DirectionAPI } from "../apis/DirectionAPI";
import { DirectionContext, SetDirectionContext } from "../contexts/direction-context";
import type { MyWayDisplayType } from "../types/my_way";
import useGlobalErrorContext from "./useGlobalErrorContext";
import useTagContext from "./useTagContext";

class DirectionsUndefinedError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "DirectionsUndefinedError";
    }
}

const useDirectionContext = () => {
    const directionContext = useContext(DirectionContext);
    const setDirectionContext = useContext(SetDirectionContext);
    const { getTags } = useTagContext();
    const { handleAPIError, handleAPIErrorThrowing, isError } = useGlobalErrorContext();

    const [isLoading, setIsLoading] = useState(false);

    const directions = directionContext.directionList;
    const activeDirections = directionContext.directionList?.filter((direction) => !direction.archived);
    const archivedDirections = directionContext.directionList?.filter((direction) => direction.archived);

    const clearDirectionsCache = () => {
        setDirectionContext.setDirectionList(undefined);
    };

    const getDirections = () => {
        setIsLoading(true);
        DirectionAPI.list()
            .then((res) => {
                setDirectionContext.setDirectionList(res.data);
            })
            .catch((e) => handleAPIError(e, "getDirections"))
            .finally(() => {
                setIsLoading(false);
            });
    };
    const isGetDirectionsError = useCallback(() => {
        return isError(null, "getDirections");
    }, [isError]);

    const createDirection = async (name: string, description: string | null, category_id: string | null) => {
        await DirectionAPI.create({ name, description, category_id })
            .then((_) => {
                getDirections();
                getTags();
            })
            .catch(handleAPIErrorThrowing);
    };

    const updateDirection = async (id: string, name: string, description: string | null, category_id: string | null) => {
        await DirectionAPI.update(id, { name, description, category_id })
            .then((_) => {
                getDirections();
            })
            .catch(handleAPIErrorThrowing);
    };

    const updateDirectionDisplayType = async (id: string, displayType: MyWayDisplayType) => {
        await DirectionAPI.updateDisplayType(id, displayType)
            .then((_) => {
                try {
                    setDirectionContext.setDirectionList((prev) => {
                        if (prev === undefined) throw new DirectionsUndefinedError("prev is undefined.");
                        const toBe = [...prev!];
                        const target = toBe.find((direction) => direction.id === id);
                        if (target === undefined) throw new DirectionsUndefinedError("prev is undefined.");
                        target.display_type = displayType;
                        return toBe;
                    });
                } catch (e: unknown) {
                    if (e instanceof DirectionsUndefinedError) getDirections();
                }
            })
            .catch(handleAPIErrorThrowing);
    };

    const deleteDirection = async (id: string) => {
        await DirectionAPI.delete(id)
            .then((_) => {
                getDirections();
                getTags();
            })
            .catch(handleAPIErrorThrowing);
    };

    const archiveDirection = async (id: string) => {
        await DirectionAPI.archive(id)
            .then((_) => {
                getDirections();
            })
            .catch(handleAPIErrorThrowing);
    };

    const unarchiveDirection = async (id: string) => {
        await DirectionAPI.unarchive(id)
            .then((_) => {
                getDirections();
            })
            .catch(handleAPIErrorThrowing);
    };

    const bulkUpdateDirectionOrdering = async (ordering: string[]) => {
        await DirectionAPI.bulk_update_ordering(ordering).catch(handleAPIErrorThrowing);
    };

    return {
        isLoading,
        directions,
        activeDirections,
        archivedDirections,
        clearDirectionsCache,
        getDirections,
        isGetDirectionsError,
        createDirection,
        updateDirection,
        updateDirectionDisplayType,
        deleteDirection,
        archiveDirection,
        unarchiveDirection,
        bulkUpdateDirectionOrdering,
    };
};

export default useDirectionContext;

import { blueGrey } from "@mui/material/colors";
import { useCallback, useContext, useState } from "react";
import { TagAPI } from "../apis/TagAPI";
import { ActionIcon, AmbitionIcon, DirectionIcon } from "../components/CustomIcons";
import { SetTagContext, TagContext } from "../contexts/tag-context";
import type { Tag } from "../types/tag";
import useGlobalErrorContext from "./useGlobalErrorContext";

const useTagContext = () => {
    const tagContext = useContext(TagContext);
    const setTagContext = useContext(SetTagContext);
    const { handleAPIError, isError } = useGlobalErrorContext();

    const [isLoading, setIsLoading] = useState(false);

    const tags = tagContext.tagList;
    const clearTagsCache = () => {
        setTagContext.setTagList(undefined);
    };

    const getTags = () => {
        setIsLoading(true);
        TagAPI.list()
            .then((res) => {
                setTagContext.setTagList(res.data);
            })
            .catch((e) => handleAPIError(e, "getTags"))
            .finally(() => {
                setIsLoading(false);
            });
    };
    const isGetTagsError = useCallback(() => {
        return isError(null, "getTags");
    }, [isError]);

    const getTagColor = (tag: Tag): string => {
        switch (tag.type) {
            case "Ambition":
                return "ambitions.100";
            case "Direction":
                return "directions.100";
            case "Action":
                return "actions.100";
            case "Plain":
                return blueGrey[100];
        }
    };

    const getTagIcon = (tag: Tag, size?: "mini" | "small") => {
        switch (tag.type) {
            case "Ambition":
                return <AmbitionIcon size={size ?? "small"} />;
            case "Direction":
                return <DirectionIcon size={size ?? "small"} />;
            case "Action":
                return <ActionIcon size={size ?? "small"} />;
            case "Plain":
                switch (size) {
                    case "mini":
                        return <div style={{ backgroundColor: getTagColor(tag), borderRadius: 100, height: "14px", width: "14px", marginRight: "2px" }} />;
                    case "small":
                    case undefined:
                        return <div style={{ backgroundColor: getTagColor(tag), borderRadius: 100, height: "18px", width: "18px", marginRight: "4px" }} />;
                }
        }
    };

    const createTag = async (name: string) => {
        await TagAPI.create(name)
            .then((_) => {
                getTags();
            })
            .catch((_) => {});
    };

    const updateTag = async (tag_id: string, name: string) => {
        await TagAPI.update(tag_id, name)
            .then((_) => {
                getTags();
            })
            .catch((_) => {});
    };

    const deleteTag = async (tag_id: string) => {
        await TagAPI.delete(tag_id)
            .then((_) => {
                getTags();
            })
            .catch((_) => {});
    };

    return {
        isLoading,
        tags,
        clearTagsCache,
        getTags,
        isGetTagsError,
        getTagColor,
        getTagIcon,
        createTag,
        updateTag,
        deleteTag,
    };
};

export default useTagContext;

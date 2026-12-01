import { Box, Chip, FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from "@mui/material";
import { type Dispatch, type SetStateAction, useEffect, useRef } from "react";
import useTagContext from "../hooks/useTagContext";
import type { Tag } from "../types/tag";

interface TagSelectProps {
    tags: Tag[] | undefined;
    setTags: (tags: Tag[]) => void;
    bubbleHeight?: Dispatch<SetStateAction<number>>;
}

const TagSelect = ({ tags, setTags, bubbleHeight }: TagSelectProps) => {
    const { tags: tagsMaster, getTagColor, getTagIcon } = useTagContext();
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        if (bubbleHeight === undefined) return;
        if (ref.current === null) return;
        bubbleHeight(ref.current.getBoundingClientRect().height);
    }, [tags, bubbleHeight]);

    if (!tagsMaster) {
        return <></>;
    }
    return (
        <FormControl sx={{ width: "100%" }}>
            <InputLabel id="tags-select-label">タグ</InputLabel>
            <Select
                ref={ref}
                labelId="tags-select-label"
                label="tags"
                multiple
                value={tags?.map((tag) => tag.id) ?? []}
                onChange={(event: SelectChangeEvent<string[]>) => {
                    const {
                        target: { value },
                    } = event;
                    const tagIds = typeof value === "string" ? value.split(",") : value;
                    // NOTE: This `!` is necessary because TypeScript compiler doesn't take filter method into account and thinks it's (Tag | undefined)[]
                    setTags(tagIds.map((id) => tagsMaster.find((tag) => tag.id === id)!).filter((tag) => tag !== undefined));
                }}
                renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((value) => {
                            const tag = [...(tags ?? []), ...tagsMaster].find((tag) => tag.id === value)!;
                            return <Chip key={tag.id} label={tag.name} sx={{ backgroundColor: getTagColor(tag) }} />;
                        })}
                    </Box>
                )}
            >
                {tagsMaster.map((tag) => (
                    <MenuItem key={tag.id} value={tag.id}>
                        {getTagIcon(tag)}
                        {tag.name}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
};

export default TagSelect;

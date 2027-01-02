export type MyWayDisplayType = "Full" | "TitleOnly";

export interface Ambition {
    id: string;
    name: string;
    description: string | null;
    archived: boolean;
    created_at: string;
    updated_at: string;
}

export interface Direction {
    id: string;
    name: string;
    description: string | null;
    category_id: string | null;
    archived: boolean;
    display_type: MyWayDisplayType;
    created_at: string;
    updated_at: string;
}

export interface DirectionCategory {
    id: string;
    name: string;
}

export type ActionTrackType = "TimeSpan" | "Count";

export interface Action {
    id: string;
    name: string;
    discipline: string | null;
    memo: string | null;
    color?: string;
    track_type: ActionTrackType;
    archived: boolean;
    created_at: string;
    updated_at: string;
}

export interface ActionFull extends Action {
    mile: number;
    isLoadingMiles: boolean;
}

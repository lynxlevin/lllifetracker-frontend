import type { AxiosResponse } from "axios";
import { format } from "date-fns";
import type { Journal } from "../types/journal";
import client from "./axios";

interface JournalListAPIParams {
    dateGte?: Date;
    dateLte?: Date;
}
interface JournalSearchAPIParams {
    text?: string;
    tag_ids: string[];
}

export const JournalAPI = {
    BASE_URL: "/api/journals",

    list: async (params: JournalListAPIParams): Promise<AxiosResponse<Journal[]>> => {
        let url = JournalAPI.BASE_URL;
        const queries = [
            { key: "date_gte", value: params.dateGte !== undefined ? format(params.dateGte, "yyyy-MM-dd") : undefined },
            { key: "date_lte", value: params.dateLte !== undefined ? format(params.dateLte, "yyyy-MM-dd") : undefined },
        ].filter((q) => q.value !== undefined);
        if (queries.length > 0) {
            url += `?${queries.map((q) => `${q.key}=${q.value}`).join("&")}`;
        }
        return await client.get(url);
    },
    search: async (params: JournalSearchAPIParams): Promise<AxiosResponse<Journal[]>> => {
        return await client.post(`${JournalAPI.BASE_URL}/search`, params);
    },
};

import type { AxiosResponse } from "axios";
import type { Journal } from "../types/journal";
import client from "./axios";

interface JournalSearchAPIParams {
    text?: string;
    tag_ids: string[];
}

export const JournalAPI = {
    BASE_URL: "/api/journals",

    list: async (): Promise<AxiosResponse<Journal[]>> => {
        return await client.get(JournalAPI.BASE_URL);
    },
    search: async (params: JournalSearchAPIParams): Promise<AxiosResponse<Journal[]>> => {
        return await client.post(`${JournalAPI.BASE_URL}/search`, params);
    },
};

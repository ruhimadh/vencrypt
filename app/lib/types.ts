export type FileMetadata = {
    id: string;
    name: string;
    type: string;
    size: number;
    timestamp: number;
    path: string;
    chunk_count?: number; // Number of chunks (1 = single file, >1 = chunked upload)
};

export type SecureNote = {
    id: string;
    title: string;
    content: string;
    color: 'white' | 'yellow' | 'blue' | 'green' | 'pink' | 'purple';
    labels: string[];
    is_pinned: boolean;
    is_archived: boolean;
    created_at: number;
    updated_at: number;
};

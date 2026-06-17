import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/upload
 * Handles chunked uploads for large encrypted files
 * Stores chunks permanently (no merging) to avoid exceeding per-file limits
 * 
 * Request body:
 * - fileData: Blob (the encrypted file chunk)
 * - filePath: string (user_id/file_id.bin)
 * - chunkIndex: number (which chunk this is)
 * - totalChunks: number (total number of chunks)
 */
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const fileData = formData.get("fileData") as Blob;
        const filePath = formData.get("filePath") as string;
        const chunkIndex = parseInt(formData.get("chunkIndex") as string, 10);
        const totalChunks = parseInt(formData.get("totalChunks") as string, 10);

        if (!fileData || !filePath) {
            return NextResponse.json(
                { error: "Missing fileData or filePath" },
                { status: 400 }
            );
        }

        // Extract auth token from Authorization header
        const authHeader = req.headers.get("Authorization");
        const token = authHeader?.replace("Bearer ", "");

        if (!token) {
            return NextResponse.json(
                { error: "Unauthorized: no auth token" },
                { status: 401 }
            );
        }

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                global: {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            }
        );

        // Store chunk with index in path (e.g., "user-id/file-id.bin.chunk_0_of_4")
        const chunkPath = `${filePath}.chunk_${chunkIndex}_of_${totalChunks}`;

        // Convert Blob to Uint8Array for upload
        const fileBytes = await fileData.arrayBuffer();

        // Upload chunk to Supabase Storage
        const { error: uploadError } = await supabase.storage
            .from("user-files")
            .upload(chunkPath, new Uint8Array(fileBytes), {
                upsert: true, // Allow overwriting chunk on retry
            });

        if (uploadError) {
            console.error("Supabase upload error:", uploadError);
            return NextResponse.json(
                { error: `Upload failed: ${uploadError.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: `Chunk ${chunkIndex + 1} of ${totalChunks} uploaded`,
            path: chunkPath,
            chunkIndex,
            totalChunks,
        });
    } catch (error) {
        console.error("Upload API error:", error);
        return NextResponse.json(
            { error: String(error) },
            { status: 500 }
        );
    }
}

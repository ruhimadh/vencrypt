import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/upload
 * Handles chunked uploads for large encrypted files
 * 
 * Request body:
 * - fileData: Blob (the encrypted file chunk or full file)
 * - filePath: string (user_id/file_id.bin)
 * - isChunked: boolean (if chunking multiple parts)
 * - chunkIndex: number (which chunk this is)
 * - totalChunks: number (total number of chunks)
 */
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const fileData = formData.get("fileData") as Blob;
        const filePath = formData.get("filePath") as string;
        const isChunked = formData.get("isChunked") === "true";
        const chunkIndex = parseInt(formData.get("chunkIndex") as string, 10);
        const totalChunks = parseInt(formData.get("totalChunks") as string, 10);

        if (!fileData || !filePath) {
            return NextResponse.json(
                { error: "Missing fileData or filePath" },
                { status: 400 }
            );
        }

        // Create authenticated Supabase client using user's session from request
        // Extract auth token from Authorization header (set by Next.js from cookies)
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

        // For chunked uploads, append chunk index to path
        const uploadPath = isChunked
            ? `${filePath}.chunk_${chunkIndex}_of_${totalChunks}`
            : filePath;

        // Convert Blob to Uint8Array for upload
        const fileBytes = await fileData.arrayBuffer();

        // Upload to Supabase Storage
        const { error: uploadError, data } = await supabase.storage
            .from("user-files")
            .upload(uploadPath, new Uint8Array(fileBytes), {
                upsert: true, // Allow overwriting chunk
            });

        if (uploadError) {
            console.error("Supabase upload error:", uploadError);
            return NextResponse.json(
                { error: `Upload failed: ${uploadError.message}` },
                { status: 500 }
            );
        }

        // If this is the last chunk, merge all chunks
        if (isChunked && chunkIndex === totalChunks - 1) {
            try {
                await mergeChunks(supabase, filePath, totalChunks);
                return NextResponse.json({
                    success: true,
                    message: "Upload complete - chunks merged",
                    path: filePath,
                });
            } catch (mergeError) {
                console.error("Chunk merge failed:", mergeError);
                return NextResponse.json(
                    { error: `Merge failed: ${String(mergeError)}` },
                    { status: 500 }
                );
            }
        }

        return NextResponse.json({
            success: true,
            message: `Chunk ${chunkIndex + 1} of ${totalChunks} uploaded`,
            path: uploadPath,
        });
    } catch (error) {
        console.error("Upload API error:", error);
        return NextResponse.json(
            { error: String(error) },
            { status: 500 }
        );
    }
}

/**
 * Merges chunks back into final file
 * Downloads all chunks, concatenates them, uploads final file, deletes chunks
 */
async function mergeChunks(supabase: any, basePath: string, totalChunks: number) {
    const chunks: Uint8Array[] = [];

    // Download all chunks
    for (let i = 0; i < totalChunks; i++) {
        const chunkPath = `${basePath}.chunk_${i}_of_${totalChunks}`;
        const { data: chunkData, error } = await supabase.storage
            .from("user-files")
            .download(chunkPath);

        if (error) throw new Error(`Failed to download chunk ${i}: ${error.message}`);
        
        const chunkBytes = await chunkData.arrayBuffer();
        chunks.push(new Uint8Array(chunkBytes));
    }

    // Concatenate all chunks
    const totalSize = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const mergedBuffer = new Uint8Array(totalSize);
    let offset = 0;
    for (const chunk of chunks) {
        mergedBuffer.set(chunk, offset);
        offset += chunk.length;
    }

    // Upload merged file
    const { error: uploadError } = await supabase.storage
        .from("user-files")
        .upload(basePath, mergedBuffer, { upsert: true });

    if (uploadError) throw uploadError;

    // Delete all chunks
    const chunkPaths = Array.from({ length: totalChunks }, (_, i) =>
        `${basePath}.chunk_${i}_of_${totalChunks}`
    );

    const { error: deleteError } = await supabase.storage
        .from("user-files")
        .remove(chunkPaths);

    if (deleteError) {
        console.warn("Failed to clean up chunks:", deleteError);
        // Don't throw - file is already uploaded
    }
}

import React from "react";
import { FileMetadata } from "../lib/types";

type DashboardViewProps = {
    email: string;
    status: string;
    files: FileMetadata[];
    handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePreview: (fileMeta: FileMetadata) => void;
    previewUrl: string | null;
    previewFile: FileMetadata | null;
    closePreview: () => void;
};

export function DashboardView({
    email,
    status,
    files,
    handleUpload,
    handlePreview,
    previewUrl,
    previewFile,
    closePreview
}: DashboardViewProps) {
    return (
        <div className="min-h-screen bg-white p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex justify-between items-center bg-white p-4 rounded shadow border border-black">
                    <div>
                        <h1 className="text-xl text-black font-bold">Secure Dashboard ({email})</h1>
                        <p className="text-sm text-black">Master Key is active in memory.</p>
                    </div>
                    <button onClick={() => window.location.reload()} className="text-red-600 text-sm font-semibold">Logout</button>
                </div>
                {status && <div className="bg-blue-50 text-blue-800 p-3 rounded text-sm">{status}</div>}

                <div className="bg-white p-6 rounded shadow border-dashed border-2 border-black text-center">
                    <input type="file" onChange={handleUpload} className="hidden" id="fileUpload" />
                    <label htmlFor="fileUpload" className="cursor-pointer bg-black text-white px-4 py-2 rounded hover:bg-black">
                        + Encrypt & Upload New File
                    </label>
                </div>

                <div className="bg-white rounded shadow overflow-hidden border border-black">
                    <table className="min-w-full">
                        <thead className="bg-gray-100 text-black font-semibold">
                            <tr>
                                <th className="text-left p-3">Name</th>
                                <th className="text-left p-3">Type</th>
                                <th className="text-left p-3">Size</th>
                                <th className="text-right p-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {files.length === 0 && (
                                <tr><td colSpan={4} className="p-4 text-center text-gray-500">No encrypted files found.</td></tr>
                            )}
                            {files.map(file => (
                                <tr key={file.id} className="border-t hover:bg-gray-50">
                                    <td className="p-3 font-medium text-black">{file.name}</td>
                                    <td className="p-3 text-sm text-black">{file.type}</td>
                                    <td className="p-3 text-sm text-black">{(file.size / 1024).toFixed(1)} KB</td>
                                    <td className="p-3 text-right">
                                        <button onClick={() => handlePreview(file)} className="text-blue-600 hover:underline text-sm font-semibold">
                                            Decrypt & View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {previewUrl && previewFile && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg p-4 max-w-5xl max-h-[90vh] flex flex-col relative w-full">
                            <div className="flex justify-between items-center mb-2 border-b pb-2">
                                <h3 className="font-bold">{previewFile.name}</h3>
                                <button onClick={closePreview} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Close</button>
                            </div>
                            <div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center min-h-75">
                                {previewFile.type.startsWith("image/") ? (
                                    <img src={previewUrl} alt="Decrypted" className="max-w-full max-h-full object-contain" />
                                ) : (
                                    <iframe src={previewUrl} className="w-full h-150" />
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

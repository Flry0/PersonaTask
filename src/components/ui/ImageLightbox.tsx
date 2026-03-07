import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X, ZoomIn } from "lucide-react";

interface ImageLightboxProps {
    src: string | null;
    alt?: string;
    onClose: () => void;
}

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
    if (!src) return null;

    const isVideo = src.startsWith('data:video') || src.endsWith('.mp4') || src.endsWith('.webm');

    return (
        <Dialog open={!!src} onOpenChange={() => onClose()}>
            <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/90 border-none overflow-hidden flex items-center justify-center">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-all"
                >
                    <X className="w-6 h-6" />
                </button>

                {isVideo ? (
                    <video
                        src={src}
                        controls
                        autoPlay
                        className="max-w-full max-h-[90vh] object-contain"
                    />
                ) : (
                    <img
                        src={src}
                        alt={alt || "Lightbox image"}
                        className="max-w-full max-h-[90vh] object-contain animate-in zoom-in-95 duration-300"
                    />
                )}

                {alt && (
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full text-white text-sm font-medium border border-white/10">
                        {alt}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

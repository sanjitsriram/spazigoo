import { useState, useRef, useCallback } from "react";
import {
  Camera, MapPin, FileSignature, Check, X, RotateCcw,
  Upload, Loader2, Locate,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface EpodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loadId: string;
  loadNumber: string;
  bookingId?: string;
  onSubmitted?: () => void;
}

export function EpodDialog({ open, onOpenChange, loadId, loadNumber, bookingId, onSubmitted }: EpodDialogProps) {
  const [step, setStep] = useState<"photo" | "signature" | "details">("photo");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [recipientName, setRecipientName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [gps, setGps] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const captureGps = () => {
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setGpsLoading(false);
        toast.success("GPS location captured");
      },
      (err) => {
        setGpsLoading(false);
        toast.error("Could not get GPS: " + err.message);
      },
      { enableHighAccuracy: true }
    );
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + photos.length > 5) {
      toast.error("Maximum 5 photos");
      return;
    }
    setPhotos(prev => [...prev, ...files]);
    const newUrls = files.map(f => URL.createObjectURL(f));
    setPhotoUrls(prev => [...prev, ...newUrls]);
  };

  const removePhoto = (idx: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== idx));
    setPhotoUrls(prev => prev.filter((_, i) => i !== idx));
  };

  // Canvas signature
  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pos = "touches" in e
      ? { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
      : { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
    lastPos.current = pos;
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current || !canvasRef.current || !lastPos.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const pos = "touches" in e
      ? { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
      : { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.stroke();
    lastPos.current = pos;
  };

  const endDraw = () => { isDrawing.current = false; lastPos.current = null; };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getSignatureDataUrl = (): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const hasContent = imageData.data.some((v, i) => i % 4 === 3 && v > 0);
    return hasContent ? canvas.toDataURL("image/png") : null;
  };

  const handleSubmit = async () => {
    if (!recipientName.trim()) {
      toast.error("Please enter recipient name");
      return;
    }
    setSubmitting(true);

    try {
      // Upload photos
      const uploadedUrls: string[] = [];
      for (const photo of photos) {
        const path = `${loadId}/${Date.now()}-${photo.name}`;
        const { error: uploadError } = await supabase.storage.from("epod").upload(path, photo);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from("epod").getPublicUrl(path);
        uploadedUrls.push(urlData.publicUrl);
      }

      // Upload signature
      let signatureUrl: string | null = null;
      const sigData = getSignatureDataUrl();
      if (sigData) {
        const blob = await (await fetch(sigData)).blob();
        const sigPath = `${loadId}/signature-${Date.now()}.png`;
        const { error: sigErr } = await supabase.storage.from("epod").upload(sigPath, blob);
        if (sigErr) throw sigErr;
        const { data: sigUrl } = supabase.storage.from("epod").getPublicUrl(sigPath);
        signatureUrl = sigUrl.publicUrl;
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Insert ePOD record
      const { error } = await supabase.from("epod").insert({
        load_id: loadId,
        booking_id: bookingId || null,
        submitted_by: user.id,
        recipient_name: recipientName,
        signature_url: signatureUrl,
        gps_lat: gps?.lat || null,
        gps_lng: gps?.lng || null,
        gps_accuracy: gps?.accuracy || null,
        notes: notes || null,
        photo_urls: uploadedUrls,
      } as any);

      if (error) throw error;

      toast.success("ePOD submitted successfully! ✅");
      onOpenChange(false);
      resetForm();
      onSubmitted?.();
    } catch (err: any) {
      toast.error("Failed to submit ePOD: " + (err.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep("photo");
    setPhotos([]);
    setPhotoUrls([]);
    setRecipientName("");
    setNotes("");
    setGps(null);
    clearSignature();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <FileSignature className="h-5 w-5 text-primary" />
            Electronic Proof of Delivery
          </DialogTitle>
          <DialogDescription>
            {loadNumber} — Step {step === "photo" ? "1/3: Photos" : step === "signature" ? "2/3: Signature" : "3/3: Details"}
          </DialogDescription>
        </DialogHeader>

        {/* Step indicators */}
        <div className="flex gap-1 mb-2">
          {["photo", "signature", "details"].map((s, i) => (
            <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${
              s === step ? "gradient-primary" : i < ["photo", "signature", "details"].indexOf(step) ? "bg-primary/30" : "bg-secondary"
            }`} />
          ))}
        </div>

        {step === "photo" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={captureGps} disabled={gpsLoading} className="text-xs">
                {gpsLoading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Locate className="h-3 w-3 mr-1" />}
                {gps ? `📍 ${gps.lat.toFixed(4)}, ${gps.lng.toFixed(4)}` : "Capture GPS"}
              </Button>
              {gps && <span className="text-[10px] text-muted-foreground">±{Math.round(gps.accuracy)}m</span>}
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={handlePhotoCapture} />
            
            {photoUrls.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {photoUrls.map((url, i) => (
                  <div key={i} className="relative rounded-lg overflow-hidden aspect-square">
                    <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    <button onClick={() => removePhoto(i)} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {photoUrls.length < 5 && (
                  <button onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-lg border-2 border-dashed border-border/40 flex items-center justify-center hover:border-primary/40 transition-colors">
                    <Camera className="h-5 w-5 text-muted-foreground" />
                  </button>
                )}
              </div>
            ) : (
              <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-border/40 rounded-xl p-8 flex flex-col items-center gap-2 hover:border-primary/40 transition-colors group">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Camera className="h-7 w-7 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">Take delivery photos</span>
                <span className="text-[10px] text-muted-foreground">Up to 5 photos</span>
              </button>
            )}
          </div>
        )}

        {step === "signature" && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Recipient signature — draw below</p>
            <div className="relative border-2 border-border/30 rounded-xl overflow-hidden bg-white">
              <canvas
                ref={canvasRef}
                width={380}
                height={160}
                className="w-full touch-none cursor-crosshair"
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
              />
              <button onClick={clearSignature} className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-secondary flex items-center justify-center hover:bg-secondary/80">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Recipient Name *</label>
              <Input placeholder="Full name of person receiving goods" value={recipientName} onChange={e => setRecipientName(e.target.value)} />
            </div>
          </div>
        )}

        {step === "details" && (
          <div className="space-y-3">
            <div className="glass rounded-xl p-3 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Photos</span><span className="font-medium">{photos.length} uploaded</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">GPS</span><span className="font-medium">{gps ? `${gps.lat.toFixed(4)}, ${gps.lng.toFixed(4)}` : "Not captured"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Signature</span><span className="font-medium">{getSignatureDataUrl() ? "✅ Signed" : "Not signed"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Recipient</span><span className="font-medium">{recipientName || "—"}</span></div>
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Delivery Notes</label>
              <Textarea placeholder="Any delivery notes (damage, conditions, etc.)" value={notes} onChange={e => setNotes(e.target.value)} className="bg-secondary/50 border-border/30 min-h-[80px]" />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {step !== "photo" && (
            <Button variant="outline" onClick={() => setStep(step === "details" ? "signature" : "photo")} disabled={submitting}>
              Back
            </Button>
          )}
          {step === "photo" && (
            <Button className="gradient-primary text-primary-foreground" onClick={() => { if (!gps) captureGps(); setStep("signature"); }}>
              Next: Signature
            </Button>
          )}
          {step === "signature" && (
            <Button className="gradient-primary text-primary-foreground" onClick={() => {
              if (!recipientName.trim()) { toast.error("Enter recipient name"); return; }
              setStep("details");
            }}>
              Next: Review
            </Button>
          )}
          {step === "details" && (
            <Button className="gradient-primary text-primary-foreground" onClick={handleSubmit} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Check className="h-4 w-4 mr-1" />}
              Submit ePOD
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

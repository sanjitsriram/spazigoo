import { useState } from "react";
import { FileText, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface PdfDownloadButtonProps {
  bookingId?: string;
  loadId?: string;
  label?: string;
  size?: "sm" | "default" | "icon";
  variant?: "outline" | "default" | "ghost" | "secondary";
  className?: string;
}

export function PdfDownloadButton({ bookingId, loadId, label, size = "sm", variant = "outline", className }: PdfDownloadButtonProps) {
  const [loading, setLoading] = useState(false);

  const generate = async (type: "invoice" | "cmr") => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-pdf", {
        body: { type, booking_id: bookingId, load_id: loadId },
      });

      if (error) throw error;
      if (!data?.html) throw new Error("No document generated");

      // Open in new window for printing/saving
      const win = window.open("", "_blank");
      if (!win) {
        toast.error("Please allow popups to download documents");
        return;
      }
      win.document.write(data.html);
      win.document.close();

      // Auto-trigger print dialog for PDF saving
      setTimeout(() => {
        win.print();
      }, 500);

      toast.success(`${type === "cmr" ? "CMR" : "Invoice"} generated!`);
    } catch (err: any) {
      toast.error(`Failed to generate ${type}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={className} disabled={loading}>
          {loading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <FileText className="h-3 w-3 mr-1" />}
          {label || "Docs"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => generate("invoice")}>
          <Download className="h-3 w-3 mr-2" /> Invoice (PDF)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => generate("cmr")}>
          <FileText className="h-3 w-3 mr-2" /> CMR Note
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
